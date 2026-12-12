"""Async HTTP client for GitHub REST/GraphQL APIs and external badge requests.

Requests go through pyqwest (Rust reqwest bindings), which measured about twice aiohttp's
throughput at lower CPU per request on Python 3.15 (see docs/performance). One pair of clients
(following redirects or not) is shared by the whole process, so connections are reused across
refresh runs. Responses are buffered; `limit` caps how much of a body is read.
"""

from __future__ import annotations

import asyncio
import inspect
import logging
import re
import time
from collections import Counter
from collections.abc import AsyncGenerator, Awaitable, Callable, Mapping
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from http import HTTPStatus
from typing import Any, Protocol

import msgspec
import pyqwest

from shelf.refresh import ratelimits
from shelf.db.database import Database, database

log = logging.getLogger(__name__)

DEFAULT_BASE_URL = "https://api.github.com"
# READMEs and other raw files are read up to this many bytes.
RAW_LIMIT = 96_000
DEFAULT_HEADERS = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "Shelf (+https://shelf.soheab.com)",
}


class HTTPError(Exception):
    """A request that failed: no connection, a timeout, a protocol error or an error status."""


class HTTPStatusError(HTTPError):
    def __init__(self, status: int, url: str) -> None:
        super().__init__(f"HTTP {status} {_reason(status)} for {url}")
        self.status = status


def _reason(status: int) -> str:
    try:
        return HTTPStatus(status).phrase
    except ValueError:
        return ""


class Response:
    """A buffered HTTP response."""

    __slots__ = ("body", "headers", "status", "url")

    def __init__(self, status: int, headers: Mapping[str, str], body: bytes, url: str) -> None:
        self.status = status
        self.headers = headers
        self.body = body
        self.url = url

    @property
    def reason(self) -> str:
        return _reason(self.status)

    async def read(self) -> bytes:
        return self.body

    async def json(self, content_type: object = None) -> Any:
        return msgspec.json.decode(self.body)

    def raise_for_status(self) -> None:
        if self.status >= 400:
            raise HTTPStatusError(self.status, self.url)


class Transport(Protocol):
    async def send(
        self, method: str, url: str, *, headers: Mapping[str, str],
        params: Mapping[str, str] | None = None, content: bytes | None = None,
        redirects: bool = True, timeout: float | None = None, limit: int | None = None,
    ) -> Response: ...


_FAILURES = (
    ConnectionError, TimeoutError, pyqwest.RemoteProtocolError, pyqwest.ReadError,
    pyqwest.WriteError, pyqwest.TooManyRedirects,
)


class PyqwestTransport:
    def __init__(self) -> None:
        self._clients: dict[bool, pyqwest.Client] = {}

    def _client(self, redirects: bool) -> pyqwest.Client:
        client = self._clients.get(redirects)
        if client is None:
            client = self._clients[redirects] = pyqwest.Client(pyqwest.HTTPTransport(
                tls_include_system_certs=True, follow_redirects=redirects, enable_otel=False,
                connect_timeout=10.0, pool_idle_timeout=90.0,
            ))
        return client

    async def send(
        self, method: str, url: str, *, headers: Mapping[str, str],
        params: Mapping[str, str] | None = None, content: bytes | None = None,
        redirects: bool = True, timeout: float | None = None, limit: int | None = None,
    ) -> Response:
        client = self._client(redirects)
        try:
            async with asyncio.timeout(timeout):
                if limit is None:
                    full = await client.execute(method, url, headers, content, params=params or None)
                    return Response(full.status, full.headers, bytes(full.content), url)
                async with client.stream(method, url, headers, content, params=params or None) as response:
                    chunks: list[bytes] = []
                    size = 0
                    async for chunk in response.content:
                        chunks.append(bytes(chunk))
                        size += len(chunk)
                        if size >= limit:
                            break
                    return Response(response.status, response.headers, b"".join(chunks)[:limit], url)
        except _FAILURES as exc:
            raise HTTPError(f"{type(exc).__name__}: {exc}" if str(exc) else type(exc).__name__) from exc


_shared: PyqwestTransport | None = None


def transport() -> PyqwestTransport:
    """The process-wide transport, so connections are pooled across clients and runs."""
    global _shared
    if _shared is None:
        _shared = PyqwestTransport()
    return _shared

OnWait = Callable[[str], Awaitable[None] | None]


class RateLimitBudgetExceeded(Exception):
    """This request would exceed discovery's rate-limit wait budget."""


