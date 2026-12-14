"""Visitors asking for a repo to be refreshed.

A request is approved automatically when every rule holds; otherwise it waits for the owner with
the first rule that failed as its reason. Approving moves the repo to the front of the refresh
queue; the runner picks it up when it next processes due repositories.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any, Literal

import msgspec

from shelf.refresh import ratelimits, refresher
from shelf.db.database import database
from shelf.models import Catalog

Status = Literal["pending", "approved", "auto", "denied"]


class RefreshRequest(msgspec.Struct):
    id: int
    library: int
    repository: str
    discord_id: str
    username: str
    name: str
    avatar: str
    context: str
    created: str
    status: Status
    reason: str
    decided: str | None


class RequestError(Exception):
    """The request can't be taken at all. `code` picks the fixed message shown on the page."""

    def __init__(self, code: str) -> None:
        super().__init__(code)
        self.code = code


MESSAGES = {
    "sign-in": "Sign in with Discord to request a refresh.",
    "unknown": "That repository isn't on Shelf.",
    "archived": "Archived repositories aren't refreshed on request.",
}


def day_start(now: datetime) -> str:
    return datetime.combine(now.date(), datetime.min.time(), UTC).isoformat()


async def counts_today(discord_id: str, now: datetime) -> tuple[int, int]:
    """(this person's requests today, approved requests site-wide today), UTC days."""
    start = day_start(now)
    async with database.catalog_transaction() as conn:
        mine = await conn.fetchone(
            "SELECT count(*) FROM refresh_requests WHERE discord_id = ? AND created >= ?",
            (discord_id, start),
        )
        approved = await conn.fetchone(
            "SELECT count(*) FROM refresh_requests WHERE status IN ('auto', 'approved') AND created >= ?",
            (start,),
        )
    return mine[0], approved[0]


async def failing_rule(
    catalog: Catalog, library: int, discord_id: str, now: datetime
) -> str:
    """The first auto-approval rule that doesn't hold, or "" when all do."""
    if not catalog.auto_approve:
        return "Automatic approval is off"
    state = await refresher.get(library)
    if state and state.last_refreshed:
        age = now - datetime.fromisoformat(state.last_refreshed)
        if age < timedelta(hours=catalog.request_floor_hours):
            hours = max(1, round(age.total_seconds() / 3600))
            return f"Refreshed {hours} h ago, under the {catalog.request_floor_hours:g} h floor"
    mine, approved = await counts_today(discord_id, now)
    if mine >= catalog.requests_per_person:
        return f"Requester's request number {mine + 1} today (limit {catalog.requests_per_person})"
    if approved >= catalog.requests_per_day:
        return f"Site-wide daily limit of {catalog.requests_per_day} reached"
    limits = await ratelimits.snapshot(database)
    limit = limits.get("graphql")
    if limit is not None and ratelimits.below_reserve(limit, catalog.reserve_share):
        return "GitHub's rate limit was below the reserve"
    return ""


async def submit(
    catalog: Catalog,
    library: int,
    identity: tuple[str, str, str, str] | None,
    context: dict[str, Any],
    now: datetime | None = None,
) -> str:
    """Store a request and return its status ("auto" or "pending")."""
    now = now or datetime.now(UTC)
    if identity is None or not identity[0]:
        raise RequestError("sign-in")
    lib = catalog.libraries.get(library)
    if lib is None:
        raise RequestError("unknown")
    if lib.archived:
        raise RequestError("archived")
    reason = await failing_rule(catalog, library, identity[0], now)
    status = "pending" if reason else "auto"
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT INTO refresh_requests (library, repository, discord_id, username, name, avatar,"
            " context, created, status, reason, decided) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (
                library,
                lib.repository,
                *identity,
                msgspec.json.encode(context).decode(),
                now.isoformat(),
                status,
                reason or "All rules held",
                None if reason else now.isoformat(),
            ),
        )
    if status == "auto":
        await refresher.queue_now(library, now)
    return status


async def decide(request_id: int, approve: bool, now: datetime | None = None) -> None:
    now = now or datetime.now(UTC)
    async with database.catalog_transaction(immediate=True) as conn:
        row = await conn.fetchone(
            "SELECT library FROM refresh_requests WHERE id = ? AND status = 'pending'",
            (request_id,),
        )
        if row is None:
            return
        await conn.execute(
            "UPDATE refresh_requests SET status = ?, decided = ? WHERE id = ?",
            ("approved" if approve else "denied", now.isoformat(), request_id),
        )
    if approve:
        await refresher.queue_now(row[0], now)


async def listing(limit: int = 50) -> tuple[list[RefreshRequest], list[RefreshRequest]]:
    """(pending requests, the latest decided ones)."""
    async with database.catalog_transaction() as conn:
        pending = await conn.fetchall(
            "SELECT * FROM refresh_requests WHERE status = 'pending' ORDER BY id DESC"
        )
        decided = await conn.fetchall(
            "SELECT * FROM refresh_requests WHERE status != 'pending' ORDER BY id DESC LIMIT ?",
            (limit,),
        )
    return (
        msgspec.convert([dict(row) for row in pending], list[RefreshRequest]),
        msgspec.convert([dict(row) for row in decided], list[RefreshRequest]),
    )


async def pending_count() -> int:
    async with database.catalog_connection() as conn:
        row = await conn.fetchone("SELECT count(*) FROM refresh_requests WHERE status = 'pending'")
    return row[0]


async def for_library(library: int, days: int = 30) -> tuple[int, int]:
    """(requests, approved) for one repo over the last `days`."""
    since = (datetime.now(UTC) - timedelta(days=days)).isoformat()
    async with database.catalog_connection() as conn:
        row = await conn.fetchone(
            "SELECT count(*), sum(status IN ('auto', 'approved')) FROM refresh_requests"
            " WHERE library = ? AND created >= ?",
            (library, since),
        )
    return row[0], row[1] or 0
