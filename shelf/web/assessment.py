"""Display rows for every library with health attached, shared by every page.

Building rows for ~1,000 libraries and scoring their health takes most of a second, so:

* display rows are rebuilt once per catalog revision, and only for libraries whose data or edits
  changed (the snapshot keeps unchanged `Library` objects, so identity tells us);
* health is scored once per input mix (page views on or off, reviews on or off) and hour, since
  it counts whole days since the last push and release;
* when the catalog changes, pages keep the previous rows until the new ones are ready, so no
  visitor waits for a rebuild. Owner edits call `fresh()` so the owner sees the change at once.
"""

from __future__ import annotations

import asyncio
import logging
import time
from dataclasses import dataclass, field
from typing import Any

from litestar import Request

from shelf import memory
from shelf.catalog import health as health_checks
from shelf.catalog.detection import display
from shelf.catalog.search import SearchEntry
from shelf.catalog.store import star_history, versioned_snapshot
from shelf.db.database import database
from shelf.models import Catalog, Library
from shelf.web import feedback
from shelf.web.addresses import remember as remember_addresses

Row = dict[str, Any]
Views = dict[int, int]
Reviews = dict[int, tuple[int, float]]
Key = tuple[Any, ...]
log = logging.getLogger(__name__)
# Health and page-view inputs change slowly; rescoring hourly keeps day-based scores current.
SCORE_PERIOD = 3600


@dataclass(slots=True)
class Built:
    revision: str
    catalog: Catalog
    rows: list[Row]
    stars: dict[int, list[tuple[str, int]]]
    # (hour, views bucket, reviews revision) -> scored rows, and the inputs each was scored with
    scored: dict[tuple[Any, ...], list[Row]] = field(default_factory=dict)
    inputs: dict[tuple[Any, ...], tuple[Views | None, Reviews | None]] = field(default_factory=dict)
    # casefolded "owner/repo" -> library id
    by_name: dict[str, int] = field(default_factory=dict)


_built: Built | None = None
_rebuild: asyncio.Task[Built] | None = None
_score_lock = asyncio.Lock()
_scoring: dict[tuple[str, Key], asyncio.Task[list[Row]]] = {}
# Library id -> (the Library it was built from, its edits, the display row without health).
_display: dict[int, tuple[Library, dict[str, str], Row]] = {}
_views: tuple[int, dict[int, int]] | None = None
_reviews: tuple[int, dict[int, tuple[int, float]]] | None = None


def _build_rows(catalog: Catalog) -> list[Row]:
    rows: list[Row] = []
    seen: dict[int, tuple[Library, dict[str, str], Row]] = {}
    with memory.building():
        for library in catalog.libraries.values():
            edits = catalog.edits.get(library.id, {})
            cached = _display.get(library.id)
            if cached is not None and cached[0] is library and cached[1] == edits:
                row = cached[2]
            else:
                row = display(library, edits)
                row["search_entry"] = SearchEntry.from_row(row)
            seen[library.id] = (library, edits, row)
            rows.append(row)
        _display.clear()
        _display.update(seen)
    return rows


def _score(rows: list[Row], stars: dict[int, list[tuple[str, int]]], views: Views | None,
           reviews: Reviews | None) -> list[Row]:
    with memory.building():
        scored = [dict(row) for row in rows]
        health_checks.assess_catalog(scored, stars, views=views or {}, reviews=reviews or {})
    return scored


