"""Pages as files: Caddy serves them without asking Python.

Most visits are the same page for everyone: no query, not signed in, default health settings.
When Shelf renders such a page it also writes it to `<site>/epochs/<epoch>/<path>/index.html`
(with a Brotli copy), and `<site>/current` points at the newest epoch. Caddy looks there first
and only sends the request here when there's no file, or when the visitor's cookies, query or
headers could change the page (the same rules as `cacheable` below).

The epoch changes with the catalog, reviews, the scoring hour and the running code, so pages are
never staler than what Python would render. After a change the most visited pages are rendered
again in the background; the rest are written the first time someone asks for them.
"""

from __future__ import annotations

import asyncio
import hashlib
import logging
import os
import re
import secrets
import shutil
import time
from pathlib import Path
from urllib.parse import parse_qs, unquote

import brotli
from litestar.enums import ScopeType
from litestar.middleware import ASGIMiddleware
from litestar.types import ASGIApp, Message, Receive, Scope, Send

from shelf import config
from shelf.catalog import understanding
from shelf.db.database import database
from markupsafe import escape

from shelf.refresh.http import HTTPError, transport
from shelf.web import feedback, summary
from shelf.web.assessment import assessed_catalog, library_id
from shelf.web.scope import header, is_owner, is_preview_bot
from shelf.web.share import meta
from shelf.web.share.rows import one

log = logging.getLogger(__name__)

SITE = Path(os.path.expanduser(config.get("SITE_DIR", "~/.local/share/shelf/site")))
# Per epoch; past this, pages are still served, just not written.
EPOCH_LIMIT = 200 * 1024 * 1024
# Cookies that change what a page shows. A request carrying one is always rendered here.
PERSONAL_COOKIES = re.compile(
    rb"(?:^|;\s*)(?:session_id|catalog-feedback-session|shelf-auth|shelf-owner)=|"
    rb"(?:^|;\s*)catalog-health-(?:views|reviews)=off"
)
PAGE_PATHS = re.compile(
    r"^/(?:|about(?:/[a-z]+)?|news|features(?:/[^/]+)?|favorites|suggest|compare"
    r"|settings/(?:look|cards|health|navbar)"
    r"|library/[\w.-]+/[\w.-]+(?:/features/[^/]+|/[a-z-]+)?)$"
)
PREWARM = ("/", "/about", "/news", "/features", "/favorites")
PREWARM_LIBRARIES = 40
# A new code version gets new epochs even when the data hasn't changed.
_BOOT = secrets.token_hex(4)


def cacheable(scope: Scope) -> bool:
    """Whether this request gets the page everyone gets. Caddy's matcher mirrors these rules."""
    if scope["method"] != "GET" or scope.get("query_string") or is_owner(scope) or is_preview_bot(scope):
        return False
    if header(scope, b"save-data").lower() == b"on" or PERSONAL_COOKIES.search(header(scope, b"cookie")):
        return False
    path = scope["path"].removeprefix(config.url_prefix()) or "/"
    return bool(PAGE_PATHS.match(path)) and ".." not in path and len(path) < 300


class Epochs:
    def __init__(self) -> None:
        self.current = ""
        self.written = 0
        self._prewarm: asyncio.Task[None] | None = None
        self._lock: asyncio.Lock | None = None

    async def key(self) -> str:
        revision = await database.catalog_cache_key()
        hour = int(time.time() // 3600)
        raw = f"{revision}|{feedback.reviews_revision()}|{hour}|{_BOOT}|{understanding.available()}"
        return hashlib.blake2b(raw.encode(), digest_size=8).hexdigest()

    async def ensure(self) -> Path:
        key = await self.key()
        if key == self.current:
            return SITE / "epochs" / key
        if self._lock is None:
            self._lock = asyncio.Lock()
        async with self._lock:
            key = await self.key()
            if key != self.current:
                await asyncio.to_thread(self._flip, key)
                self.current, self.written = key, 0
                log.info("Published static site epoch %s", key)
                if self._prewarm is None or self._prewarm.done():
                    self._prewarm = asyncio.create_task(prewarm(key))
        return SITE / "epochs" / key

    async def close(self) -> None:
        task, self._prewarm = self._prewarm, None
        self._lock = None  # A subsequent application lifespan may run on another event loop.
        if task is not None and not task.done():
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)

    @staticmethod
    def _flip(key: str) -> None:
        epochs = SITE / "epochs"
        (epochs / key).mkdir(parents=True, exist_ok=True)
        link = SITE / f".current-{key}"
        link.unlink(missing_ok=True)
        link.symlink_to(Path("epochs") / key)
        current = SITE / "current"
        if os.name == "nt" and (current.exists() or current.is_symlink()):
            current.unlink()
        os.replace(link, current)
        for old in epochs.iterdir():
            if old.name != key:
                shutil.rmtree(old, ignore_errors=True)


