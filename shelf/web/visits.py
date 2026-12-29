"""Visitor stats: daily totals only, no IPs.

Caddy serves most of Shelf's pages as files, so visits are read from Caddy's access log rather
than seen by this process. Each minute, the lines written since the last read are parsed (only
those for Shelf's host), and each page view is counted with its country, browser, device,
referrer host and search term. The visitor key (client IP and user agent) is hashed with a random
salt that changes every day and is never stored, so nobody can be followed from one day to the
next. The read position is saved with the counts, so a restart neither loses nor repeats lines.
"""

from __future__ import annotations

import asyncio
import hashlib
import logging
import os
import re
import secrets
from collections import Counter
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, unquote, urlsplit

import msgspec
from litestar import Litestar

from shelf import config
from shelf.catalog.store import versioned_snapshot
from shelf.db.database import database
from shelf.web import events, pictures

log = logging.getLogger(__name__)

KEEP_DAYS = 400
# A description is someone's own words, so it goes sooner than the totals.
KEEP_DESCRIPTIONS = 90
# How long someone can pause in the middle of a word, in seconds.
TYPING_FOR = 20
# A page says it is open (core/here.ts). A visitor that doesn't within this many seconds is a bot, whatever it calls itself.
HERE = "/here"
HOLD = 120
GROUPS = ("new", "current")
GROUP_COUNTS = ("visitors", "came_back", "opened", "searched", "views")
THEMES = {
    "default": "Default",
    "material": "Material 3",
    "glass": "Liquid Glass",
    "discord": "Discord",
    "server": "Discord server",
    "burgundy": "Burgundy",
}


async def record_theme(theme: str) -> None:
    today = datetime.now(UTC).date()
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT INTO theme_applications (day, theme, total) VALUES (?, ?, 1) "
            "ON CONFLICT(day, theme) DO UPDATE SET total = total + 1",
            (today.isoformat(), theme),
        )
        await conn.execute("DELETE FROM theme_applications WHERE day < ?", ((today - timedelta(days=KEEP_DAYS)).isoformat(),))

# scan_state key holding "inode:offset" of the next unread access-log byte.
POSITION_KEY = "visits_log_position"
# Read at most this much new log per pass, so a backlog after downtime is spread over passes.
READ_LIMIT = 8 * 1024 * 1024
BOT = re.compile(
    r"bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|python|curl|wget|"
    r"httpclient|monitor|uptime|lighthouse|scrapy|go-http|java/|axios|node-fetch",
    re.I,
)
# Paths that are never page views.
SKIP = re.compile(
    r"^/(?:admin|manage|assets|banner|feedback|scan|request-refresh|share-image|whats-new/tour)(?:/|$)"
    r"|/(?:community-card|members)$"
)


class LogRequest(msgspec.Struct, gc=False):
    method: str = ""
    host: str = ""
    uri: str = ""
    client_ip: str = ""
    headers: dict[str, list[str]] = {}


class LogLine(msgspec.Struct, gc=False):
    """One line of Caddy's JSON access log, plus the cookie values the Shelf site appends."""

    request: LogRequest
    status: int = 0
    ts: float = 0.0
    resp_headers: dict[str, list[str]] = {}
    shelf_visited: str = ""
    shelf_opt_out: str = ""
    shelf_owner: str = ""
    shelf_group: str = ""


_LINE = msgspec.json.Decoder(LogLine)


class Visit(msgspec.Struct):
    day: str
    page: str
    referrer: str
    country: str
    browser: str
    device: str
    returning: bool
    bot: bool
    hash: str
    term: str = ""
    clicked_term: str = ""
    # Shelf searches while people type. Only the last of those is what they searched for.
    typing: bool = False
    searched: bool = False
    # Which version they got on their first visit, for who came after that began.
    group: str = ""
    # Whether this is surely a browser.
    proven: bool = False
    library: int = 0
    comparison: str = ""
    """The ids of the libraries that were compared, in order: "12,34"."""
    path: str = ""
    ts: float = 0.0


