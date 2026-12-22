"""Visitors, from the daily totals `visits.py` keeps. A row there has every property of a visit, so any
combination can be asked for."""

from __future__ import annotations

import logging
from datetime import date

import msgspec

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web import visits
from shelf.web.events import flag
from shelf.web.insights.base import LIST_LIMIT, Filters, Item, Period, change, items

log = logging.getLogger(__name__)

FIELDS = {
    "who": "Visitors", "country": "Country", "device": "Device", "browser": "Browser", "referrer": "Came from",
    "page": "Page", "library": "Library", "by": "",
}
WHO = {"new": "New", "returning": "Returning", "bots": "Bots"}
DIMENSIONS = ("country", "device", "browser", "referrer", "page")
WEEKDAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")


class TermRow(msgspec.Struct):
    term: str
    searches: int
    visitors: int
    clicked: int


class Report(msgspec.Struct):
    visitors: int
    visitors_change: int | None
    views: int
    views_change: int | None
    returning: int
    bots: int
    bot_share: int
    busiest: tuple[str, int] | None
    counting: str
    """What the chart and the lists count: visitors or views."""
    chart: list[tuple[str, int]] | None
    """None when there is nothing to draw it from: hours aren't kept per filter."""
    before: list[int]
    lists: dict[str, list[Item]]
    landing: list[Item]
    rising: list[Item]
    weekdays: list[tuple[str, int]]
    hours: list[tuple[str, int]]
    terms: list[TermRow]


def page_name(page: str) -> str:
    return "Shelf home" if page == "Catalog" else page


def country_name(code: str) -> str:
    return "Unknown" if code == "??" else f"{flag(code)} {code}"


def where(filters: Filters, period: Period, without: str = "") -> tuple[str, tuple[str | int, ...]]:
    """The condition for a period and the filters, except the one a list is for: that list keeps its other choices."""
    who = filters["who"]
    parts, values = ["day BETWEEN ? AND ?", f"bot = {int(who == 'bots')}"], [*period.bounds]
    if who in ("new", "returning"):
        parts.append(f"repeat = {int(who == 'returning')}")
    for column in (*DIMENSIONS, "library"):
        value = filters[column]
        if value and column != without:
            parts.append(f"{column} = ?")
            values.append(int(value) if column == "library" and value.isdecimal() else value)
    return " AND ".join(parts), tuple(values)