epochs = Epochs()


def _write(root: Path, path: str, body: bytes) -> int:
    folder = root / path.strip("/") if path.strip("/") else root
    if (folder / "index.html").is_file() and (folder / "index.html.br").is_file():
        return 0
    folder.mkdir(parents=True, exist_ok=True)
    compressed = brotli.compress(body, mode=brotli.MODE_TEXT, quality=11)
    for name, data in (("index.html.br", compressed), ("index.html", body)):
        temporary = folder / f".{name}.{secrets.token_hex(4)}"
        temporary.write_bytes(data)
        os.replace(temporary, folder / name)
    return len(body) + len(compressed)


class PageMiddleware(ASGIMiddleware):
    """Writes cacheable pages to the current epoch as they're rendered."""

    scopes = (ScopeType.HTTP,)

    def should_bypass_for_scope(self, scope: Scope) -> bool:
        return not cacheable(scope)

    async def handle(self, scope: Scope, receive: Receive, send: Send, next_app: ASGIApp) -> None:
        root = await epochs.ensure()
        status = 0
        html = False
        chunks: list[bytes] = []

        async def capture(message: Message) -> None:
            nonlocal status, html
            if message["type"] == "http.response.start":
                status = message["status"]
                html = any(k == b"content-type" and v.startswith(b"text/html") for k, v in message.get("headers", ()))
            elif status == 200 and html:
                chunks.append(message.get("body", b""))
            await send(message)

        await next_app(scope, receive, capture)
        if status != 200 or not html or epochs.written > EPOCH_LIMIT or root.name != epochs.current:
            return
        path = scope["path"].removeprefix(config.url_prefix()) or "/"
        body = b"".join(chunks)
        try:
            epochs.written += await asyncio.to_thread(_write, root, path, body)
        except OSError as exc:
            log.warning("Could not write %s to the page cache: %s", path, exc)


async def prewarm(key: str = "") -> None:
    """Render the most visited pages into a fresh epoch, two at a time, from this process."""
    port = config.get("PORT", "8096")
    _, rows = await assessed_catalog()
    popular = sorted(rows, key=lambda row: -row["stars"])[:PREWARM_LIBRARIES]
    paths = [*PREWARM, *(f"/library/{row['repository']}" for row in popular)]
    gate = asyncio.Semaphore(2)
    warmed = 0

    async def one(path: str) -> None:
        nonlocal warmed
        async with gate:
            try:
                await transport().send(
                    "GET", f"http://127.0.0.1:{port}{config.url_prefix()}{path}",
                    headers={"User-Agent": "Shelf prewarm", "X-Real-IP": "prewarm"}, timeout=30,
                )
                warmed += 1
            except HTTPError:
                pass

    await asyncio.gather(*(one(path) for path in paths))
    if warmed:
        log.info("Prewarmed %d of %d static pages for epoch %s", warmed, len(paths), key or epochs.current)


async def preview_shell(scope: Scope) -> bytes | None:
    """A page with only its link-preview tags, for chat apps' crawlers."""
    path = scope["path"].removeprefix(config.url_prefix()) or "/"
    query = parse_qs(scope.get("query_string", b"").decode())
    parts = path.strip("/").split("/")
    if parts[0] == "library" and len(parts) >= 3:
        key = await library_id(unquote(f"{parts[1]}/{parts[2]}"))
        row = await one(key) if key is not None else None
        if row is None:
            return None
        found = meta.library(row, (query.get("format") or [None])[0])
    else:
        found = meta.page(path, await summary.current(scope["app"]))
        if found is None:
            return None
    title = escape(found[0]["title"])
    return (
        f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>\n'
        f"{meta.tags(*found)}</head><body></body></html>"
    ).encode()