def browser_of(agent: str) -> str:
    if "Edg/" in agent:
        return "Edge"
    if "OPR/" in agent or "Opera" in agent:
        return "Opera"
    if "Firefox/" in agent or "FxiOS" in agent:
        return "Firefox"
    if "Chrome/" in agent or "CriOS" in agent:
        return "Chrome"
    if "Safari/" in agent:
        return "Safari"
    return "Other"


def device_of(agent: str) -> str:
    if re.search(r"iPad|Tablet", agent):
        return "Tablet"
    if re.search(r"Mobi|iPhone|Android", agent):
        return "Phone"
    return "Desktop"


def page_of(path: str, root: str) -> str:
    rest = path.removeprefix(root).strip("/")
    if not rest:
        return "Catalog"
    parts = rest.split("/")
    if parts[0] == "library":
        return "Library page" if len(parts) <= 3 else f"Library · {parts[3].capitalize()} tab"
    return {
        "news": "Releases",
        "compare": "Compare",
        "features": "Discord features",
        "about": "About",
        "settings": "Settings",
        "suggest": "Suggest",
        "repository-reviews": "Reviews",
        "review": "Site review",
    }.get(parts[0], "Other")


def search_term(query: str) -> str:
    """Not a description: those are counted in usage.py."""
    fields = parse_qs(query)
    if fields.get("intent") == ["1"]:
        return ""
    values = fields.get("q") or [""]
    return " ".join(values[0].lower().split())[:60]


def comparison_of(query: str) -> str:
    """Which libraries a Compare address shows. One on its own isn't a comparison yet."""
    names = (parse_qs(query).get("repos") or [""])[0][:4096].split(",")
    found = {state.repositories.get(name.strip().casefold(), 0) for name in [name for name in names if name.strip()][:4]} - {0}
    return ",".join(map(str, sorted(found))) if len(found) > 1 else ""


class Counter_:
    """Today's salt and the buffered counts."""

    def __init__(self) -> None:
        self.day = ""
        self.salt = b""
        self.views: Counter[tuple] = Counter()
        self.first: Counter[tuple] = Counter()
        self.hourly: Counter[tuple[str, int]] = Counter()
        # Every buffered key carries its day, so a flush after midnight writes yesterday's counts
        # under yesterday.
        self.hashes: set[tuple[str, str]] = set()
        self.seen: set[str] = set()
        # Who is surely a browser, with their group, and the pages of who hasn't shown it yet.
        self.proven: dict[str, str] = {}
        self.held: dict[str, list[Visit]] = {}
        self.groups: Counter[tuple[str, str, str]] = Counter()
        self.group_seen: set[tuple[str, str]] = set()
        self.terms: Counter[tuple[str, str]] = Counter()
        self.term_hashes: set[tuple[str, str, str]] = set()
        # The last thing each visitor was typing: its day, the term, when, and whether it was their first time with it.
        self.typed: dict[str, tuple[str, str, float, bool]] = {}
        self.clicks: Counter[tuple[str, str]] = Counter()
        self.comparisons: Counter[tuple[str, str]] = Counter()
        self.comparison_hashes: set[tuple[str, str, str]] = set()
        self.repositories: dict[str, int] = {}
        self.repositories_revision = ""
        self.saved_position = ""
        # Real (non-bot) visits since the last webhook post.
        self.recent: list[Visit] = []
        self.recent_bots: Counter[str] = Counter()

    def salted(self, day: str, key: str) -> str:
        if day != self.day:
            self.day, self.salt, self.seen, self.proven, self.group_seen = day, secrets.token_bytes(32), set(), {}, set()
        return hashlib.sha256(self.salt + key.encode()).hexdigest()[:16]


state = Counter_()


def _keep(visit: Visit) -> None:
    record(visit)
    if visit.bot:
        state.recent_bots[visit.browser] += 1
    else:
        state.recent.append(visit)


def take(visit: Visit) -> None:
    """Counts a visit, or holds it until the page has said that a browser opened it."""
    if visit.bot:
        _keep(visit)
    elif visit.proven:
        prove(visit.hash, visit.group)
        visit.group = visit.group or state.proven[visit.hash]
        _keep(visit)
    else:
        state.held.setdefault(visit.hash, []).append(visit)