class HTTPClient:
    """GitHub API calls with rate limiting and a conditional SQLite HTTP cache."""

    def __init__(
        self,
        token: str = "",
        *,
        db: Database = database,
        session: Transport | None = None,
        base_url: str = DEFAULT_BASE_URL,
        headers: dict[str, str] | None = None,
        timeout: float = 15.0,
        concurrency: int = 10,
        on_wait: OnWait | None = None,
        caller: str = "manual",
    ) -> None:
        self.db = db
        self.base_url = base_url.rstrip("/")
        self.default_headers = dict(DEFAULT_HEADERS if headers is None else headers)
        self.timeout = timeout
        self.transport: Transport = session or transport()

        self.authorization = {"Authorization": f"Bearer {token}"} if token else {}
        self.requests = asyncio.Semaphore(concurrency)
        # What a run asked GitHub for, for its log: requests per API, answers from cache, GraphQL points.
        self.stats: Counter[str] = Counter()
        self.on_wait = on_wait
        self.rate_waits: dict[tuple[str, bool], float] = {}
        self.secondary_wait = 0.0
        self.reported_wait = 0.0
        self.rate_wait_budget: float | None = None
        self.rate_wait_until: float | None = None
        self.rate_wait_exceeded = False
        # Who these calls are for, in the admin's API stats. Counts and limits are buffered here
        # and written by flush_usage() (also on close).
        self.caller = caller
        self.usage: Counter[tuple[str, str]] = Counter()
        self.limits: dict[str, ratelimits.Limit] = {}

    def stop_rate_wait(self) -> None:
        self.rate_wait_exceeded = True
        raise RateLimitBudgetExceeded("GitHub rate-limit wait budget exceeded.")

    async def open(self) -> None:
        return None

    @property
    def calls(self) -> int:
        """GitHub requests made so far (not counting cache hits answered locally)."""
        return sum(self.usage.values())

    def track_limit(self, bucket: str, limit: int, remaining: int, reset: int) -> None:
        if bucket in ratelimits.BUCKETS:
            self.limits[bucket] = ratelimits.Limit(
                limit, remaining, reset, datetime.now(UTC).isoformat()
            )

    async def flush_usage(self) -> None:
        try:
            await ratelimits.flush(self.db, self.usage, self.limits)
        except Exception:
            log.exception("Could not save GitHub API usage")

    async def close(self) -> None:
        await self.flush_usage()

    async def __aenter__(self) -> HTTPClient:
        await self.open()
        return self

    async def __aexit__(self, *_: Any) -> None:
        await self.close()

    def _resolve_url(self, path: str) -> str:
        if path.startswith(("http://", "https://")):
            return path
        return f"{self.base_url}{path if path.startswith('/') else '/' + path}"

    async def prune_cache(self, active_names: set[str]) -> None:
        await self.db.prune_http_cache(active_names)

    def remember_limit(
        self, bucket: tuple[str, bool], remaining: int, reset: int, limit: int
    ) -> None:
        reserve = (
            1 if self.rate_wait_budget is not None else min(100, max(1, limit // 10))
        )
        if remaining < reserve:
            self.rate_waits[bucket] = max(self.rate_waits.get(bucket, 0), reset + 1)

    async def prime_limits(self) -> None:
        # This endpoint does not spend primary quota. A scan can start with an exhausted token.
        try:
            async with self.request(
                "GET", "/rate_limit", headers=self.authorization
            ) as response:
                response.raise_for_status()
                resources = (await response.json())["resources"]
                for resource in ("core", "search", "graphql"):
                    if limit := resources.get(resource):
                        self.track_limit(
                            resource, limit["limit"], limit["remaining"], limit["reset"]
                        )
                        self.remember_limit(
                            (resource, bool(self.authorization)),
                            limit["remaining"],
                            limit["reset"],
                            limit["limit"],
                        )
        except (HTTPError, TimeoutError, ValueError, KeyError, RateLimitBudgetExceeded) as exc:
            log.info("Could not read GitHub rate limits: %s", exc)

    async def _send(
        self, method: str, url: str, headers: Mapping[str, str], *,
        params: Mapping[str, str] | None = None, json: Any = None,
        allow_redirects: bool = True, limit: int | None = None, timeout: float | None = None,
    ) -> Response:
        merged = {**self.default_headers, **headers}
        content = None
        if json is not None:
            content = msgspec.json.encode(json)
            merged["Content-Type"] = "application/json"
        return await self.transport.send(
            method, url, headers=merged, params=params, content=content,
            redirects=allow_redirects, timeout=timeout or self.timeout, limit=limit,
        )

    @asynccontextmanager
    async def request(
        self,
        method: str,
        path: str,
        *,
        headers: dict[str, str] | None = None,
        **kwargs: Any,
    ) -> AsyncGenerator[Response]:
        req_headers = headers or {}
        authenticated = "Authorization" in req_headers
        resource = (
            "graphql"
            if method == "POST"
            else "search"
            if path.startswith("/search/")
            else "core"
        )
        bucket = resource, authenticated
        url = self._resolve_url(path)
        secondary_retries = 0
        while True:
            async with self.requests:
                deadline = max(self.rate_waits.get(bucket, 0), self.secondary_wait)
                if deadline <= time.time():
                    self.stats[resource] += 1
                    response = await self._send(method, url, req_headers, **kwargs)
                    if path != "/rate_limit" and url.startswith(DEFAULT_BASE_URL):
                        self.usage[resource, self.caller] += 1
                    remaining = response.headers.get("X-RateLimit-Remaining", "")
                    reset = response.headers.get("X-RateLimit-Reset", "")
                    limit = response.headers.get("X-RateLimit-Limit", "")
                    ceiling = (
                        int(limit)
                        if limit.isdecimal()
                        else (5000 if authenticated else 60)
                    )
                    if (
                        remaining.isdecimal()
                        and reset.isdecimal()
                        and path != "/rate_limit"
                    ):
                        self.remember_limit(
                            bucket, int(remaining), int(reset), ceiling
                        )
                        if authenticated:
                            self.track_limit(
                                response.headers.get("X-RateLimit-Resource", resource),
                                ceiling,
                                int(remaining),
                                int(reset),
                            )
                    retry_after = response.headers.get("Retry-After", "")
                    errors: list[str] = []
                    if response.status == 403 or (
                        resource == "graphql" and response.status == 200
                    ):
                        try:
                            payload = await response.json(content_type=None)
                        except (ValueError, TypeError):
                            payload = None
                        if isinstance(payload, dict):
                            if response.status == 403:
                                errors.append(str(payload.get("message", "")))
                            else:
                                errors.extend(
                                    str(error.get("message", ""))
                                    for error in payload.get("errors") or []
                                )
                    primary = remaining == "0" and (
                        response.status in (403, 429) or bool(errors)
                    )
                    secondary = (
                        bool(retry_after)
                        or response.status == 429
                        or any(
                            "secondary rate limit" in error.lower()
                            or "abuse detection" in error.lower()
                            for error in errors
                        )
                    )
                    if secondary and (not primary or retry_after):
                        if secondary_retries >= 6:
                            if self.rate_wait_budget is not None:
                                self.stop_rate_wait()
                            yield response
                            return
                        delay = (
                            int(retry_after)
                            if retry_after.isdecimal()
                            else 60 * 2**secondary_retries
                        )
                        self.secondary_wait = max(
                            self.secondary_wait, time.time() + max(1, delay)
                        )
                        secondary_retries += 1
                    if not primary and not secondary:
                        yield response
                        return
                    if primary and not reset.isdecimal():
                        self.rate_waits[bucket] = time.time() + 60
                    continue
            if self.rate_wait_budget is not None:
                # Concurrent requests share one window, measured from the first wait.
                if self.rate_wait_until is None:
                    self.rate_wait_until = time.time() + self.rate_wait_budget
                if deadline > self.rate_wait_until:
                    self.stop_rate_wait()
            if deadline > self.reported_wait:
                self.reported_wait = deadline
                until = datetime.fromtimestamp(deadline, UTC).strftime(
                    "%Y-%m-%d %H:%M:%S UTC"
                )
                message = f"GitHub rate limit paused requests until {until}."
                log.info("%s", message)
                if self.on_wait:
                    result = self.on_wait(message)
                    if inspect.isawaitable(result):
                        await result
            await asyncio.sleep(max(0, deadline - time.time()))

    async def rest(
        self,
        path: str,
        *,
        optional: bool = False,
        raw: bool = False,
        params: dict[str, str] | None = None,
    ) -> tuple[bytes | None, str]:
        query_params = params or {}
        headers = {"Accept": "application/vnd.github.raw+json"} if raw else {}
        match = re.match(r"^/(?:repos/([^/]+/[^/]+)|repositories/(\d+))(?:/|$)", path)
        repository = (
            next((group.lower() for group in match.groups() if group), "")
            if match
            else ""
        )
        for auth in (self.authorization, {}) if self.authorization else ({},):
            key = msgspec.json.encode(
                (path, sorted(query_params.items()), raw, bool(auth))
            )
            cached = await self.db.get_http_cache(key)
            conditional: dict[str, str] = {}
            if cached:
                etag, modified, _, _ = cached
                if etag:
                    conditional["If-None-Match"] = etag
                if modified:
                    conditional["If-Modified-Since"] = modified
            async with self.request(
                "GET", path, params=query_params, headers=headers | auth | conditional,
                limit=RAW_LIMIT if raw else None,
            ) as response:
                if auth and repository and response.status in (401, 403):
                    if (
                        not response.headers.get("Retry-After")
                        and self.secondary_wait <= time.time()
                    ):
                        continue
                if response.status == 304 and cached:
                    self.stats["cached"] += 1
                    link = response.headers.get("Link", cached[3])
                    await self.db.touch_http_cache(
                        key,
                        response.headers.get("ETag"),
                        response.headers.get("Last-Modified"),
                        link,
                    )
                    return cached[2], link
                if optional and response.status in (404, 409):
                    if cached:
                        await self.db.delete_http_cache(key)
                    return None, ""
                response.raise_for_status()
                body = response.body
                link = response.headers.get("Link", "")
                etag = response.headers.get("ETag")
                modified = response.headers.get("Last-Modified")
                if etag or modified or cached:
                    if etag or modified:
                        await self.db.put_http_cache(
                            key, repository, etag, modified, body, link
                        )
                    else:
                        await self.db.delete_http_cache(key)
                return body, link
        return None, ""

    async def get(
        self, path: str, *, optional: bool = False, raw: bool = False, **params: str
    ) -> Any:
        body, _ = await self.rest(path, optional=optional, raw=raw, params=params)
        if body is None:
            return None
        return (
            body.decode("utf-8", errors="replace") if raw else msgspec.json.decode(body)
        )

    async def graphql(
        self,
        query: str,
        variables: dict[str, Any] | None = None,
        *,
        allow_redirects: bool = True,
    ) -> dict[str, Any]:
        if not self.authorization:
            return {}
        payload: dict[str, Any] = {"query": query}
        if variables is not None:
            payload["variables"] = variables
        try:
            async with self.request(
                "POST",
                "/graphql",
                headers=self.authorization,
                allow_redirects=allow_redirects,
                json=payload,
            ) as response:
                response.raise_for_status()
                data = await response.json()
        except (HTTPError, TimeoutError, ValueError, RateLimitBudgetExceeded):
            return {}
        self.stats["points"] += int(
            ((data.get("data") or {}).get("rateLimit") or {}).get("cost") or 0
        )
        return data if isinstance(data, dict) else {}

    async def fetch_bytes(
        self,
        url: str,
        *,
        limit: int = 16_384,
        timeout: float = 3.0,
        allow_redirects: bool = False,
    ) -> bytes | None:
        try:
            async with self.requests:
                response = await self._send(
                    "GET", url, {}, allow_redirects=allow_redirects, limit=limit, timeout=timeout
                )
        except (HTTPError, TimeoutError):
            return None
        return response.body if response.status == 200 else None

    async def fetch_json(
        self,
        url: str,
        *,
        timeout: float = 10.0,
        headers: dict[str, str] | None = None,
        raise_on_error: bool = False,
    ) -> tuple[bytes | None, dict[str, str]]:
        """Fetch raw JSON bytes and response headers from any URL (e.g. third-party tracking APIs)."""
        req_headers = {"Accept": "application/json", **(headers or {})}
        try:
            async with self.requests:
                response = await self._send("GET", self._resolve_url(url), req_headers, timeout=timeout)
        except (HTTPError, TimeoutError):
            if raise_on_error:
                raise
            return None, {}
        resp_headers = {key.lower(): value for key, value in response.headers.items()}
        if response.status != 200:
            if raise_on_error:
                error = HTTPStatusError(response.status, response.url)
                if resp_headers.get("cf-mitigated") == "challenge":
                    error.add_note("Cloudflare challenge")
                raise error
            return None, resp_headers
        return response.body, resp_headers
