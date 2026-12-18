"""Reading an ASGI scope's headers without building a request object."""

from __future__ import annotations

from litestar.types import Scope

from shelf import config

# Set by Caddy after soheab.com's private-access check; Caddy drops it from incoming requests.
OWNER_HEADER = b"x-shelf-owner"
# Link-preview bots that only need a page's preview tags. Discord's crawler is left out: it reads
# the full page's embed JSON.
PREVIEW_AGENTS = (b"twitterbot", b"slackbot", b"slack-imgproxy", b"telegrambot", b"whatsapp/",
                  b"facebookexternalhit", b"facebot")


def header(scope: Scope, name: bytes) -> bytes:
    for key, value in scope["headers"]:
        if key == name:
            return value
    return b""


def is_owner(scope: Scope) -> bool:
    if login := config.get("TAILSCALE_OWNER_LOGIN"):
        # This mode is for a loopback listener behind Tailscale Serve only.
        # Its identity header replaces the Caddy owner header in this instance.
        peer = (scope.get("client") or ("",))[0]
        return peer in ("127.0.0.1", "::1") and (
            header(scope, b"tailscale-user-login").lower() == login.encode().lower()
        )
    return header(scope, OWNER_HEADER) == b"1"


def is_preview_bot(scope: Scope) -> bool:
    agent = header(scope, b"user-agent").lower()
    return any(marker in agent for marker in PREVIEW_AGENTS)
