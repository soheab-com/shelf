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
from urllib.parse import parse_qs, unquote, urlsplit

import msgspec
from litestar import Litestar

from shelf import config
from shelf.catalog.store import versioned_snapshot
from shelf.db.database import database
from shelf.web import events

log = logging.getLogger(__name__)

KEEP_DAYS = 400
THEMES = {
    "default": "Default",
    "material": "Material 3",
    "glass": "Liquid Glass",
    "discord": "Discord",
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
    r"|/community-card$"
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
    library: int = 0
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
        "about": "About",
        "settings": "Settings",
        "suggest": "Suggest",
        "repository-reviews": "Reviews",
        "review": "Site review",
    }.get(parts[0], "Other")


def search_term(query: str) -> str:
    values = parse_qs(query).get("q") or [""]
    return " ".join(values[0].lower().split())[:60]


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
        self.terms: Counter[tuple[str, str]] = Counter()
        self.term_hashes: set[tuple[str, str, str]] = set()
        self.clicks: Counter[tuple[str, str]] = Counter()
        self.repositories: dict[str, int] = {}
        self.repositories_revision = ""
        self.saved_position = ""
        # Real (non-bot) visits since the last webhook post.
        self.recent: list[Visit] = []
        self.recent_bots: Counter[str] = Counter()

    def salted(self, day: str, key: str) -> str:
        if day != self.day:
            self.day, self.salt, self.seen = day, secrets.token_bytes(32), set()
        return hashlib.sha256(self.salt + key.encode()).hexdigest()[:16]


state = Counter_()


def record(visit: Visit) -> None:
    row = (
        visit.day, visit.page, visit.library, visit.referrer, visit.country,
        visit.browser, visit.device, int(bool(visit.returning)), int(bool(visit.bot)),
    )
    state.views[row] += 1
    if visit.hash not in state.seen:
        state.seen.add(visit.hash)
        state.hashes.add((visit.day, visit.hash))
        state.first[row] += 1
        if not visit.bot:
            hour = datetime.fromtimestamp(visit.ts, UTC).hour if visit.ts else datetime.now(UTC).hour
            state.hourly[visit.day, hour] += 1
    if visit.term and not visit.bot:
        state.terms[visit.day, visit.term] += 1
        state.term_hashes.add((visit.day, visit.term, visit.hash))
    if visit.clicked_term and not visit.bot:
        state.clicks[visit.day, visit.clicked_term] += 1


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