def prove(key: str, group: str) -> None:
    state.proven[key] = group or state.proven.get(key, "")
    for visit in state.held.pop(key, ()):
        visit.group = visit.group or state.proven[key]
        _keep(visit)


def give_up(now: float) -> None:
    """What was held long enough came from a bot."""
    for key in [key for key, visits in state.held.items() if now - visits[0].ts > HOLD]:
        for visit in state.held.pop(key):
            visit.bot = True
            _keep(visit)


def count_group(visit: Visit) -> None:
    if visit.bot or not visit.group:
        return
    where = (visit.day, visit.group)
    if not visit.typing:
        state.groups[*where, "views"] += 1
    for count, happened in (("visitors", True), ("came_back", visit.returning), ("opened", bool(visit.library)), ("searched", visit.searched)):
        if happened and (visit.hash, count) not in state.group_seen:
            state.group_seen.add((visit.hash, count))
            state.groups[*where, count] += 1


def record(visit: Visit) -> None:
    count_group(visit)
    row = (
        visit.day, visit.page, visit.library, visit.referrer, visit.country,
        visit.browser, visit.device, int(bool(visit.returning)), int(bool(visit.bot)),
    )
    if visit.typing:
        # Another list on the same page, not another page.
        count_term(visit)
        return
    state.views[row] += 1
    if visit.hash not in state.seen:
        state.seen.add(visit.hash)
        state.hashes.add((visit.day, visit.hash))
        state.first[row] += 1
        if not visit.bot:
            hour = datetime.fromtimestamp(visit.ts, UTC).hour if visit.ts else datetime.now(UTC).hour
            state.hourly[visit.day, hour] += 1
    count_term(visit)
    if visit.comparison and not visit.bot:
        state.comparisons[visit.day, visit.comparison] += 1
        state.comparison_hashes.add((visit.day, visit.comparison, visit.hash))
    if visit.clicked_term and not visit.bot:
        state.clicks[visit.day, visit.clicked_term] += 1


def count_term(visit: Visit) -> None:
    if visit.term and not visit.bot:
        forget_half_typed(visit)
        key = (visit.day, visit.term, visit.hash)
        if visit.typing:
            state.typed[visit.hash] = (visit.day, visit.term, visit.ts, key not in state.term_hashes)
        state.terms[visit.day, visit.term] += 1
        state.term_hashes.add(key)


def forget_half_typed(visit: Visit) -> None:
    """Takes back what the same person had typed a moment earlier, when this goes on from it."""
    day, term, ts, first = state.typed.pop(visit.hash, ("", "", 0.0, False))
    if term and day == visit.day and visit.ts - ts < TYPING_FOR and (visit.term.startswith(term) or term.startswith(visit.term)):
        state.terms[day, term] -= 1
        if not state.terms[day, term]:
            del state.terms[day, term]
        if first:
            state.term_hashes.discard((day, term, visit.hash))


async def library_ids() -> dict[str, int]:
    revision, catalog = await versioned_snapshot()
    if state.repositories_revision != revision:
        state.repositories = {library.repository.casefold(): key for key, library in catalog.libraries.items()}
        state.repositories_revision = revision
    return state.repositories


def _first(headers: dict[str, list[str]], name: str) -> str:
    values = headers.get(name)
    return values[0] if values else ""


def first_day(value: str) -> str:
    """The first-visit cookie: a date from Shelf, or Unix seconds from Caddy's static pages."""
    if value.isdecimal():
        return datetime.fromtimestamp(int(value), UTC).date().isoformat()
    return value if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value) else ""


def here(line: LogLine, root: str) -> tuple[str, str] | None:
    """Who a page says is there, and their group."""
    request = line.request
    if request.method != "POST" or line.status != 204 or urlsplit(request.uri).path.removeprefix(root) != HERE:
        return None
    if line.shelf_opt_out == "off" or line.shelf_owner:
        return None
    day = datetime.fromtimestamp(line.ts, UTC).date().isoformat()
    return visitor(day, request), line.shelf_group if line.shelf_group in GROUPS else ""


def visitor(day: str, request: LogRequest) -> str:
    agent = " ".join(_first(request.headers, "User-Agent")[:512].split())
    client = _first(request.headers, "Cf-Connecting-Ip") or request.client_ip
    return state.salted(day, f"{client}|{agent}")


