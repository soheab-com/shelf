"""Moderation inbox stored separately from the published catalog snapshot."""

from __future__ import annotations

from shelf.catalog.store import now
from shelf.db.database import database
from shelf.models import Suggestion


async def submit(
    library: int, repository: str, field: str, value: str, note: str,
    sender: tuple[str, str, str, str, str] | None = None,
) -> None:
    await database.submit_suggestion(library, repository, field, value, note, now(), sender)


async def pending() -> list[Suggestion]:
    return [Suggestion(*row) for row in await database.list_pending_suggestions()]


async def get_pending(item: int) -> Suggestion | None:
    row = await database.get_pending_suggestion(item)
    return Suggestion(*row) if row else None


async def finish(item: int, status: str) -> None:
    await database.finish_suggestion(item, status)
