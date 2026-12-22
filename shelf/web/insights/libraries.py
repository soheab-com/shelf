"""The collection itself: what is in it, how healthy it is and what is growing."""

from __future__ import annotations

import statistics
from collections import Counter
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from typing import Any

import msgspec

from shelf.catalog.priority import kind_of
from shelf.db.database import database
from shelf.web.assessment import assessed_catalog
from shelf.web.insights.base import LIST_LIMIT, Filters, Item

FIELDS = {"kind": "Kind", "language": "Language", "health": "Health", "state": "State", "size": "Stars", "license": "License", "show": ""}
KINDS = {"library": "Libraries", "addon": "Add-ons", "fork": "Forks"}
STATES = {"live": "Not archived", "archived": "Archived", "hidden": "Hidden from Shelf"}
SIZES = {"0": "Under 10", "10": "10 to 99", "100": "100 to 999", "1000": "1,000 to 9,999", "10000": "10,000 or more"}
SHOWN = {"stars": ("Stars gained", "stars"), "added": ("New on Shelf", "new"), "health": ("Health scores that changed", "changed")}
PUSHED = ((30, "In the last month"), (90, "1 to 3 months ago"), (365, "3 to 12 months ago"), (730, "1 to 2 years ago"))


class Report(msgspec.Struct):
    total: int
    everything: int
    stars: int
    gained: int
    added: int
    median_health: int | None
    active: int
    archived: int
    chart: list[tuple[str, int]]
    lists: dict[str, list[Item]]


def size_of(stars: int) -> str:
    return next(key for key in reversed(SIZES) if stars >= int(key))


def pushed_of(stamp: str, now: datetime) -> str:
    if not stamp:
        return "Unknown"
    days = (now - datetime.fromisoformat(stamp)).days
    return next((label for limit, label in PUSHED if days <= limit), "Over 2 years ago")


async def report(filters: Filters) -> Report:
    catalog, rows = await assessed_catalog()
    now, period = datetime.now(UTC), filters.period
    hidden = set(catalog.excluded)
    kinds = {key: kind_of(library) for key, library in catalog.libraries.items()}
    # What each filter compares, for one row.
    of: dict[str, Callable[[dict[str, Any]], str]] = {
        "kind": lambda row: kinds.get(row["id"], "library"),
        "language": lambda row: row["language"] or "Unknown",
        "health": lambda row: row["health"]["status"].capitalize(),
        "state": lambda row: "hidden" if row["id"] in hidden else "archived" if row["archived"] else "live",
        "size": lambda row: size_of(row["stars"]),
        "license": lambda row: row["license"] or "None",
    }
    chosen = {key: filters[key] for key in of if filters[key]}
    values = [{key: read(row) for key, read in of.items()} for row in rows]
    # What is hidden only counts when asked for.
    values_of = {row["id"]: value for row, value in zip(rows, values, strict=True)}

    def matches(value: dict[str, str], without: str = "") -> bool:
        return (value["state"] != "hidden" or without == "state" or chosen.get("state") == "hidden") and all(
            value[key] == wanted for key, wanted in chosen.items() if key != without)

    def ranked(field: str, names: dict[str, str] | None = None) -> list[Item]:
        counts = Counter(value[field] for value in values if matches(value, field))
        order = [(key, counts[key]) for key in names] if names else counts.most_common(LIST_LIMIT)
        return [Item(name=(names or {}).get(key, key), count=count, key=key) for key, count in order if count]

    picked = [row for row in rows if matches(values_of[row["id"]])]
    ids = msgspec.json.encode([row["id"] for row in picked]).decode()
    names = {row["id"]: row["repository"] for row in picked}
    first, last = period.bounds
    async with database.catalog_transaction() as conn:
        # The day before the period too, so the first day has something to be compared with.
        early = (period.start - timedelta(days=7)).isoformat()
        steps = await conn.fetchall(
            """
            SELECT repository_id, day, step FROM (
                SELECT repository_id, day, stars - lag(stars) OVER (PARTITION BY repository_id ORDER BY day) AS step
                FROM star_counts WHERE day BETWEEN ? AND ? AND repository_id IN (SELECT value FROM json_each(?))
            ) WHERE step IS NOT NULL AND step != 0 AND day >= ?
            """, (early, last, ids, first))
        added = await conn.fetchall(
            "SELECT repository_id, min(day) AS day FROM star_counts GROUP BY repository_id"
            " HAVING day > (SELECT min(day) FROM star_counts) AND day BETWEEN ? AND ?", (first, last))
        readings = await conn.fetchall(
            """
            SELECT repository_id, day, step FROM (
                SELECT repository_id, substr(recorded, 1, 10) AS day,
                       score - lag(score) OVER (PARTITION BY repository_id ORDER BY recorded) AS step
                FROM health_history WHERE recorded < ? AND repository_id IN (SELECT value FROM json_each(?))
            ) WHERE step IS NOT NULL AND step != 0 AND day >= ?
            """, (period.stamps[1], ids, first))
    added = [row for row in added if row[0] in names]
    stars, health = Counter[int](), Counter[int]()
    for key, _, step in steps:
        stars[key] += step
    for key, _, step in readings:
        health[key] += step

    def movers(counter: Counter[int], sign: int) -> list[Item]:
        moved = sorted((item for item in counter.items() if item[1] * sign > 0), key=lambda item: -abs(item[1]))
        return [Item(name=names[key], count=abs(step), key=str(key), shown=f"{step:+,}".replace("-", "−")) for key, step in moved[:LIST_LIMIT]]

    per_day = Counter[str]()
    for _, day, step in {"stars": steps, "added": [(key, day, 1) for key, day in added],
                         "health": [(key, day, 1) for key, day, _ in readings]}[filters["show"]]:
        per_day[day] += step
    scores = [row["health"]["score"] for row in picked if row["health"]["score"] is not None]
    recent = (now - timedelta(days=90)).isoformat()
    return Report(
        total=len(picked),
        everything=len(rows) - len(hidden & set(values_of)),
        stars=sum(row["stars"] for row in picked),
        gained=sum(stars.values()),
        added=len(added),
        median_health=round(statistics.median(scores)) if scores else None,
        active=sum((row["pushed"] or "") >= recent for row in picked),
        archived=sum(bool(row["archived"]) for row in picked),
        chart=[(day, max(0, count)) for day, count in per_day_bars(period, per_day)],
        lists={
            "kind": ranked("kind", KINDS),
            "language": ranked("language"),
            "health": ranked("health"),
            "state": ranked("state", STATES),
            "size": ranked("size", SIZES),
            "license": ranked("license"),
            "pushed": [Item(name=label, count=count) for label, count in ordered_pushes(picked, now)],
            "gained": movers(stars, 1),
            "lost": movers(stars, -1),
            "healthier": movers(health, 1),
            "weaker": movers(health, -1),
            "added": [Item(name=names[key], count=0, key=str(key), shown=day) for key, day in sorted(added, key=lambda row: row[1], reverse=True)[:LIST_LIMIT]],
        },
    )


def per_day_bars(period: Any, per_day: Counter[str]) -> list[tuple[str, int]]:
    """These are kept once a day, so a single day is one bar."""
    return [(period.start.isoformat(), per_day[period.start.isoformat()])] if period.days == 1 else period.series(per_day)


def ordered_pushes(rows: list[dict[str, Any]], now: datetime) -> list[tuple[str, int]]:
    counts = Counter(pushed_of(row["pushed"], now) for row in rows)
    return [(label, counts[label]) for label in (*(label for _, label in PUSHED), "Over 2 years ago", "Unknown") if counts[label]]
