"""How much of GitHub's limits Shelf uses, and for what."""

from __future__ import annotations

import statistics
from datetime import UTC, datetime

import msgspec

from shelf.db.database import database
from shelf.models import Catalog
from shelf.refresh import ratelimits, refresher
from shelf.web.admin_data import Gauge, gauges
from shelf.web.insights.base import Filters, Item, Period, change, items

FIELDS = {"caller": "Used for", "bucket": "API"}
CALLERS = {
    "libraries": "Libraries runner",
    "stars": "Daily stars pass",
    "addons": "Add-ons runner",
    "forks": "Forks runner",
    "discovery": "Discovery",
    "requests": "Requests",
    "manual": "Manual",
}
BUCKETS = {"core": "REST", "graphql": "GraphQL", "search": "Search"}


class Report(msgspec.Struct):
    calls: int
    calls_change: int | None
    per_day: int
    busiest: tuple[str, int] | None
    chart: list[tuple[str, int]]
    before: list[int]
    hours: list[tuple[str, int]]
    callers: list[Item]
    buckets: list[Item]
    gauges: list[Gauge]
    median_age: int | None
    median_top_age: int | None
    waiting: int


def where(filters: Filters, period: Period, without: str = "") -> tuple[str, tuple[str, ...]]:
    parts, values = ["hour >= ? AND hour < ?"], [*period.stamps]
    for column in ("caller", "bucket"):
        if filters[column] and column != without:
            parts.append(f"{column} = ?")
            values.append(filters[column])
    return " AND ".join(parts), tuple(values)


async def report(catalog: Catalog, filters: Filters) -> Report:
    now, period = datetime.now(UTC), filters.period
    async with database.catalog_transaction() as conn:
        async def grouped(expression: str, of: Period, without: str = "") -> dict[str, int]:
            condition, values = where(filters, of, without)
            return {row[0]: row[1] for row in await conn.fetchall(
                f"SELECT {expression}, sum(calls) FROM api_calls WHERE {condition} GROUP BY 1 ORDER BY 2 DESC", values)}

        part = "substr(hour, 12, 2)" if period.unit == "hour" else "substr(hour, 1, 10)"
        bars, old = await grouped(part, period), await grouped(part, period.before)
        hours = await grouped("substr(hour, 12, 2)", period) if period.days > 1 else {}
        callers, buckets = await grouped("caller", period, "caller"), await grouped("bucket", period, "bucket")
    states = await refresher.load_states()

    def age(chosen: list[refresher.RefreshState]) -> int | None:
        hours = [(now - datetime.fromisoformat(state.last_refreshed)).total_seconds() / 3600 for state in chosen if state.last_refreshed]
        return round(statistics.median(hours)) if hours else None

    chart = period.series(bars)
    previous = [count for _, count in period.before.series(old)]
    calls, recorded = sum(bars.values()), len(bars) if period.days > 1 else 1
    return Report(
        calls=calls,
        calls_change=change(calls, sum(old.values())),
        per_day=round(calls / recorded) if recorded else 0,
        busiest=max(chart, key=lambda bar: bar[1]) if calls else None,
        chart=chart,
        before=previous if any(previous) else [],
        hours=[(f"{hour:02}:00", round(hours.get(f"{hour:02}", 0) / max(1, recorded))) for hour in range(24)] if hours else [],
        callers=items(callers.items(), lambda key: CALLERS.get(key, key)),
        buckets=items(buckets.items(), lambda key: BUCKETS.get(key, key)),
        gauges=gauges(await ratelimits.snapshot(database), catalog.reserve_share),
        median_age=age(list(states.values())),
        median_top_age=age(sorted(states.values(), key=lambda state: -state.score)[:50]),
        waiting=sum(
            1 for state in states.values()
            if state.next_due and state.interval_hours is not None and state.next_due <= now.isoformat()
        ),
    )
