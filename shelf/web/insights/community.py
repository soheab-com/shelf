"""What people did on Shelf: favorites, reviews, suggestions, refresh requests and designs."""

from __future__ import annotations

import logging
from collections import Counter

import msgspec

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web import feedback
from shelf.web.insights.base import LIST_LIMIT, Filters, Item, Period, change
from shelf.web.visits import THEMES

log = logging.getLogger(__name__)

# What can be counted: its name, and the word for some of it.
SHOWN = {
    "saved": ("Favorites saved", "saved"),
    "removed": ("Favorites removed", "removed"),
    "reviews": ("Library reviews", "reviews"),
    "suggestions": ("Suggestions", "suggestions"),
    "requests": ("Refresh requests", "requests"),
    "site": ("Reviews of Shelf", "reviews"),
}
FIELDS = {"show": "", "answers": ""}
SIZES = (("1", 1, 1), ("2–4", 2, 4), ("5–9", 5, 9), ("10–24", 10, 24), ("25 or more", 25, 10**9))
REPORTS = {"health": "Health report", "feedback": "Site feedback", "": "New repository"}
DECISIONS = {"pending": "Waiting", "auto": "Approved by the rules", "approved": "Approved", "denied": "Denied", "rejected": "Turned down"}


class Report(msgspec.Struct):
    counts: dict[str, int]
    changes: dict[str, int | None]
    chart: list[tuple[str, int]]
    before: list[int]
    people: int
    favorites: int
    favorite_libraries: int
    savers: int
    rating: float | None
    site_rating: float | None
    lists: dict[str, list[Item]]


def _bars(period: Period, stamps: list[str]) -> list[tuple[str, int]]:
    return period.series(Counter(at[11:13] if period.unit == "hour" else at[:10] for at in stamps))


def _ranked(counter: Counter[str] | list[tuple[str, int]], limit: int = LIST_LIMIT) -> list[Item]:
    rows = counter.most_common(limit) if isinstance(counter, Counter) else counter
    return [Item(name=name, count=count) for name, count in rows if count]


async def report(filters: Filters, field_names: dict[str, str]) -> Report:
    period, before = filters.period, filters.period.before
    start, end = before.stamps[0], period.stamps[1]
    catalog = await snapshot()

    def libraries(rows: Counter[int]) -> list[Item]:
        return [
            Item(name=found.repository if (found := catalog.libraries.get(key)) else f"#{key}", count=count,
                 key=str(key) if found else "")
            for key, count in rows.most_common(LIST_LIMIT)
        ]

    async with database.suggestions_connection() as conn:
        saved_now = await conn.fetchall("SELECT discord_id, repository_id FROM favorites")
        events = await conn.fetchall(
            "SELECT at, discord_id, repository_id, action FROM favorite_events WHERE at >= ? AND at < ?", (start, end))
        suggestions = await conn.fetchall(
            "SELECT created, field, status FROM suggestions WHERE created >= ? AND created < ?", (start, end))
        site = await conn.fetchall(
            "SELECT created_at, rating FROM site_reviews WHERE created_at >= ? AND created_at < ?", (start, end))
    async with database.catalog_connection() as conn:
        requests = await conn.fetchall(
            "SELECT created, repository, status FROM refresh_requests WHERE created >= ? AND created < ?", (start, end))
        themes = await conn.fetchall(
            "SELECT theme, sum(total) FROM theme_applications WHERE day BETWEEN ? AND ? GROUP BY 1 ORDER BY 2 DESC, 1",
            period.bounds)
    try:
        async with feedback.reviews_connection() as conn:
            reviews = await conn.fetchall(
                "SELECT posted, library, rating FROM posts WHERE kind = 'review' AND author_id NOT GLOB 'sample-*'"
                " AND posted >= ? AND posted < ?", (start, end))
    except Exception:
        log.warning("Reviews can't be read, so the community page leaves them out", exc_info=True)
        reviews = []

    found = {
        "saved": [row[0] for row in events if row[3] == "save"],
        "removed": [row[0] for row in events if row[3] == "remove"],
        "reviews": [row[0] for row in reviews],
        "suggestions": [row[0] for row in suggestions],
        "requests": [row[0] for row in requests],
        "site": [row[0] for row in site],
    }
    first = period.stamps[0]
    counts = {key: sum(at >= first for at in stamps) for key, stamps in found.items()}
    events, suggestions, site, requests, reviews = (
        [row for row in rows if row[0] >= first] for rows in (events, suggestions, site, requests, reviews)
    )
    shown = found[filters["show"]]
    previous = [count for _, count in _bars(before, [at for at in shown if at < first])]
    saves = [row for row in events if row[3] == "save"]
    per_person = Counter(row[0] for row in saved_now).values()
    ratings, site_ratings = [row[2] for row in reviews if row[2]], [row[1] for row in site]
    return Report(
        counts=counts,
        changes={key: change(counts[key], len(stamps) - counts[key]) for key, stamps in found.items()},
        chart=_bars(period, [at for at in shown if at >= first]),
        before=previous if any(previous) else [],
        people=len(per_person),
        favorites=len(saved_now),
        favorite_libraries=len({row[1] for row in saved_now}),
        savers=len({row[1] for row in saves}),
        rating=round(sum(ratings) / len(ratings), 1) if ratings else None,
        site_rating=round(sum(site_ratings) / len(site_ratings), 1) if site_ratings else None,
        lists={
            "favorites": libraries(Counter(row[1] for row in saved_now)),
            "saved": libraries(Counter(row[2] for row in saves)),
            "removed": libraries(Counter(row[2] for row in events if row[3] == "remove")),
            "sizes": _ranked([(label, sum(low <= count <= high for count in per_person)) for label, low, high in SIZES]),
            "reviewed": libraries(Counter(row[1] for row in reviews)),
            "ratings": _ranked([(f"{'★' * stars}", sum(max(1, round(rating)) == stars for rating in ratings)) for stars in range(5, 0, -1)]),
            "fields": _ranked(Counter(REPORTS.get(row[1]) or field_names.get(row[1], "New repository") for row in suggestions)),
            "decisions": _ranked(Counter(DECISIONS.get(row[2], row[2]) for row in suggestions)),
            "requested": _ranked(Counter(row[1] for row in requests)),
            "answers": _ranked(Counter(DECISIONS.get(row[2], row[2]) for row in requests)),
            "designs": _ranked([(THEMES.get(theme, theme), total) for theme, total in themes]),
        },
    )