def from_log(line: LogLine, root: str) -> Visit | None:
    """A visit from one access-log line, or None when it isn't a page view to count."""
    request = line.request
    if line.status != 200 or request.method != "GET" or line.shelf_owner or line.shelf_opt_out == "off":
        return None
    if not _first(line.resp_headers, "Content-Type").startswith("text/html"):
        return None
    if _first(request.headers, "X-Catalog-Background") == "scan-poll":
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
    client = _first(request.headers, "Cf-Connecting-Ip") or request.client_ip
    page = page_of(path, "")
    return Visit(
        day=day,
        page=page,
        referrer="Direct" if not referrer else referrer[:100],
        country=_first(request.headers, "Cf-Ipcountry")[:2].upper() or "??",
        browser=browser_of(agent),
        device=device_of(agent),
        returning=bool(first) and first < day,
        bot=bool(BOT.search(agent)) or not agent,
        hash=state.salted(day, f"{client}|{agent}"),
        term=search_term(target.query) if page == "Catalog" else "",
        clicked_term=search_term(referrer_url.query) if own_search and page.startswith("Library") else "",
        library=_library_of(path),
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
        return
    await library_ids()
    root = config.url_prefix()
    for raw in lines:
        if marker not in raw:
            continue
        try:
            visit = from_log(_LINE.decode(raw), root)
        except (msgspec.ValidationError, msgspec.DecodeError):
            continue
        if visit is not None:
            record(visit)
            if visit.bot:
                state.recent_bots[visit.browser] += 1
            else:
                state.recent.append(visit)


async def flush() -> None:
    if not (state.views or state.terms or state.clicks or state.hashes):
        if reader.position() != state.saved_position:
            await database.save_discovery_state(reader.position(), POSITION_KEY)
            state.saved_position = reader.position()
        return
    views, first, hashes, hourly = state.views, state.first, state.hashes, state.hourly
    state.hourly = Counter()
    terms, term_hashes, clicks = state.terms, state.term_hashes, state.clicks
    state.views, state.first, state.hashes = Counter(), Counter(), set()
    state.terms, state.term_hashes, state.clicks = Counter(), set(), Counter()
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
            await conn.execute("DELETE FROM visitor_days WHERE day < ?", (today,))
            await conn.execute("DELETE FROM visit_term_hashes WHERE day < ?", (today,))
            cutoff = (datetime.now(UTC).date() - timedelta(days=KEEP_DAYS)).isoformat()
            await conn.execute("DELETE FROM visits_daily WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM visit_terms WHERE day < ?", (cutoff,))
            await conn.execute("DELETE FROM visits_hourly WHERE day < ?", (cutoff,))
            await conn.execute("INSERT OR REPLACE INTO scan_state VALUES (?, ?)", (POSITION_KEY, reader.position()))
        state.saved_position = reader.position()
    except Exception:
        # Put the counts back so the next flush tries again.
        state.views.update(views)
        state.first.update(first)
        state.hourly.update(hourly)
        state.hashes |= hashes
        state.terms.update(terms)
        state.term_hashes |= term_hashes
        state.clicks.update(clicks)
        raise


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


@asynccontextmanager
async def lifespan(_: Litestar) -> AsyncGenerator[None]:
    """Read Caddy's log and write the counts every minute, and once more on shutdown."""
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


class TermRow(msgspec.Struct):
    term: str
    searches: int
    visitors: int
    clicked: int


class Report(msgspec.Struct):
    visitors: int
    views: int
    returning: int
    change: int | None
    bots: int
    per_day: list[tuple[str, int]]
    pages: list[tuple[str, int]]
    libraries: list[tuple[str, int]]
    referrers: list[tuple[str, int]]
    countries: list[tuple[str, int]]
    browsers: list[tuple[str, int]]
    devices: list[tuple[str, int]]
    themes: list[tuple[str, int]]
    terms: list[TermRow]


async def report(days: int) -> Report:
    today = datetime.now(UTC).date()
    start = (today - timedelta(days=days - 1)).isoformat()
    before = (today - timedelta(days=2 * days - 1)).isoformat()
    try:
        await flush()
    except Exception:
        log.exception("Could not save visitor stats")
    async with database.catalog_transaction() as conn:
        humans = "bot = 0 AND day >= ?"

        async def top(column: str, limit: int = 6) -> list[tuple[str, int]]:
            rows = await conn.fetchall(
                f"SELECT {column}, sum(views) FROM visits_daily WHERE {humans} GROUP BY 1 ORDER BY 2 DESC LIMIT ?",
                (start, limit),
            )
            return [(row[0], row[1]) for row in rows]

        async def top_visitors(column: str, limit: int = 6) -> list[tuple[str, int]]:
            rows = await conn.fetchall(
                f"SELECT {column}, sum(visitors) FROM visits_daily WHERE {humans} GROUP BY 1 ORDER BY 2 DESC LIMIT ?",
                (start, limit),
            )
            return [(row[0], row[1]) for row in rows if row[1]]

        totals = await conn.fetchone(
            f"SELECT coalesce(sum(visitors), 0), coalesce(sum(views), 0),"
            f" coalesce(sum(CASE WHEN repeat THEN visitors END), 0) FROM visits_daily WHERE {humans}",
            (start,),
        )
        previous = await conn.fetchone(
            "SELECT coalesce(sum(visitors), 0) FROM visits_daily WHERE bot = 0 AND day >= ? AND day < ?",
            (before, start),
        )
        bots = await conn.fetchone(
            "SELECT coalesce(sum(views), 0) FROM visits_daily WHERE bot = 1 AND day >= ?", (start,)
        )
        hourly = dict(
            await conn.fetchall("SELECT hour, visitors FROM visits_hourly WHERE day = ?", (start,))
        ) if days == 1 else {}
        per_day = dict(
            await conn.fetchall(
                f"SELECT day, sum(visitors) FROM visits_daily WHERE {humans} GROUP BY day", (start,)
            )
        )
        libraries = await conn.fetchall(
            "SELECT v.library, coalesce(r.full_name, ''), sum(v.views) FROM visits_daily v"
            " LEFT JOIN repositories r ON r.id = v.library"
            " WHERE v.bot = 0 AND v.day >= ? AND v.library != 0"
            " GROUP BY v.library ORDER BY 3 DESC LIMIT 6",
            (start,),
        )
        terms = await conn.fetchall(
            "SELECT term, sum(searches), sum(visitors), sum(clicks) FROM visit_terms WHERE day >= ?"
            " GROUP BY term HAVING sum(visitors) >= 2 ORDER BY 2 DESC LIMIT 20",
            (start,),
        )
        result = {
            "visitors": totals[0],
            "views": totals[1],
            "returning": round(100 * totals[2] / totals[0]) if totals[0] else 0,
            "change": round(100 * (totals[0] - previous[0]) / previous[0]) if previous[0] else None,
            "bots": bots[0],
            "per_day": [
                (f"{hour:02}:00", hourly.get(hour, 0)) for hour in range(24)
            ] if days == 1 else [
                ((today - timedelta(days=days - 1 - i)).isoformat(), per_day.get((today - timedelta(days=days - 1 - i)).isoformat(), 0))
                for i in range(days)
            ],
            "pages": [
                ("Shelf home" if page == "Catalog" else page, count)
                for page, count in await top("page")
            ],
            "libraries": [(name.split("/")[-1] or str(key), views) for key, name, views in libraries],
            "referrers": await top_visitors("referrer"),
            "countries": await top_visitors("country"),
            "browsers": await top_visitors("browser"),
            "devices": await top_visitors("device"),
            "themes": [
                (THEMES.get(theme, theme), total)
                for theme, total in await conn.fetchall(
                    "SELECT theme, sum(total) FROM theme_applications WHERE day >= ? GROUP BY theme ORDER BY 2 DESC, theme",
                    (start,),
                )
            ],
            "terms": [
                {
                    "term": term,
                    "searches": searches,
                    "visitors": visitors,
                    "clicked": round(100 * clicks / searches) if searches else 0,
                }
                for term, searches, visitors, clicks in terms
            ],
        }
    return msgspec.convert(result, Report)
