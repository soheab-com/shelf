"""What every request passes on its way in: owner flag, form origin, preview bots, rate limits.

Caddy sits in front. It drops any X-Shelf-Owner header a client sends and sets it only after
soheab.com's private-access check passes, so the header alone decides who the owner is. Requests
reach this process only when Caddy has no file for them (see shelf.web.pages), which is why the
limits below count dynamic work only.
"""

from __future__ import annotations

import time
from collections import Counter
from datetime import UTC, datetime

from litestar.enums import ScopeType
from litestar.middleware import ASGIMiddleware
from litestar.types import ASGIApp, Message, Receive, Scope, Send

from shelf import config
from shelf.web.controllers.github_webhook import PATH as GITHUB_WEBHOOK_PATH
from shelf.web import feedback
from shelf.web.pages import preview_shell
from shelf.web.scope import header, is_owner, is_preview_bot

OWNER_COOKIE = "shelf-owner"
VISITED_COOKIE = "catalog-visited"
# Per client IP and minute: rendered pages, and form posts.
PAGE_LIMIT = 60
POST_LIMIT = 20
SAFE_METHODS = frozenset({"GET", "HEAD", "OPTIONS"})


class _Window:
    """Requests per (client, kind) in the current minute. Cleared each minute, so it stays small."""

    def __init__(self) -> None:
        self.minute = 0
        self.counts: Counter[tuple[bytes, bool]] = Counter()

    def allow(self, client: bytes, post: bool) -> bool:
        minute = int(time.monotonic() // 60)
        if minute != self.minute:
            self.minute, self.counts = minute, Counter()
        key = (client, post)
        self.counts[key] += 1
        return self.counts[key] <= (POST_LIMIT if post else PAGE_LIMIT)


_window = _Window()




async def _reply(send: Send, status: int, body: bytes, headers: list[tuple[bytes, bytes]]) -> None:
    await send({"type": "http.response.start", "status": status,
                "headers": [(b"content-length", str(len(body)).encode()), *headers]})
    await send({"type": "http.response.body", "body": body})


class EdgeMiddleware(ASGIMiddleware):
    scopes = (ScopeType.HTTP,)

    async def handle(self, scope: Scope, receive: Receive, send: Send, next_app: ASGIApp) -> None:
        method = scope["method"]
        post = method not in SAFE_METHODS
        client = header(scope, b"x-real-ip") or (scope.get("client") or ("",))[0].encode()
        owner = is_owner(scope)
        webhook = method == "POST" and scope["path"].rstrip("/") == config.url_prefix() + GITHUB_WEBHOOK_PATH
        # On a preview soheab.com confirms who signs in; that form checks its own origin, nonce and account.
        sign_in = not feedback.PRODUCTION and feedback.enabled() and scope["path"] == feedback.BRIDGE
        if post and not webhook and not sign_in and not _same_origin(scope):
            await _reply(send, 403, b"Forms only work from Shelf itself.\n", [(b"content-type", b"text/plain")])
            return
        if not owner and not _window.allow(client, post):
            await _reply(send, 429, b"Too many requests. Try again in a minute.\n",
                         [(b"content-type", b"text/plain"), (b"retry-after", b"60")])
            return
        if method == "GET" and is_preview_bot(scope):
            if (body := await preview_shell(scope)) is not None:
                await _reply(send, 200, body, [(b"content-type", b"text/html; charset=utf-8"),
                                               (b"cache-control", b"public, max-age=300")])
                return
        cookies = header(scope, b"cookie")
        set_cookies: list[bytes] = []
        if owner and OWNER_COOKIE.encode() + b"=" not in cookies:
            set_cookies.append(f"{OWNER_COOKIE}=1; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax".encode())
        elif not owner and OWNER_COOKIE.encode() + b"=" in cookies:
            set_cookies.append(f"{OWNER_COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax".encode())
        first_visit = method == "GET" and not owner and VISITED_COOKIE.encode() + b"=" not in cookies

        async def respond(message: Message) -> None:
            if message["type"] == "http.response.start":
                extra = list(set_cookies)
                if first_visit and message["status"] == 200 and _is_html(message):
                    day = datetime.now(UTC).date().isoformat()
                    extra.append(f"{VISITED_COOKIE}={day}; Path=/; Max-Age=34560000; Secure; HttpOnly; SameSite=Lax".encode())
                if extra:
                    message["headers"] = [*message.get("headers", ()), *((b"set-cookie", cookie) for cookie in extra)]
            await send(message)

        await next_app(scope, receive, respond)


def _is_html(message: Message) -> bool:
    return any(key == b"content-type" and value.startswith(b"text/html") for key, value in message.get("headers", ()))


def _same_origin(scope: Scope) -> bool:
    """Browsers send Origin on every form post; Referer covers the few that don't."""
    expected = config.get("ORIGIN", "https://shelf.soheab.com").rstrip("/").encode()
    origin = header(scope, b"origin")
    if origin:
        return origin == expected
    referer = header(scope, b"referer")
    return referer == expected or referer.startswith(expected + b"/")
