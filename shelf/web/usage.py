"""What people describe in the search box, and which settings they use. For the owner, and never with who it was.

Visits come from Caddy's log (visits.py). These two can't: a description needs what was found with it, and settings
stay in the browser, which sends the ones that differ from the default once a day.
"""

from __future__ import annotations

import logging
from datetime import UTC, datetime

from litestar import Request

from shelf.db.database import database
from shelf.web import preferences
from shelf.web.scope import is_owner, is_preview_bot
from shelf.web.visits import BOT

log = logging.getLogger(__name__)

# A cookie instead of a preference, but worth knowing how many turn it off.
AI = "catalog-health-ai"
# The row that counts the browsers themselves.
EVERYONE = ""


def counts(request: Request) -> bool:
    """Not the owner, bots, or people who turned off view counting."""
    agent = request.headers.get("user-agent", "")
    return bool(
        agent and not BOT.search(agent) and not is_owner(request.scope) and not is_preview_bot(request.scope)
        and request.cookies.get("catalog-health-views") != "off"
    )


def _day() -> str:
    return datetime.now(UTC).date().isoformat()


async def record_description(text: str, found: int, understood: tuple[str, ...], *, again: bool) -> None:
    """`again` is the same search, sorted once more with what the AI made of it."""
    text = " ".join(text.split())[:300]
    try:
        async with database.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                """
                INSERT INTO descriptions_daily (day, text, searches, found, found_with_ai, understood) VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT DO UPDATE SET searches = searches + excluded.searches, found = coalesce(excluded.found, found),
                    found_with_ai = coalesce(excluded.found_with_ai, found_with_ai),
                    understood = CASE WHEN excluded.understood = '' THEN understood ELSE excluded.understood END
                """,
                (_day(), text, 0 if again else 1, None if understood else found, found if understood else None, ", ".join(understood)),
            )
    except Exception:
        # Never the description itself.
        log.exception("Could not count a described search")


def used(choices: dict[str, str]) -> list[tuple[str, str]]:
    """What can be counted: known settings. An own order or color only counts as changed."""
    found = []
    for key, value in choices.items():
        if key == AI and value == "off":
            found.append((key, value))
        if not preferences.valid(key, value):
            continue
        found.append((key, value if key in preferences.CHOICES else "changed"))
    return found[:150]


async def record_settings(choices: dict[str, str]) -> None:
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.executemany(
            "INSERT INTO settings_daily VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET total = total + 1",
            [(_day(), key, value) for key, value in [(EVERYONE, ""), *used(choices)]],
        )
