"""Visitor stats: daily totals only, no IPs.

soheab.com sends an X-Catalog-Visit header on page requests with the visitor's country, user
agent, referrer host, an unsalted key (a hash of IP and user agent), the day of their first visit
and whether they opted out. Here the key is hashed again with a random salt that changes every
day and is never written down, so the same person can't be followed from one day to the next.
Counts are buffered in memory and written once a minute.

The header is trusted as-is: the catalog only listens on 127.0.0.1, so only soheab.com's proxy
(which leaves it off for the owner) or another local process can send it.
"""

from __future__ import annotations

import asyncio
import hashlib
import logging
import os
import re
import secrets
from collections import Counter
from datetime import UTC, datetime, timedelta
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Any
from urllib.parse import parse_qs

import msgspec
from litestar import Litestar
from litestar.enums import ScopeType
from litestar.middleware import ASGIMiddleware
from litestar.types import ASGIApp, Message, Receive, Scope, Send

from shelf.db.database import database

log = logging.getLogger(__name__)

HEADER = b"x-catalog-visit"
KEEP_DAYS = 400
BOT = re.compile(
    r"bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|python|curl|wget|"
    r"httpclient|monitor|uptime|lighthouse|scrapy|go-http|java/|axios|node-fetch",
    re.I,
)


class VisitHeader(msgspec.Struct, forbid_unknown_fields=False):
    """What soheab.com's proxy sends in X-Catalog-Visit."""

    agent: str = ""
    country: str = ""
    referrer: str = ""
    referrer_query: str = ""
    key: str = ""
    first: str = ""
    opt_out: bool = False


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
        # Every buffered key carries its day, so a flush after midnight writes yesterday's counts
        # under yesterday.
        self.hashes: set[tuple[str, str]] = set()
        self.seen: set[str] = set()
        self.terms: Counter[tuple[str, str]] = Counter()
        self.term_hashes: set[tuple[str, str, str]] = set()
        self.clicks: Counter[tuple[str, str]] = Counter()
        self.repositories: dict[str, int] = {}
        self.repositories_at = datetime.min.replace(tzinfo=UTC)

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
    if visit.term and not visit.bot:
        state.terms[visit.day, visit.term] += 1
        state.term_hashes.add((visit.day, visit.term, visit.hash))
    if visit.clicked_term and not visit.bot:
        state.clicks[visit.day, visit.clicked_term] += 1


async def library_ids() -> dict[str, int]:
    now = datetime.now(UTC)
    if now - state.repositories_at > timedelta(minutes=10):
        async with database.catalog_transaction() as conn:
            rows = await conn.fetchall("SELECT id, full_name FROM repositories")
        state.repositories = {name.casefold(): key for key, name in rows}
        state.repositories_at = now
    return state.repositories


def parse(raw: bytes | None, path: str, query: str, root: str, now: datetime) -> Visit | None:
    """A visit from the proxy's header, or None when it shouldn't be counted."""
    if not raw:
        return None
    try:
        data = msgspec.json.decode(raw, type=VisitHeader)
    except (msgspec.ValidationError, msgspec.DecodeError):
        return None
    if data.opt_out:
        return None
    day = now.date().isoformat()
    referrer = data.referrer.lower().removeprefix("www.")
    page = page_of(path, root)
    return Visit(
        day=day,
        page=page,
        referrer="Direct" if not referrer else referrer[:100],
        country=data.country[:2].upper() or "??",
        browser=browser_of(data.agent),
        device=device_of(data.agent),
        returning=bool(data.first) and data.first < day,
        bot=bool(BOT.search(data.agent)) or not data.agent,
        hash=state.salted(day, data.key + data.agent),
        term=search_term(query) if page == "Catalog" else "",
        clicked_term=search_term(data.referrer_query) if page.startswith("Library") else "",
    )


async def flush() -> None:
    if not (state.views or state.terms or state.clicks or state.hashes):
        return
    views, first, hashes = state.views, state.first, state.hashes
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
    except Exception:
        # Put the counts back so the next flush tries again.
        state.views.update(views)
        state.first.update(first)
        state.hashes |= hashes
        state.terms.update(terms)
        state.term_hashes |= term_hashes
        state.clicks.update(clicks)
        raise


@asynccontextmanager
async def lifespan(_: Litestar) -> AsyncGenerator[None]:
    """Write buffered counts every minute, and once more on shutdown."""

    async def loop() -> None:
        while True:
            await asyncio.sleep(60)
            try:
                await flush()
            except Exception:
                log.exception("Could not save visitor stats")

    task = asyncio.create_task(loop())
    try:
        yield
    finally:
        task.cancel()
        try:
            await flush()
        except Exception:
            log.exception("Could not save visitor stats")


class VisitMiddleware(ASGIMiddleware):
    """Counts GET requests that return an HTML page with status 200, outside admin and forms."""

    scopes = (ScopeType.HTTP,)
    # Matched against handler paths, which include the router prefix (CATALOG_PATH, maybe empty).
    exclude_path_pattern = (
        rf"^{re.escape(os.environ.get('CATALOG_PATH', '/discord/libraries').rstrip('/'))}"
        r"/(admin|manage|assets|banner|feedback|scan|request-refresh)(/|$)",
    )

    def should_bypass_for_scope(self, scope: Scope) -> bool:
        return scope["method"] != "GET" or not any(
            name == HEADER for name, _ in scope.get("headers") or []
        )

    async def handle(self, scope: Scope, receive: Receive, send: Send, next_app: ASGIApp) -> None:
        from shelf.web.feedback import PAGE

        result: dict[str, Any] = {}

        async def watch(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = dict(message.get("headers") or [])
                result["status"] = message["status"]
                result["html"] = headers.get(b"content-type", b"").startswith(b"text/html")
                result["repository"] = headers.get(b"x-catalog-repository", b"").decode()
            await send(message)

        await next_app(scope, receive, watch)
        if result.get("status") != 200 or not result.get("html"):
            return
        try:
            raw = dict(scope["headers"]).get(HEADER)
            visit = parse(raw, scope["path"], scope.get("query_string", b"").decode(), PAGE, datetime.now(UTC))
            if visit is None:
                return
            if result["repository"]:
                visit.library = (await library_ids()).get(result["repository"].casefold(), 0)
            record(visit)
        except Exception:
            log.exception("Could not count a visit")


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
