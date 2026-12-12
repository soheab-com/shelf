"""GitHub rate limits and call counts, kept so runs can budget calls and the admin can see them.

Every response's limit headers update `rate_limits` (one row per bucket: core, graphql, search).
Calls are counted per UTC hour, bucket and caller (libraries, addons, forks, stars, discovery,
requests, manual) in `api_calls`, kept for 90 days.
"""

from __future__ import annotations

import math
import time
from collections import Counter
from datetime import UTC, datetime, timedelta

import msgspec

from shelf.db.database import Database

BUCKETS = ("core", "graphql", "search")
KEEP_DAYS = 90


class Limit(msgspec.Struct):
    limit: int
    remaining: int
    reset_at: int
    updated: str


def hour(now: datetime | None = None) -> str:
    return (now or datetime.now(UTC)).strftime("%Y-%m-%dT%H")


async def flush(
    db: Database, calls: Counter[tuple[str, str]], limits: dict[str, Limit]
) -> None:
    """Write buffered call counts and the latest limits. Clears `calls` once written."""
    if not calls and not limits:
        return
    current = hour()
    async with db.catalog_transaction(immediate=True) as conn:
        await conn.executemany(
            """
            INSERT INTO api_calls VALUES (?, ?, ?, ?)
            ON CONFLICT(hour, bucket, caller) DO UPDATE SET calls = calls + excluded.calls
            """,
            [(current, bucket, caller, count) for (bucket, caller), count in calls.items()],
        )
        await conn.executemany(
            "INSERT OR REPLACE INTO rate_limits VALUES (?, ?, ?, ?, ?)",
            [
                (bucket, value.limit, value.remaining, value.reset_at, value.updated)
                for bucket, value in limits.items()
            ],
        )
        cutoff = hour(datetime.now(UTC) - timedelta(days=KEEP_DAYS))
        await conn.execute("DELETE FROM api_calls WHERE hour < ?", (cutoff,))
    calls.clear()


async def snapshot(db: Database) -> dict[str, Limit]:
    async with db.catalog_transaction() as conn:
        rows = await conn.fetchall(
            "SELECT bucket, limit_total, remaining, reset_at, updated FROM rate_limits"
        )
    return {row[0]: Limit(row[1], row[2], row[3], row[4]) for row in rows}


def reserve(limit: Limit, reserve_share: float = 0.1) -> int:
    return math.ceil(limit.limit * reserve_share)


def below_reserve(limit: Limit, reserve_share: float = 0.1, now: float | None = None) -> bool:
    if limit.reset_at <= (time.time() if now is None else now):
        return False
    return limit.remaining < reserve(limit, reserve_share)


def run_budget(
    limit: Limit, now: float, period_s: float = 900, reserve_share: float = 0.1
) -> int:
    """Calls one run may spend: what's above the reserve, spread evenly until the reset."""
    kept = reserve(limit, reserve_share)
    if limit.reset_at <= now:
        return max(0, limit.limit - kept)
    spare = max(0, limit.remaining - kept)
    return int(spare * period_s / max(period_s, limit.reset_at - now))
