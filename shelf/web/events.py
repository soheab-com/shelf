"""Shelf's Discord webhook: notable visitor actions, page views, daily totals and errors.

Every message is Components V2: one container per event, with a coloured accent, a heading, the
details, and link buttons. Events that arrive within a few seconds of each other share a message,
and nothing runs while there is nothing to send. Visitors are described by country, browser,
device, page and referrer only; IPs never leave the server.
"""

from __future__ import annotations

import asyncio
import logging
import secrets
import time
from collections.abc import Iterable, Mapping, Sequence
from typing import TYPE_CHECKING, Any
from urllib.parse import urlsplit

from msgspec.json import encode

from shelf import config
from shelf.refresh.http import HTTPError, transport

if TYPE_CHECKING:
    from litestar import Request

log_ = logging.getLogger(__name__)

BATCH_SECONDS = 5.0
MAX_QUEUED = 50

IS_COMPONENTS_V2 = 1 << 15
# Discord's per-message limits for Components V2.
MAX_COMPONENTS = 40
MAX_TEXT = 4000
# A message with more than this in files is refused.
MAX_FILES = 8_000_000

BLURPLE, GREEN, YELLOW, RED, GREY = 0x5865F2, 0x57F287, 0xFEE75C, 0xED4245, 0x99AAB5

Component = dict[str, Any]

_queue: list[Component] = []
# Pictures of queued events, by the name their gallery asks for.
_files: dict[str, bytes] = {}
_dropped = 0
_flush: asyncio.TimerHandle | None = None


# Building blocks ---------------------------------------------------------------------------------

def text(content: str) -> Component:
    return {"type": 10, "content": content[:MAX_TEXT]}


def divider(large: bool = False) -> Component:
    return {"type": 14, "divider": True, "spacing": 2 if large else 1}


def buttons(links: Iterable[tuple[str, str]]) -> Component | None:
    row = [
        {"type": 2, "style": 5, "label": label[:80], "url": url}
        for label, url in links if url.startswith(("https://", "http://"))
    ][:5]
    return {"type": 1, "components": row} if row else None


def container(colour: int, *children: Component | None) -> Component:
    return {"type": 17, "accent_color": colour, "components": [c for c in children if c]}


def site_url(path: str) -> str:
    """An absolute link to a Shelf path."""
    if path.startswith(("https://", "http://")):
        return path
    return f"https://{config.get('HOST', 'shelf.soheab.com')}/{path.lstrip('/')}"


def flag(country: str) -> str:
    if len(country) != 2 or not country.isalpha():
        return "🏳️"
    return "".join(chr(0x1F1E6 + ord(c) - ord("A")) for c in country.upper())


def stamp(when: float | None = None) -> str:
    """A Discord timestamp that each reader sees in their own time zone."""
    return f"<t:{int(when or time.time())}:T>"


def visitor_line(request: Request) -> str:
    """Who did it, without anything that identifies them: country, browser, device, page, referrer."""
    from shelf.web.visits import browser_of, device_of  # visits imports this module

    headers = request.headers
    agent = headers.get("user-agent", "")
    country = headers.get("cf-ipcountry", "")
    parts = [f"{flag(country)} {country or '??'}", f"{browser_of(agent)} on {device_of(agent).lower()}"]
    referrer = urlsplit(headers.get("referer", ""))
    host = config.get("HOST", "shelf.soheab.com")
    if referrer.netloc == host:
        parts.append(f"from `{referrer.path or '/'}`")
    elif referrer.netloc:
        parts.append(f"via {referrer.netloc.removeprefix('www.')}")
    if headers.get("save-data") == "on":
        parts.append("Save-Data")
    return " · ".join(parts)


def _size(node: Any) -> tuple[int, int]:
    """(components, text characters) inside a component, counting itself."""
    if isinstance(node, list):
        sizes = [_size(n) for n in node]
        return sum(s[0] for s in sizes), sum(s[1] for s in sizes)
    if not isinstance(node, dict):
        return 0, 0
    count, chars = 1, len(node.get("content", "")) + len(node.get("label", ""))
    for key in ("components", "accessory"):
        if key in node:
            c, t = _size(node[key])
            count, chars = count + c, chars + t
    return count, chars


def _messages(containers: list[Component]) -> list[list[Component]]:
    """Split containers into messages that stay under Discord's component and text limits."""
    messages: list[list[Component]] = []
    current: list[Component] = []
    used = (0, 0)
    for item in containers:
        count, chars = _size(item)
        if current and (used[0] + count > MAX_COMPONENTS or used[1] + chars > MAX_TEXT):
            messages.append(current)
            current, used = [], (0, 0)
        current.append(item)
        used = (used[0] + count, used[1] + chars)
    if current:
        messages.append(current)
    return messages


# Sending -----------------------------------------------------------------------------------------

def _webhook() -> str:
    url = config.get("DISCORD_WEBHOOK_URL")
    if not url:
        return ""
    # Without with_components Discord ignores components on webhooks no application owns.
    return url + ("&" if "?" in url else "?") + "with_components=true"