def from_log(line: LogLine, root: str) -> Visit | None:
    """A visit from one access-log line, or None when it isn't a page view to count."""
    request = line.request
    if line.status != 200 or request.method != "GET" or line.shelf_owner or line.shelf_opt_out == "off":
        return None
    if not _first(line.resp_headers, "Content-Type").startswith("text/html"):
        return None
    if _first(request.headers, "X-Catalog-Background") == "scan-poll" or _first(request.headers, "X-Shelf-Sorted") == "1":
        return None
    target = urlsplit(request.uri)
    path = target.path.removeprefix(root) or "/"
    if SKIP.search(path):
        return None
    agent = " ".join(_first(request.headers, "User-Agent")[:512].split())
    referrer_url = urlsplit(_first(request.headers, "Referer"))
    referrer = (referrer_url.hostname or "").lower().removeprefix("www.")
    if referrer == request.host.lower():
        referrer = ""
    own_search = referrer_url.hostname == request.host and referrer_url.path.rstrip("/") in ("", root)
    day = datetime.fromtimestamp(line.ts, UTC).date().isoformat() if line.ts else datetime.now(UTC).date().isoformat()
    first = first_day(line.shelf_visited)
    page = page_of(path, "")
    key = visitor(day, request)
    return Visit(
        day=day,
        page=page,
        referrer="Direct" if not referrer else referrer[:100],
        country=_first(request.headers, "Cf-Ipcountry")[:2].upper() or "??",
        browser=browser_of(agent),
        device=device_of(agent),
        returning=bool(first) and first < day,
        bot=bool(BOT.search(agent)) or not agent,
        hash=key,
        term=search_term(target.query) if page == "Catalog" else "",
        typing=_first(request.headers, "X-Shelf-Typing") == "1",
        searched=page == "Catalog" and bool("".join(parse_qs(target.query).get("q", ())).strip()),
        group=line.shelf_group if line.shelf_group in GROUPS else "",
        proven=bool(first) or key in state.proven,
        clicked_term=search_term(referrer_url.query) if own_search and page.startswith("Library") else "",
        library=_library_of(path),
        comparison=comparison_of(target.query) if page == "Compare" else "",
        path=unquote(target.path)[:200],
        ts=line.ts,
    )


def _library_of(path: str) -> int:
    parts = path.strip("/").split("/")
    if len(parts) >= 3 and parts[0] == "library":
        return state.repositories.get(unquote(f"{parts[1]}/{parts[2]}").casefold(), 0)
    return 0


