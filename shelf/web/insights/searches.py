"""What people search for, in a few words or described, and whether Shelf finds it."""

from __future__ import annotations

import logging
from collections import Counter

import msgspec

from shelf.catalog.search import normalize
from shelf.db.database import database
from shelf.web import visits
from shelf.web.assessment import assessed_catalog
from shelf.web.insights.base import LIST_LIMIT, Filters, Item, Period, change

log = logging.getLogger(__name__)

FIELDS = {"show": ""}
SHOWN = {"terms": ("Searches", "searches"), "described": ("Descriptions", "descriptions")}
MOST = 100
EXPORT = ("day", "description", "searches", "found", "found_with_ai", "understood")


class Term(msgspec.Struct):
    term: str
    searches: int
    people: int
    opened: int
    """Percentage of searches after which a library was opened."""
    finds: int
    """Libraries it finds today."""


class Description(msgspec.Struct):
    day: str
    text: str
    searches: int
    found: int | None
    found_with_ai: int | None
    understood: str


class Report(msgspec.Struct):
    counts: dict[str, int]
    changes: dict[str, int | None]
    chart: list[tuple[str, int]]
    before: list[int]
    different: int
    opened: int
    rare: int
    """Searches whose term only one person used, which stay hidden."""
    empty: int
    terms: list[Term]
    missing: list[Item]
    descriptions: list[Description]
    topics: list[Item]


async def report(filters: Filters) -> Report:
    period, before = filters.period, filters.period.before
    try:
        await visits.flush()
    except Exception:
        log.exception("Could not save visitor stats")
    async with database.catalog_transaction() as conn:
        async def per_day(table: str, of: Period) -> dict[str, int]:
            return dict(await conn.fetchall(f"SELECT day, sum(searches) FROM {table} WHERE day BETWEEN ? AND ? GROUP BY 1", of.bounds))

        tables = {"terms": "visit_terms", "described": "descriptions_daily"}
        now = {key: await per_day(table, period) for key, table in tables.items()}
        old = {key: await per_day(table, before) for key, table in tables.items()}
        rows = await conn.fetchall(
            "SELECT term, sum(searches), sum(visitors), sum(clicks) FROM visit_terms WHERE day BETWEEN ? AND ?"
            " GROUP BY 1 ORDER BY 2 DESC, 1", period.bounds)
        described = await conn.fetchall(
            "SELECT day, text, searches, found, found_with_ai, understood FROM descriptions_daily"
            " WHERE day BETWEEN ? AND ? ORDER BY day DESC, rowid DESC LIMIT ?", (*period.bounds, MOST))
        topics = await conn.fetchall(
            "SELECT understood, sum(searches) FROM descriptions_daily WHERE understood != '' AND day BETWEEN ? AND ? GROUP BY 1", period.bounds)
    _, libraries = await assessed_catalog()
    entries = [row["search_entry"] for row in libraries]

    def finds(term: str) -> int:
        query = normalize(term)
        words, compact = query.split(), query.replace(" ", "")
        return sum(1 for entry in entries if words and entry.score(query, words, compact))

    # A term someone alone used could say who they are.
    shared = [row for row in rows if row[2] >= 2]
    terms = [
        Term(term, searches, people, min(100, round(100 * clicks / searches)) if searches else 0, finds(term))
        for term, searches, people, clicks in shared[:MOST] if searches
    ]
    counts = {key: sum(days.values()) for key, days in now.items()}
    meant: Counter[str] = Counter()
    for labels, searches in topics:
        meant.update({label: searches for label in labels.split(", ")})
    shown = filters["show"]
    # Both are kept by the day.
    days = Period("", period.start, period.end)
    clicks = sum(row[3] for row in rows)
    found = [Description(*row) for row in described]
    return Report(
        counts=counts, changes={key: change(counts[key], sum(old[key].values())) for key in counts},
        chart=[(day, now[shown].get(day, 0)) for day in days.list_days()] if period.unit == "hour" else period.series(now[shown]),
        before=[] if period.unit == "hour" else [count for _, count in before.series(old[shown])] if old[shown] else [],
        different=len(rows), opened=min(100, round(100 * clicks / counts["terms"])) if counts["terms"] else 0,
        rare=sum(row[1] for row in rows if row[2] < 2),
        empty=sum(row.searches for row in found if not row.found and not row.found_with_ai),
        terms=terms, missing=[Item(name=row.term, count=row.searches) for row in terms if not row.finds][:LIST_LIMIT],
        descriptions=found, topics=[Item(name=name, count=count) for name, count in meant.most_common(LIST_LIMIT)],
    )


async def export(filters: Filters) -> list[tuple[str | int, ...]]:
    async with database.catalog_connection() as conn:
        rows = await conn.fetchall(
            "SELECT day, text, searches, coalesce(found, ''), coalesce(found_with_ai, ''), understood FROM descriptions_daily"
            " WHERE day BETWEEN ? AND ? ORDER BY day DESC, rowid DESC", filters.period.bounds)
    return [tuple(row) for row in rows]