def _pictures_in(containers: list[Component]) -> list[str]:
    return [
        item["media"]["url"].removeprefix("attachment://")
        for each in containers for part in each.get("components", ()) if part["type"] == 12 for item in part["items"]
    ]


def _multipart(payload: bytes, files: Mapping[str, bytes]) -> tuple[str, bytes]:
    """The content type and body of a message with files."""
    line = secrets.token_hex(16)
    parts = [b'Content-Disposition: form-data; name="payload_json"\r\nContent-Type: application/json\r\n\r\n' + payload]
    parts += [
        f'Content-Disposition: form-data; name="files[{index}]"; filename="{name}"\r\nContent-Type: image/webp\r\n\r\n'.encode() + data
        for index, (name, data) in enumerate(files.items())
    ]
    body = b"".join(b"--" + line.encode() + b"\r\n" + part + b"\r\n" for part in parts) + b"--" + line.encode() + b"--\r\n"
    return f"multipart/form-data; boundary={line}", body


def _without_pictures(each: Component) -> Component:
    return {**each, "components": [part for part in each["components"] if part["type"] != 12]} if "components" in each else each


async def _post(url: str, payload: Mapping[str, object], files: Mapping[str, bytes]) -> int:
    kind, body = _multipart(encode(payload), files) if files else ("application/json", encode(payload))
    return (await transport().send("POST", url, headers={"Content-Type": kind}, content=body, timeout=30 if files else 10)).status


async def send(
    containers: list[Component], *, mention: str = "", username: str = "Shelf",
) -> None:
    """Post containers now, split over as many messages as the limits need. Never raises."""
    url = _webhook()
    if not url or not containers:
        return
    for index, chunk in enumerate(_messages(containers)):
        components: list[Component] = list(chunk)
        payload: dict[str, object] = {
            "username": username,
            "flags": IS_COMPONENTS_V2,
            "allowed_mentions": {"parse": [], "users": [mention] if mention else []},
        }
        if mention and index == 0:
            components.insert(0, text(f"<@{mention}>"))
        payload["components"] = components
        files = {name: _files.pop(name) for name in _pictures_in(chunk) if name in _files}
        try:
            status = await _post(url, payload, files)
            if files and status >= 400:
                # The words matter more than the pictures, which are in Admin too.
                payload["components"] = [_without_pictures(each) for each in components]
                status = await _post(url, payload, {})
            if status >= 400:
                log_.warning("Discord webhook answered %s", status)
        except HTTPError as exc:
            log_.warning("Could not send to Discord: %s", exc)


def log(
    title: str,
    *,
    request: Request | None = None,
    colour: int = BLURPLE,
    emoji: str = "📌",
    body: str = "",
    links: Iterable[tuple[str, str]] = (),
    pictures: Sequence[bytes] = (),
    **details: object,
) -> None:
    """Queue one event. Safe to call from request handlers; never waits for Discord.

    `details` become labelled lines, `body` is quoted free text (a message someone wrote),
    `links` are (label, path-or-URL) buttons, and `pictures` are WebP files.
    """
    global _dropped, _flush
    if not config.get("DISCORD_WEBHOOK_URL"):
        return
    if len(_queue) >= MAX_QUEUED:
        _dropped += 1
        return
    head = f"### {emoji} {title}\n-# {stamp()}"
    if request is not None:
        head += f" · {visitor_line(request)}"
    lines = [
        f"**{key.replace('_', ' ').capitalize()}** {value}"
        for key, value in details.items() if value not in (None, "")
    ]
    quoted = "\n".join("> " + line for line in body.strip()[:1500].splitlines()) if body.strip() else ""
    # One batch is often one message. What doesn't fit any more is still in Admin.
    fits = sum(map(len, _files.values())) + sum(map(len, pictures)) <= MAX_FILES
    shown = {f"{secrets.token_hex(6)}.webp": data for data in pictures} if fits else {}
    _files.update(shown)
    _queue.append(container(
        colour,
        text(head),
        text("\n".join(lines)) if lines else None,
        text(quoted) if quoted else None,
        {"type": 12, "items": [{"media": {"url": f"attachment://{name}"}} for name in shown]} if shown else None,
        buttons((label, site_url(url)) for label, url in links),
    ))
    if _flush is None:
        loop = asyncio.get_running_loop()
        _flush = loop.call_later(BATCH_SECONDS, lambda: loop.create_task(_send()))


async def _send() -> None:
    global _dropped, _flush
    _flush = None
    batch, _queue[:] = list(_queue), []
    if _dropped:
        batch.append(container(GREY, text(f"-# {_dropped} more events were dropped while the queue was full.")))
        _dropped = 0
    await send(batch)


def fields(rows: Mapping[str, str]) -> str:
    """Labelled lines for a summary block."""
    return "\n".join(f"**{name}** {value}" for name, value in rows.items() if value)
