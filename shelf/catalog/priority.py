"""How much each repo matters, which sets how often it's refreshed.

Each signal is scaled to 0..1, weighted, and the points add up to a score from 0 to 100. The score
picks an interval between a kind's shortest and longest (libraries, add-ons and forks each have
their own). Pure functions here; `refresher.py` stores the results.
"""

from __future__ import annotations

import math
from datetime import UTC, datetime
from typing import Any

import msgspec

from shelf.catalog.health import days_since, ramp
from shelf.models import Catalog, Library

KIND_LIBRARY, KIND_ADDON, KIND_FORK = "library", "addon", "fork"
KINDS = (KIND_LIBRARY, KIND_ADDON, KIND_FORK)
MODES = ("score", "groups", "on_demand")


class Signals(msgspec.Struct):
    views: int = 0
    position: int = 0
    total: int = 1
    stars: int = 0
    health: float | None = None
    reviews: int = 0
    pushed_days: float | None = None
    released_days: float | None = None
    changes: int = 0
    open_items: int = 0


def kind_of(library: Library) -> str:
    if library.fork:
        return KIND_FORK
    return KIND_ADDON if library.parents else KIND_LIBRARY


def capped_log(value: float, full: float) -> float:
    return min(1.0, math.log1p(max(0.0, value)) / math.log1p(full))


def normalised(s: Signals) -> dict[str, float]:
    return {
        "views": capped_log(s.views, 2000),
        "position": 1 - s.position / max(1, s.total - 1),
        "stars": capped_log(s.stars, 50000),
        "health": max(0.0, min(1.0, (s.health or 0) / 100)),
        "reviews": min(s.reviews / 10, 1.0),
        "push": 0.0 if s.pushed_days is None else ramp(s.pushed_days, ((0, 1), (30, 0.5), (365, 0))),
        "release": 0.0
        if s.released_days is None
        else ramp(s.released_days, ((0, 1), (90, 0.5), (730, 0))),
        "changes": min(s.changes / 5, 1.0),
        "open_items": 1.0 if s.open_items else 0.0,
    }


def contributions(s: Signals, weights: dict[str, float]) -> dict[str, float]:
    """Points per signal; they add up to the score (0 to 100)."""
    total = sum(max(0.0, w) for w in weights.values()) or 1
    values = normalised(s)
    return {
        name: round(100 * max(0.0, weights.get(name, 0)) * values[name] / total, 2)
        for name in values
    }


def score(s: Signals, weights: dict[str, float]) -> float:
    return round(min(100.0, sum(contributions(s, weights).values())), 1)


def standings(scores: dict[int, float], kinds: dict[int, str]) -> dict[int, float]:
    """Each repo's rank within its kind, 0 (lowest score) to 100 (highest). Intervals follow this
    instead of the raw score, so the spread stays the same while young signals like views are
    still near zero."""
    result: dict[int, float] = {}
    for kind in KINDS:
        ids = sorted((key for key in scores if kinds[key] == kind), key=lambda key: scores[key])
        last = max(1, len(ids) - 1)
        for index, key in enumerate(ids):
            result[key] = round(100 * index / last, 1)
    return result


def interval_hours(
    score: float,
    kind: str,
    mode: str,
    intervals: dict[str, list[float]],
    *,
    archived: bool,
    archived_hours: float,
    pinned_hours: float | None,
) -> float | None:
    """Hours between refreshes; None means only by hand. `score` is the standing (0 to 100)."""
    if pinned_hours is not None:
        return None if pinned_hours < 0 else pinned_hours
    if archived:
        return None if archived_hours < 0 else archived_hours
    lo, hi = intervals[kind]
    if mode == "groups":
        return lo if score >= 60 else (lo + hi) / 2 if score >= 25 else hi
    if mode == "on_demand":
        return hi
    return round(hi - (hi - lo) * max(0.0, min(100.0, score)) / 100, 2)


def is_slim(kind: str, score: float, slim_below: float) -> bool:
    return kind != KIND_LIBRARY or score < slim_below


def signals_for(
    catalog: Catalog,
    *,
    views: dict[int, int],
    reviews: dict[int, tuple[int, float]],
    health: dict[int, float],
    open_items: dict[int, int],
    now: datetime | None = None,
) -> dict[int, Signals]:
    now = now or datetime.now(UTC)
    ranked = sorted(catalog.libraries.values(), key=lambda lib: lib.stars, reverse=True)
    changes: dict[int, int] = {}
    for run in catalog.history[:20]:
        for change in run.changes:
            changes[change.id] = changes.get(change.id, 0) + 1
    return {
        lib.id: Signals(
            views=views.get(lib.id, 0),
            position=position,
            total=len(ranked),
            stars=lib.stars,
            health=health.get(lib.id),
            reviews=(reviews.get(lib.id) or (0, 0))[0],
            pushed_days=days_since(lib.pushed or "", now),
            released_days=days_since(lib.released or "", now),
            changes=changes.get(lib.id, 0),
            open_items=open_items.get(lib.id, 0),
        )
        for position, lib in enumerate(ranked)
    }


async def gather_signals(catalog: Catalog) -> dict[int, Signals]:
    """Signals for every repo, from the same data the catalog page uses."""
    import asyncio

    from shelf.web import feedback
    from shelf.catalog import suggestions
    from shelf.catalog.detection import display
    from shelf.catalog.store import star_history
    from shelf.catalog.health import assess_catalog

    stars = await star_history()

    def health_scores() -> dict[int, float]:
        rows: list[dict[str, Any]] = [
            display(lib, catalog.edits.get(lib.id, {})) for lib in catalog.libraries.values()
        ]
        assess_catalog(rows, stars)
        return {row["id"]: float(row["health"]["score"]) for row in rows}

    health = await asyncio.to_thread(health_scores)
    try:
        views, reviews = await asyncio.to_thread(feedback.health_inputs, True, True)
    except Exception:
        views, reviews = {}, {}
    open_items: dict[int, int] = {}
    for item in await suggestions.pending():
        open_items[item.library] = open_items.get(item.library, 0) + 1
    for key in catalog.edits:
        open_items[key] = open_items.get(key, 0) + 1
    return signals_for(
        catalog, views=views, reviews=reviews, health=health, open_items=open_items
    )