async def _build() -> Built:
    (revision, catalog), stars = await asyncio.gather(versioned_snapshot(), star_history())
    rows = await asyncio.to_thread(_build_rows, catalog)
    remember_addresses({row["id"]: row["repository"] for row in rows})
    by_name = {row["repository"].casefold(): row["id"] for row in rows}
    built = Built(revision, catalog, rows, stars, by_name=by_name)
    # Score the input mixes visitors were just using before publishing, so the first request
    # after a refresh doesn't wait for scoring either.
    hour = int(time.time() // SCORE_PERIOD)
    if _built is not None:
        for key, (views, reviews) in list(_built.inputs.items())[-2:]:
            async with _score_lock:
                scored = await asyncio.to_thread(_score, rows, stars, views, reviews)
            fresh_key = (hour, *key[1:])
            built.scored[fresh_key] = scored
            built.inputs[fresh_key] = (views, reviews)
    return built


async def _current(*, wait: bool) -> Built:
    """The newest built rows; while a newer revision builds, the previous rows unless `wait`."""
    global _rebuild
    while True:
        revision = await database.catalog_cache_key()
        if _built is not None and _built.revision == revision:
            return _built
        if _rebuild is None or _rebuild.done():
            _rebuild = asyncio.create_task(_build())
            _rebuild.add_done_callback(_finished)
        if _built is not None and not wait:
            return _built
        result = await asyncio.shield(_rebuild)
        if not wait or result.revision == await database.catalog_cache_key():
            return result


def _finished(task: asyncio.Task[Built]) -> None:
    global _built
    if task.cancelled():
        return
    if (error := task.exception()) is not None:
        log.error("Could not rebuild Shelf's rows; the next request tries again", exc_info=error)
        return
    result = task.result()
    if _built is None or _built.revision != result.revision:
        _built = result


async def fresh() -> None:
    """Wait until rows reflect the latest catalog revision (after an owner edit)."""
    await _current(wait=True)


async def library_id(name: str) -> int | None:
    """The id of the library at owner/repo `name`. A name missing from the current rows waits
    for a pending rebuild first, so a just-added library never 404s; otherwise this is a lookup."""
    key = name.casefold()
    built = await _current(wait=False)
    if key not in built.by_name:
        built = await _current(wait=True)
    return built.by_name.get(key)


def _shape(key: Key) -> tuple[bool, bool]:
    return key[1] is not None, key[2] is not None


async def _score_task(built: Built, views: Views | None, reviews: Reviews | None, key: Key) -> list[Row]:
    try:
        async with _score_lock:
            if (scored := built.scored.get(key)) is not None:
                return scored
            scored = await asyncio.to_thread(_score, built.rows, built.stars, views, reviews)
        if len(built.scored) >= 4:
            oldest = next(iter(built.scored))
            del built.scored[oldest]
            built.inputs.pop(oldest, None)
        built.scored[key] = scored
        built.inputs[key] = (views, reviews)
        return scored
    finally:
        _scoring.pop((built.revision, key), None)


async def _scored(built: Built, views: Views | None, reviews: Reviews | None, key: Key, *, wait: bool = False) -> list[Row]:
    """Rows scored for `key`. While a new hour's or new inputs' scores are computed, the newest
    scores with the same inputs switched on keep being served."""
    if (scored := built.scored.get(key)) is not None:
        return scored
    task = _scoring.get((built.revision, key))
    if task is None:
        task = asyncio.create_task(_score_task(built, views, reviews, key))
        _scoring[built.revision, key] = task
    previous = next((rows for k, rows in reversed(built.scored.items()) if _shape(k) == _shape(key)), None)
    if previous is not None and not wait:
        return previous
    return await asyncio.shield(task)


async def _recent_views() -> tuple[int, dict[int, int]]:
    global _views
    bucket = int(time.time() // SCORE_PERIOD)
    if _views is None or _views[0] != bucket:
        views, _ = await feedback.health_inputs(True, False)
        _views = (bucket, views)
    return _views


async def _review_scores() -> tuple[int, dict[int, tuple[int, float]]]:
    global _reviews
    revision = feedback.reviews_revision()
    if _reviews is None or _reviews[0] != revision:
        _, reviews = await feedback.health_inputs(False, True)
        _reviews = (revision, reviews)
    return _reviews


async def catalog_search_rows() -> tuple[Catalog, list[Row]]:
    """Rows for name searches that do not use visitor-specific health scores."""
    built = await _current(wait=False)
    return built.catalog, built.rows


async def assessed_catalog(request: Request | None = None, *, card_reviews: bool = False, wait: bool = False) -> tuple[Catalog, list[Row]]:
    """The catalog and its display rows with health attached, for this visitor's settings."""
    built = await _current(wait=wait)
    hour = int(time.time() // SCORE_PERIOD)
    views_key: int | None = None
    reviews_key: int | None = None
    views: dict[int, int] = {}
    reviews: dict[int, tuple[int, float]] = {}
    health_reviews: dict[int, tuple[int, float]] = {}
    if feedback.enabled() and request is not None:
        reviews_enabled = await feedback.reviews_enabled(request)
        card_reviews = card_reviews and reviews_enabled
        if request.cookies.get("catalog-health-views") != "off":
            views_key, views = await _recent_views()
        review_health = reviews_enabled and request.cookies.get("catalog-health-reviews") != "off"
        if review_health or card_reviews:
            reviews_key, reviews = await _review_scores()
        if review_health:
            health_reviews = reviews
    else:
        card_reviews = False
    # Only the inputs to health scoring belong in this key; cards and search share the scores.
    key = (hour, views_key if views else None, reviews_key if health_reviews else None)
    rows = await _scored(built, views or None, health_reviews or None, key, wait=wait)
    # Showing a rating on a card is independent of using it as a health signal.
    if card_reviews and reviews:
        rows = [{**row, "card_reviews": reviews[row["id"]]} if row["id"] in reviews else row for row in rows]
    return built.catalog, rows
