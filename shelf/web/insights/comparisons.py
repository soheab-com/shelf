"""What people put next to each other on Compare, from the daily totals `visits.py` keeps."""

from __future__ import annotations

import logging
from collections import Counter
from itertools import combinations

import msgspec

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.models import Catalog
from shelf.web import visits
from shelf.web.insights.base import LIST_LIMIT, Filters, Item, Period, change

log = logging.getLogger(__name__)

FIELDS = {"library": "Library", "size": "Libraries at once", "languages": "Languages", "by": ""}
SIZES = {"2": "Two", "3": "Three", "4": "Four"}
LANGUAGES = {"same": "The same language", "mixed": "Different languages"}
LOG_LIMIT = 100
EXPORT = ("day", "libraries", "opened", "visitors")


class Compared(msgspec.Struct):
    """One group of libraries on one day."""

    day: str
    ids: tuple[int, ...]
    views: int
    visitors: int


class Report(msgspec.Struct):
    visitors: int
    visitors_change: int | None
    views: int
    views_change: int | None
    groups: int
    libraries: int
    same_language: int
    """Percentage that stays within one language."""
    chart: list[tuple[str, int]]
    before: list[int]
    counting: str
    together: list[Item]
    lists: dict[str, list[Item]]
    log: list[tuple[str, list[str], int, int]]
    """(day, repositories, opened, visitors), newest first."""


def name_of(catalog: Catalog, key: int) -> str:
    found = catalog.libraries.get(key)
    return found.repository if found else f"#{key}"


async def compared(filters: Filters, period: Period, catalog: Catalog) -> list[Compared]:
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall(
            "SELECT day, libraries, views, visitors FROM comparisons_daily WHERE day BETWEEN ? AND ?", period.bounds)
    found = [Compared(row[0], tuple(map(int, row[1].split(","))), row[2], row[3]) for row in rows]
    library, size, languages = filters["library"], filters["size"], filters["languages"]
    return [
        row for row in found
        if (not library or library in map(str, row.ids))
        and (not size or len(row.ids) == int(size))
        and (not languages or one_language(catalog, row.ids) == (languages == "same"))
    ]


def one_language(catalog: Catalog, ids: tuple[int, ...]) -> bool:
    return len({found.language if (found := catalog.libraries.get(key)) else None for key in ids}) == 1


async def report(filters: Filters) -> Report:
    period, before = filters.period, filters.period.before
    try:
        await visits.flush()
    except Exception:
        log.exception("Could not save visitor stats")
    catalog = await snapshot()
    rows, old = await compared(filters, period, catalog), await compared(filters, before, catalog)
    counting = filters["by"] or "visitors"

    def count(row: Compared) -> int:
        return row.views if counting == "views" else row.visitors

    days, old_days = Counter[str](), Counter[str]()
    singles, pairs, groups, languages = Counter[int](), Counter[tuple[int, int]](), Counter[tuple[int, ...]](), Counter[str]()
    same = 0
    for row in old:
        old_days[row.day] += count(row)
    for row in rows:
        amount = count(row)
        days[row.day] += amount
        groups[row.ids] += amount
        singles.update(dict.fromkeys(row.ids, amount))
        pairs.update(dict.fromkeys(combinations(row.ids, 2), amount))
        spoken = {catalog.libraries[key].language or "Unknown" for key in row.ids if key in catalog.libraries}
        languages.update(dict.fromkeys(spoken, amount))
        same += amount * one_language(catalog, row.ids)

    def name(key: int) -> str:
        return name_of(catalog, key)

    chosen = int(filters["library"]) if filters["library"].isdecimal() else 0
    # With one library chosen, the question is what it is put next to.
    partners = [(other, amount) for pair, amount in pairs.most_common() if chosen in pair for other in pair if other != chosen]
    total = sum(count(row) for row in rows)
    visitors, views = sum(row.visitors for row in rows), sum(row.views for row in rows)
    return Report(
        visitors=visitors,
        visitors_change=change(visitors, sum(row.visitors for row in old)),
        views=views,
        views_change=change(views, sum(row.views for row in old)),
        groups=len(groups),
        libraries=len(singles),
        same_language=round(100 * same / total) if total else 0,
        # A comparison is kept per day, so one day is one bar.
        chart=[(period.start.isoformat(), days[period.start.isoformat()])] if period.days == 1 else period.series(days),
        before=[] if period.days == 1 or not old_days else [amount for _, amount in before.series(old_days)],
        counting=counting,
        together=[Item(name=name(key), count=amount, key=str(key)) for key, amount in partners[:LIST_LIMIT]] if chosen else [],
        lists={
            "library": [Item(name=name(key), count=amount, key=str(key)) for key, amount in singles.most_common(LIST_LIMIT)],
            "pairs": [
                Item(name=" and ".join(map(name, pair)), count=amount, key=",".join(map(name, pair)))
                for pair, amount in pairs.most_common(LIST_LIMIT)],
            "groups": [
                Item(name=", ".join(map(name, ids)), count=amount, key=",".join(map(name, ids)))
                for ids, amount in groups.most_common() if len(ids) > 2][:LIST_LIMIT],
            "spoken": [Item(name=key, count=amount) for key, amount in languages.most_common(LIST_LIMIT)],
        },
        log=[
            (row.day, [name(key) for key in row.ids], row.views, row.visitors)
            for row in sorted(rows, key=lambda row: (row.day, row.visitors, row.views), reverse=True)[:LOG_LIMIT]],
    )


async def export(filters: Filters) -> list[tuple[str | int, ...]]:
    catalog = await snapshot()
    rows = await compared(filters, filters.period, catalog)
    return [
        (row.day, " ".join(name_of(catalog, key) for key in row.ids), row.views, row.visitors)
        for row in sorted(rows, key=lambda row: (row.day, row.ids))]
