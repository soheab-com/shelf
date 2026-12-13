"""Notable visitor actions (reviews, suggestions, refresh requests) sent to Discord.

Page views are posted separately by the visitor stats (visits.py). Events that arrive within a few seconds
of each other go out as one webhook message, and nothing runs while there is nothing to send.
"""

from __future__ import annotations

import asyncio
import logging
from datetime import UTC, datetime

from msgspec.json import encode

from shelf import config
from shelf.refresh.http import HTTPError, transport

log_ = logging.getLogger(__name__)
BATCH_SECONDS = 5.0
# Discord allows 10 embeds per message; anything past 50 queued events is dropped and counted.
MAX_EMBEDS = 10
MAX_QUEUED = 50

_queue: list[dict[str, object]] = []
_dropped = 0
_flush: asyncio.TimerHandle | None = None


def log(title: str, **details: object) -> None:
    """Queue one event. Safe to call from request handlers; never waits for Discord."""
    global _dropped, _flush
    if not config.get("DISCORD_WEBHOOK_URL"):
        return
    if len(_queue) >= MAX_QUEUED:
        _dropped += 1
        return
    fields = [
        {"name": key.replace("_", " ").capitalize(), "value": str(value)[:1000], "inline": True}
        for key, value in details.items()
        if value not in (None, "")
    ]
    _queue.append({
        "title": title[:250], "color": 0x5865F2, "fields": fields[:25],
        "timestamp": datetime.now(UTC).isoformat(),
    })
    if _flush is None:
        loop = asyncio.get_running_loop()
        _flush = loop.call_later(BATCH_SECONDS, lambda: loop.create_task(_send()))


async def post(payload: dict[str, object]) -> None:
    """Send one message to the webhook now. Failures are logged, never raised."""
    url = config.get("DISCORD_WEBHOOK_URL")
    if not url:
        return
    payload.setdefault("username", "Shelf")
    try:
        response = await transport().send(
            "POST", url, headers={"Content-Type": "application/json"}, content=encode(payload), timeout=10,
        )
        if response.status >= 400:
            log_.warning("Discord webhook answered %s", response.status)
    except HTTPError as exc:
        log_.warning("Could not send to Discord: %s", exc)


async def _send() -> None:
    global _dropped, _flush
    _flush = None
    while _queue:
        embeds = _queue[:MAX_EMBEDS]
        del _queue[:MAX_EMBEDS]
        payload: dict[str, object] = {"username": "Shelf", "embeds": embeds}
        if _dropped and not _queue:
            payload["content"] = f"{_dropped} more events were dropped."
            _dropped = 0
        await post(payload)
