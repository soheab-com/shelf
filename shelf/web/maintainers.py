"""What verified repository maintainers may do with their own listing.

GitHub says who maintains a repository: at the end of a sign-in started from a listing, Shelf asks
once with that person's token (`oauth.exchange`), keeps the answer for a week and drops the token.
The owner decides on Admin → Tools which of the actions below are open to maintainers.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any

import msgspec
from litestar import Request

from shelf.catalog.detection import EDITABLE
from shelf.db.database import database
from shelf.web import feedback, oauth
from shelf.web.scope import is_owner

ACCESS_AGE = 7 * 86400
# Parents decide whether something is listed as a library or an add-on, so they stay with the owner.
EDIT_FIELDS = tuple(field for field in EDITABLE if field != "parents")


@dataclass(frozen=True)
class Access:
    """What the visitor may do with one listing. `role` is empty without verified access."""

    role: str = ""
    edit: bool = False
    reviews: bool = False
    hide: bool = False

    def __bool__(self) -> bool:
        return bool(self.role)


async def offered(request: Request) -> Access:
    """What a verified maintainer could do here, or nothing while GitHub sign-in isn't set up."""
    if not oauth.credentials("github"):
        return Access()
    switches = await feedback.switches(request)
    edit, hide = switches["maintainer_edits"], switches["maintainer_hiding"]
    reviews = switches["maintainer_reviews"] and await feedback.reviews_enabled(request)
    return Access("maintain" if edit or reviews or hide else "", edit, reviews, hide)


async def access(request: Request, library: int) -> Access:
    if is_owner(request.scope):
        return Access("owner", True, await feedback.reviews_enabled(request), True)
    allowed = await offered(request)
    identity = await oauth.current_identity(request) if allowed else None
    if identity is None or identity.provider != "github":
        return Access()
    async with database.suggestions_connection() as conn:
        row = await conn.fetchone(
            "SELECT role FROM maintainer_access WHERE subject = ? AND library = ? AND expires > ?",
            (identity.subject, library, int(time.time())),
        )
    return Access(row["role"], allowed.edit, allowed.reviews, allowed.hide) if row else Access()


async def remember(subject: str, library: int, role: str) -> None:
    """Store what GitHub answered. An empty role takes earlier access away."""
    now = int(time.time())
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute(
            "DELETE FROM maintainer_access WHERE expires <= ? OR (subject = ? AND library = ?)",
            (now, subject, library),
        )
        if role:
            await conn.execute(
                "INSERT INTO maintainer_access (subject, library, role, expires) VALUES (?, ?, ?, ?)",
                (subject, library, role, now + ACCESS_AGE),
            )


async def libraries_of(subject: str) -> list[int]:
    async with database.suggestions_connection() as conn:
        rows = await conn.fetchall(
            "SELECT library FROM maintainer_access WHERE subject = ? AND expires > ? ORDER BY expires DESC",
            (subject, int(time.time())),
        )
    return [row["library"] for row in rows]


async def hidden_by_maintainer(library: int) -> bool:
    """Whether a maintainer hid this listing. Only then may a maintainer show it again."""
    async with database.suggestions_connection() as conn:
        return await conn.fetchone("SELECT 1 FROM maintainer_hidden WHERE library = ?", (library,)) is not None


async def set_hidden_by_maintainer(library: int, hidden: bool) -> None:
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT OR IGNORE INTO maintainer_hidden (library) VALUES (?)" if hidden
            else "DELETE FROM maintainer_hidden WHERE library = ?", (library,),
        )


async def record(
    identity: oauth.Identity | None, library: int, repository: str, action: str, detail: dict[str, Any] | None = None,
) -> None:
    """Keep what was done for the owner (Admin → Requests)."""
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT INTO maintainer_actions (subject, username, library, repository, action, detail) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (identity.subject if identity else "", identity.username if identity else "", library, repository,
             action, msgspec.json.encode(detail or {}).decode()),
        )


async def recent_actions(limit: int = 50) -> list[dict[str, Any]]:
    async with database.suggestions_connection() as conn:
        rows = await conn.fetchall(
            "SELECT username, library, repository, action, detail, at FROM maintainer_actions "
            "ORDER BY id DESC LIMIT ?", (limit,),
        )
    return [{**dict(row), "detail": msgspec.json.decode(row["detail"])} for row in rows]
