"""Favorites stats for the admin's Visitors page: totals now, plus saves and removals by period.

Saves and removals are logged in favorite_events from 2026-12-17 on; favorites saved before that
count in the totals but have no date.
"""

from __future__ import annotations

from collections import Counter
from datetime import UTC, datetime, timedelta

import msgspec

from shelf.catalog.store import snapshot
from shelf.db.database import database


class FavoriteReport(msgspec.Struct):
    people: int
    total: int
    repositories: int
    saved: int
    removed: int
    savers: int
    per_day: list[tuple[str, int]]
    most_saved: list[tuple[str, int]]
    trending: list[tuple[str, int]]
    most_removed: list[tuple[str, int]]
    sizes: list[tuple[str, int]]


SIZES = (("1", 1, 1), ("2–4", 2, 4), ("5–9", 5, 9), ("10–24", 10, 24), ("25+", 25, 10**9))


async def report(days: int) -> FavoriteReport:
    now = datetime.now(UTC)
    today = now.date()
    start = today - timedelta(days=days - 1)
    async with database.suggestions_connection() as conn:
        per_repo = await conn.fetchall(
            "SELECT repository_id, count(*) FROM favorites GROUP BY 1 ORDER BY 2 DESC"
        )
        per_person = await conn.fetchall("SELECT count(*) FROM favorites GROUP BY discord_id")
        events = await conn.fetchall(
            "SELECT at, discord_id, repository_id, action FROM favorite_events WHERE at >= ?",
            (start.isoformat(),),
        )
    catalog = await snapshot()

    def name(repo: int) -> str:
        library = catalog.libraries.get(repo)
        return library.name if library else f"#{repo}"

    saves = [e for e in events if e[3] == "save"]
    removes = [e for e in events if e[3] == "remove"]
    if days == 1:
        hours = Counter(int(e[0][11:13]) for e in saves)
        per_day = [(f"{h:02}:00", hours.get(h, 0)) for h in range(24)]
    else:
        by_day = Counter(e[0][:10] for e in saves)
        per_day = [
            ((start + timedelta(days=i)).isoformat(), by_day.get((start + timedelta(days=i)).isoformat(), 0))
            for i in range(days)
        ]
    counts = [row[0] for row in per_person]
    return FavoriteReport(
        people=len(counts),
        total=sum(counts),
        repositories=len(per_repo),
        saved=len(saves),
        removed=len(removes),
        savers=len({e[1] for e in saves}),
        per_day=per_day,
        most_saved=[(name(repo), count) for repo, count in per_repo[:10]],
        trending=[(name(repo), count) for repo, count in Counter(e[2] for e in saves).most_common(6)],
        most_removed=[(name(repo), count) for repo, count in Counter(e[2] for e in removes).most_common(6)],
        sizes=[(label, sum(low <= c <= high for c in counts)) for label, low, high in SIZES],
    )