async def report(filters: Filters) -> Report:
    period, before = filters.period, filters.period.before
    try:
        await visits.flush()
    except Exception:
        log.exception("Could not save visitor stats")
    catalog = await snapshot()
    # A visitor counts once a day, on the page they came in on. Within one page only views say something.
    counting = "views" if filters["by"] == "views" or filters["page"] or filters["library"] else "visitors"
    narrowed = any(filters[key] for key in FIELDS if key != "by")

    def library(key: str) -> str:
        found = catalog.libraries.get(int(key))
        return found.repository if found else f"#{key}"

    async with database.catalog_transaction() as conn:
        async def totals(of: Period) -> tuple[int, int, int]:
            condition, values = where(filters, of)
            row = await conn.fetchone(
                "SELECT coalesce(sum(visitors), 0), coalesce(sum(views), 0),"
                f" coalesce(sum(CASE WHEN repeat THEN visitors END), 0) FROM visits_daily WHERE {condition}", values,
            )
            return row[0], row[1], row[2]

        async def by_day(of: Period) -> dict[str, int]:
            condition, values = where(filters, of)
            return dict(await conn.fetchall(
                f"SELECT day, sum({counting}) FROM visits_daily WHERE {condition} GROUP BY day", values))

        async def by_hour(of: Period) -> dict[str, int]:
            return {f"{hour:02}": count for hour, count in await conn.fetchall(
                "SELECT hour, sum(visitors) FROM visits_hourly WHERE day BETWEEN ? AND ? GROUP BY hour", of.bounds)}

        async def ranked(column: str, count: str, of: Period, limit: int = LIST_LIMIT) -> list[tuple[str, int]]:
            condition, values = where(filters, of, without=column)
            if column == "library":
                condition += " AND library != 0"
            return [(str(row[0]), row[1]) for row in await conn.fetchall(
                f"SELECT {column}, sum({count}) FROM visits_daily WHERE {condition}"
                " GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT ?", (*values, limit))]

        visitors, views, returning = await totals(period)
        old_visitors, old_views, _ = await totals(before)
        row = await conn.fetchone(
            "SELECT coalesce(sum(CASE WHEN bot THEN views END), 0), coalesce(sum(views), 0)"
            " FROM visits_daily WHERE day BETWEEN ? AND ?", period.bounds,
        )
        bots, everything = row[0], row[1]
        if period.unit == "hour":
            days = {}
            chart = None if narrowed or counting == "views" else period.series(await by_hour(period))
            previous = [count for _, count in before.series(await by_hour(before))] if chart else []
        else:
            days = await by_day(period)
            chart = period.series(days)
            previous = [count for _, count in before.series(await by_day(before))]
        lists = {}
        for column in DIMENSIONS:
            # Where people went is about views. The rest is about who they were.
            found = await ranked(column, "views" if column == "page" else counting, period)
            lists[column] = items(found, {"page": page_name, "country": country_name}.get(column, str))
        libraries = await ranked("library", "views", period)
        lists["library"] = items(libraries, library)
        old_libraries = dict(await ranked("library", "views", before, 5000)) if old_views else {}
        landing = [] if filters["page"] or filters["library"] else items(await ranked("page", "visitors", period), page_name)
        hours = await by_hour(period) if period.days > 1 and not narrowed else {}
        terms = await conn.fetchall(
            "SELECT term, sum(searches), sum(visitors), sum(clicks) FROM visit_terms WHERE day BETWEEN ? AND ?"
            " GROUP BY term HAVING sum(visitors) >= 2 ORDER BY 2 DESC LIMIT 50", period.bounds,
        )

    weekdays: list[tuple[str, int]] = []
    if period.days >= 14 and any(days.values()):
        weekdays = by_weekday(period, days)
    rising = sorted(
        (Item(name=library(key), count=grown, key=key, shown=f"+{grown:,}")
         for key, count in libraries if (grown := count - old_libraries.get(key, 0)) > 0),
        key=lambda item: -item.count,
    )[:LIST_LIMIT] if old_libraries else []
    return Report(
        visitors=visitors,
        visitors_change=change(visitors, old_visitors),
        views=views,
        views_change=change(views, old_views),
        returning=round(100 * returning / visitors) if visitors else 0,
        bots=bots,
        bot_share=round(100 * bots / everything) if everything else 0,
        busiest=max(chart, key=lambda bar: bar[1]) if chart and any(count for _, count in chart) else None,
        counting=counting,
        chart=chart,
        before=previous if any(previous) else [],
        lists=lists,
        landing=landing,
        rising=rising,
        weekdays=weekdays,
        hours=[(f"{hour:02}:00", hours.get(f"{hour:02}", 0)) for hour in range(24)] if hours else [],
        terms=[
            TermRow(term, searches, people, min(100, round(100 * clicks / searches)) if searches else 0)
            for term, searches, people, clicks in terms
        ],
    )


def by_weekday(period: Period, days: dict[str, int]) -> list[tuple[str, int]]:
    """The average for each day of the week, counted from the first day anything was recorded."""
    known = [day for day in period.list_days() if day >= min(days)]
    totals: dict[int, list[int]] = {index: [] for index in range(7)}
    for day in known:
        totals[date.fromisoformat(day).weekday()].append(days.get(day, 0))
    return [(WEEKDAYS[index], round(sum(found) / len(found)) if found else 0) for index, found in totals.items()]


EXPORT = ("day", "page", "library", "referrer", "country", "browser", "device", "returning", "views", "visitors")


async def export(filters: Filters) -> list[tuple[str | int, ...]]:
    """The rows behind the page, for a spreadsheet."""
    condition, values = where(filters, filters.period)
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall(
            "SELECT day, page, library, referrer, country, browser, device, repeat, sum(views), sum(visitors)"
            f" FROM visits_daily WHERE {condition} GROUP BY 1, 2, 3, 4, 5, 6, 7, 8 ORDER BY 1, 9 DESC", values,
        )
    names = {key: found.repository for key, found in (await snapshot()).libraries.items()}
    return [(row[0], page_name(row[1]), names.get(row[2], ""), *tuple(row)[3:]) for row in rows]