class Reader:
    """Follows Caddy's access log across rotations, from the position saved with the counts."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self.inode = 0
        self.offset = 0

    def restore(self, saved: str) -> None:
        inode, _, offset = saved.partition(":")
        if inode.isdecimal() and offset.isdecimal():
            self.inode, self.offset = int(inode), int(offset)

    def position(self) -> str:
        return f"{self.inode}:{self.offset}"

    def read(self) -> list[bytes]:
        """New complete lines since the last read."""
        try:
            stat = self.path.stat()
        except FileNotFoundError:
            return []
        if stat.st_ino != self.inode or stat.st_size < self.offset:
            # Rotated or truncated (lines left in the rotated file are given up), or first run.
            first_run = self.inode == 0
            self.inode, self.offset = stat.st_ino, (stat.st_size if first_run else 0)
        with self.path.open("rb") as handle:
            handle.seek(self.offset)
            data = handle.read(READ_LIMIT)
        end = data.rfind(b"\n") + 1
        self.offset += end
        return data[:end].splitlines()


reader = Reader(Path(os.path.expanduser(config.get("ACCESS_LOG", "~/.local/state/caddy/access.log"))))


async def ingest() -> None:
    """Count the page views Caddy logged since the last pass."""
    host = config.get("HOST", "shelf.soheab.com").encode()
    marker = b'"host":"' + host + b'"'
    lines = await asyncio.to_thread(reader.read)
    if not lines:
        give_up(datetime.now(UTC).timestamp())
        return
    await library_ids()
    root = config.url_prefix()
    for raw in lines:
        if marker not in raw:
            continue
        try:
            line = _LINE.decode(raw)
            found = here(line, root)
            visit = None if found else from_log(line, root)
        except (msgspec.ValidationError, msgspec.DecodeError):
            continue
        if found:
            prove(*found)
        elif visit is not None:
            give_up(visit.ts)
            take(visit)


async def flush() -> None:
    if not (state.views or state.terms or state.clicks or state.hashes or state.groups):
        if reader.position() != state.saved_position:
            await database.save_discovery_state(reader.position(), POSITION_KEY)
            state.saved_position = reader.position()
        return
    views, first, hashes, hourly = state.views, state.first, state.hashes, state.hourly
    state.hourly = Counter()
    groups, state.groups = state.groups, Counter()
    terms, term_hashes, clicks = state.terms, state.term_hashes, state.clicks
    state.views, state.first, state.hashes = Counter(), Counter(), set()
    state.terms, state.term_hashes, state.clicks = Counter(), set(), Counter()
    state.typed = {}
    comparisons, comparison_hashes = state.comparisons, state.comparison_hashes
    state.comparisons, state.comparison_hashes = Counter(), set()
    today = datetime.now(UTC).date().isoformat()
    try:
        async with database.catalog_transaction(immediate=True) as conn:
            await conn.executemany(
                """
                INSERT INTO visits_daily VALUES (?,?,?,?,?,?,?,?,?,?,?)
                ON CONFLICT DO UPDATE SET views = views + excluded.views,
                    visitors = visitors + excluded.visitors
                """,
                [(*row, count, first.get(row, 0)) for row, count in views.items()],
            )
            await conn.executemany(
                "INSERT INTO visits_hourly VALUES (?, ?, ?)"
                " ON CONFLICT DO UPDATE SET visitors = visitors + excluded.visitors",
                [(day, hour, count) for (day, hour), count in hourly.items()],
            )
            await conn.executemany("INSERT OR IGNORE INTO visitor_days VALUES (?, ?)", list(hashes))
            for (day, group, name), count in groups.items():
                await conn.execute(
                    f"INSERT INTO visit_groups(day, grp, {name}) VALUES (?, ?, ?)"
                    f" ON CONFLICT DO UPDATE SET {name} = {name} + excluded.{name}", (day, group, count))
            new_term_visitors: Counter[tuple[str, str]] = Counter()
            for day, term, h in term_hashes:
                await conn.execute(
                    "INSERT OR IGNORE INTO visit_term_hashes VALUES (?, ?, ?)", (day, term, h)
                )
                if (await conn.fetchone("SELECT changes()"))[0]:
                    new_term_visitors[day, term] += 1
            for day, term in set(terms) | set(clicks):
                await conn.execute(
                    """
                    INSERT INTO visit_terms VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT DO UPDATE SET searches = searches + excluded.searches,
                        visitors = visitors + excluded.visitors, clicks = clicks + excluded.clicks
                    """,
                    (day, term, terms.get((day, term), 0), new_term_visitors.get((day, term), 0),
                     clicks.get((day, term), 0)),
                )
            await save_comparisons(conn, comparisons, comparison_hashes)
            await conn.execute("DELETE FROM comparison_hashes WHERE day < ?", (today,))
            await conn.execute("DELETE FROM visitor_days WHERE day < ?", (today,))
            await conn.execute("DELETE FROM visit_term_hashes WHERE day < ?", (today,))
            cutoff = (datetime.now(UTC).date() - timedelta(days=KEEP_DAYS)).isoformat()
            await conn.execute("DELETE FROM visits_daily WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM visit_terms WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM visits_hourly WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM comparisons_daily WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM settings_daily WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM visit_groups WHERE day < ?", (cutoff,))
            descriptions = (datetime.now(UTC).date() - timedelta(days=KEEP_DESCRIPTIONS)).isoformat()
            await conn.execute("DELETE FROM descriptions_daily WHERE day < ?", (descriptions,))
            await conn.execute("INSERT OR REPLACE INTO scan_state VALUES (?, ?)", (POSITION_KEY, reader.position()))
        state.saved_position = reader.position()
    except Exception:
        # Put the counts back so the next flush tries again.
        state.views.update(views)
        state.first.update(first)
        state.hourly.update(hourly)
        state.hashes |= hashes
        state.groups.update(groups)
        state.terms.update(terms)
        state.term_hashes |= term_hashes
        state.clicks.update(clicks)
        state.comparisons.update(comparisons)
        state.comparison_hashes |= comparison_hashes
        raise


async def save_comparisons(conn: Any, counts: Counter[tuple[str, str]], hashes: set[tuple[str, str, str]]) -> None:
    visitors: Counter[tuple[str, str]] = Counter()
    for day, libraries, h in hashes:
        await conn.execute("INSERT OR IGNORE INTO comparison_hashes VALUES (?, ?, ?)", (day, libraries, h))
        if (await conn.fetchone("SELECT changes()"))[0]:
            visitors[day, libraries] += 1
    await conn.executemany(
        "INSERT INTO comparisons_daily VALUES (?, ?, ?, ?)"
        " ON CONFLICT DO UPDATE SET views = views + excluded.views, visitors = visitors + excluded.visitors",
        [(*key, count, visitors[key]) for key, count in counts.items()],
    )


# scan_state key holding the last UTC day a summary was posted for.
SUMMARY_KEY = "visits_summary_day"
# Lines per message; the rest of a busy minute is reported as a count.
POST_LIMIT = 40


flag = events.flag


def describe(visit: Visit) -> str:
    path = visit.path or "/"
    parts = [
        f"<t:{int(visit.ts or datetime.now(UTC).timestamp())}:t> {flag(visit.country)}",
        f"[{visit.page}]({events.site_url(path)}) `{path[:60]}`",
        f"{visit.browser} · {visit.device.lower()}",
        "returning" if visit.returning else "**new**",
    ]
    if visit.referrer != "Direct":
        parts.append(f"via {visit.referrer}")
    if visit.term:
        parts.append(f"searched “{visit.term}”")
    return " · ".join(parts)


def _ranked(counter: Counter[str], limit: int = 4) -> str:
    return ", ".join(f"{name} {count}" for name, count in counter.most_common(limit))


async def post_recent() -> None:
    """Post the real visits read in this pass, with an overview and one line per view."""
    bots, state.recent_bots = state.recent_bots, Counter()
    if not state.recent:
        return
    batch, state.recent = state.recent, []
    visitors = len({v.hash for v in batch})
    new = len({v.hash for v in batch if not v.returning})
    head = (
        f"### 👀 {len(batch)} page view{'s' * (len(batch) != 1)} · {visitors} visitor{'s' * (visitors != 1)}"
        f"\n-# {new} new · {visitors - new} returning"
    )
    if bots:
        head += f" · {sum(bots.values())} bot hit{'s' * (sum(bots.values()) != 1)} not shown"
    overview = events.fields({
        "Countries": _ranked(Counter(f"{flag(v.country)} {v.country}" for v in batch)),
        "Pages": _ranked(Counter(v.page for v in batch), 3),
        "Referrers": _ranked(Counter(v.referrer for v in batch if v.referrer != "Direct"), 3),
        "Searches": ", ".join(dict.fromkeys(f"“{v.term}”" for v in batch if v.term)),
    })
    lines = [describe(v) for v in batch[:POST_LIMIT]]
    if len(batch) > POST_LIMIT:
        lines.append(f"-# …and {len(batch) - POST_LIMIT} more")
    containers = [events.container(events.BLURPLE, events.text(head), events.text(overview), events.divider())]
    chunk: list[str] = []
    for line in lines:
        if sum(len(x) + 1 for x in chunk) + len(line) > 1900:
            containers[-1]["components"].append(events.text("\n".join(chunk)))
            containers.append(events.container(events.BLURPLE))
            chunk = []
        chunk.append(line)
    containers[-1]["components"].append(events.text("\n".join(chunk)))
    await events.send(containers)


def _top(rows: list[tuple[str, int]], limit: int = 5) -> str:
    return "\n".join(f"{name} · **{count}**" for name, count in rows[:limit]) or "—"


def _change(now: int, before: int) -> str:
    if not before:
        return ""
    delta = round((now - before) / before * 100)
    return f" ({'+' if delta >= 0 else ''}{delta}% vs the day before)"


async def post_summary() -> None:
    """Once per UTC day, post yesterday's totals compared with the day before."""
    today = datetime.now(UTC).date()
    yesterday, before = (today - timedelta(days=1)).isoformat(), (today - timedelta(days=2)).isoformat()
    last = await database.load_discovery_state(SUMMARY_KEY)
    if last is None:
        # First run: start from today rather than posting old days.
        await database.save_discovery_state(yesterday, SUMMARY_KEY)
        return
    if last >= yesterday:
        return
    async with database.catalog_connection() as conn:
        async def rows(column: str) -> list[tuple[str, int]]:
            found = await conn.fetchall(
                f"SELECT {column}, SUM(views) v FROM visits_daily WHERE day = ? AND bot = 0 "
                f"GROUP BY {column} ORDER BY v DESC LIMIT 5", (yesterday,),
            )
            return [(str(r[0]), int(r[1])) for r in found]

        async def totals(day: str) -> tuple[int, int, int, int]:
            row = await conn.fetchone(
                "SELECT COALESCE(SUM(CASE WHEN bot = 0 THEN views END), 0), "
                "COALESCE(SUM(CASE WHEN bot = 0 THEN visitors END), 0), "
                "COALESCE(SUM(CASE WHEN bot = 0 AND repeat = 1 THEN visitors END), 0), "
                "COALESCE(SUM(CASE WHEN bot = 1 THEN views END), 0) FROM visits_daily WHERE day = ?", (day,),
            )
            return tuple(int(x) for x in row)  # type: ignore[return-value]

        views, visitors, returning, bots = await totals(yesterday)
        old_views, old_visitors, _, _ = await totals(before)
        countries = [(f"{flag(c)} {c}", n) for c, n in await rows("country")]
        pages, referrers = await rows("page"), await rows("referrer")
        browsers, devices = await rows("browser"), await rows("device")
        terms = await conn.fetchall(
            "SELECT term, searches FROM visit_terms WHERE day = ? ORDER BY searches DESC LIMIT 5", (yesterday,),
        )
    head = (
        f"## 📊 Shelf on {yesterday}\n"
        + events.fields({
            "Views": f"{views}{_change(views, old_views)}",
            "Visitors": f"{visitors}{_change(visitors, old_visitors)} · {returning} returning",
            "Bot hits": f"{bots} (not counted above)",
        })
    )
    sections = {
        "🌍 Countries": _top(countries), "📄 Pages": _top(pages), "🔗 Referrers": _top(referrers),
        "🧭 Browsers": _top(browsers), "📱 Devices": _top(devices),
        "🔎 Searches": _top([(f"“{t}”", int(n)) for t, n in terms]),
    }
    body = "\n\n".join(f"**{name}**\n{value}" for name, value in sections.items())
    await events.send([events.container(
        events.GREEN, events.text(head), events.divider(True), events.text(body),
        events.buttons([("Open Shelf", events.site_url("/"))]),
    )])
    await database.save_discovery_state(yesterday, SUMMARY_KEY)


async def _pass() -> None:
    try:
        await ingest()
        await flush()
    except Exception:
        log.exception("Could not save visitor stats")
    try:
        await post_recent()
        await post_summary()
    except Exception:
        log.exception("Could not post visitor stats to Discord")
    # Now and then is enough: they stay for months.
    if datetime.now(UTC).minute == 0:
        try:
            await pictures.delete_old()
        except Exception:
            log.exception("Could not delete old pictures")


@asynccontextmanager
async def lifespan(_: Litestar) -> AsyncGenerator[None]:
    """Read Caddy's log and write the counts every minute, and once more on shutdown."""
    if not config.background():
        yield
        return
    if saved := await database.load_discovery_state(POSITION_KEY):
        reader.restore(saved)
        state.saved_position = saved

    async def loop() -> None:
        while True:
            await asyncio.sleep(60)
            await _pass()

    task = asyncio.create_task(loop())
    try:
        yield
    finally:
        task.cancel()
        await _pass()
