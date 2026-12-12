"""Who sent a site review or a suggestion.

soheab.com proxies the catalog. For review and suggestion forms it forwards
the session_id cookie (to look up the signed-in Discord account) and the same
visitor details its Discord logs show, as JSON in a header.
"""

from __future__ import annotations

import msgspec

from litestar import Request
from litestar.exceptions import HTTPException

from shelf.web.feedback import main_site_identity

# The same visitor details soheab.com puts in its Discord logs (JSON).
CONTEXT_HEADER = "x-catalog-review-context"
CONTEXT_FIELDS = (
    "owner", "ip", "country", "browser", "platform", "device", "browser_language",
    "referrer_host", "host", "user_agent",
)


async def signed_in(request: Request) -> tuple[str, str, str, str] | None:
    """The Discord account signed in on soheab.com, if any."""
    try:
        return await main_site_identity(request.cookies.get("session_id", ""))
    except HTTPException:
        return None


def review_context(request: Request) -> dict[str, object]:
    try:
        raw = msgspec.json.decode(request.headers.get(CONTEXT_HEADER, "") or "{}")
    except msgspec.DecodeError:
        return {}
    if not isinstance(raw, dict):
        return {}
    return {
        key: value[:2048] if isinstance(value, str) else value
        for key, value in raw.items()
        if key in CONTEXT_FIELDS and isinstance(value, (str, bool)) and value != ""
    }


def visitor_record(identity: tuple[str, str, str, str] | None, request: Request) -> tuple[str, str, str, str, str]:
    """(discord_id, username, display name, avatar URL, context JSON) for storage."""
    discord_id, username, name, avatar = identity or ("", "", "", "")
    return discord_id, username, name, avatar, msgspec.json.encode(review_context(request)).decode()
