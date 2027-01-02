"""The question whether people use Shelf: when it is asked, what was answered, and the numbers anyone can see.

The owner switches it on in Admin, and it ends by itself. Answers are stored without who gave them.
"""

from __future__ import annotations

import re
from collections import Counter
from datetime import UTC, date, datetime, timedelta

from shelf.db.database import database
from shelf.web.insights.base import Item

DAYS = 30
SETTING = "support_until"
# Goes up with every reset. A browser remembers the round it answered in.
ROUND = "support_round"
MESSAGE_LIMIT = 2000
# The first whole day after scrapers that keep cookies were told apart from people.
COUNTED_SINCE = date(2026, 12, 30)
DAYS_SHOWN = 14
# Every answer: its button, what Shelf says to it, and what it asks next.
ANSWERS = {
    "use": ("I use it", "Great to hear!", "What do you use it for?"),
    "looking": ("Just looking", "Welcome!", "What would bring you back?"),
    "no": ("Not for me", "Fair enough!", "What puts you off?"),
}
# Why it isn't for someone. They can pick several.
REASONS = {
    "dislike": "Don’t like it", "ai": "It’s AI", "vibe": "Vibe coded", "slop": "Slop", "ui": "Bad UI", "slow": "Slow", "confusing": "Confusing", "niche": "Too niche",
    "trust": "Don’t trust the data", "github": "GitHub is enough", "bots": "Don’t make bots", "missing": "Missing libraries", "much": "Does too much", "sites": "Other sites exist",
}
# Asked after "Other sites exist": sites that list Discord libraries too. How each differs from Shelf is in components/support.html.jinja2.
SITES = {
    "site-discord": "Discord’s own list", "site-advaith": "libs.advaith.io", "site-aitsys": "AITSYS’s tracker", "site-unofficial": "discordapi.com",
    "site-apacheli": "discord-api-libs", "site-awesome": "awesome-discord", "site-other": "Another one",
}
# Asked after "Does too much".
TOO_MUCH = {
    "much-designs": "Designs", "much-settings": "Settings", "much-numbers": "Scores", "much-motion": "Animations", "much-popups": "Pop-ups",
    "much-pages": "Pages", "much-cards": "Card info", "much-ai": "AI search", "much-all": "All of it",
}
# Asked after "It's AI", "Vibe coded" and "Slop".
MADE = {
    "made-texts": "Texts", "made-design": "Design", "made-pictures": "Logo and icons", "made-motion": "Animations", "made-code": "Code",
    "made-search": "AI search", "made-amount": "How much there is", "made-all": "All of it",
}
# Asked next: why that matters to them.
MATTERS = {
    "matter-trust": "Can’t trust it", "matter-quality": "Quality", "matter-effort": "Feels low effort", "matter-same": "Looks like the rest", "matter-people": "Takes work from people",
    "matter-planet": "Environment", "matter-principle": "On principle", "matter-little": "It doesn’t, really",
}
# Asked after "Bad UI", "Slow" and "Confusing".
WHERE = {
    "where-home": "Home", "where-lists": "Lists", "where-search": "Search and filters", "where-library": "Library pages", "where-compare": "Compare",
    "where-menu": "Menu", "where-settings": "Settings", "where-phone": "On my phone", "where-all": "Everywhere",
}
# The reasons that each of these goes with.
FOLLOW_UPS = ({"ai", "vibe", "slop"}, MADE | MATTERS), ({"ui", "slow", "confusing"}, WHERE), ({"much"}, TOO_MUCH), ({"sites"}, SITES)
LABELS = REASONS | MADE | MATTERS | WHERE | TOO_MUCH | SITES
# Asked of everyone else, and one of each at most.
AGAIN = {"again-yes": "Yes", "again-maybe": "Maybe", "again-no": "No"}
OFTEN = {"often-daily": "Most days", "often-weekly": "Every week", "often-monthly": "Every month", "often-sometimes": "Now and then", "often-first": "First time here"}
# How likely they are to recommend it.
SCORES = {f"score-{score}": str(score) for score in range(11)}
ONE_OF_EACH = (AGAIN, OFTEN, SCORES)
_KEY = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}")


def _today() -> date:
    return datetime.now(UTC).date()


async def until(today: date | None = None) -> date | None:
    """The day it ends, or None when it isn't asked."""
    async with database.catalog_connection() as conn:
        row = await conn.fetchone("SELECT value FROM site_settings WHERE key = ?", (SETTING,))
    end = date.fromisoformat(row[0]) if row and row[0] else None
    return end if end and (today or _today()) < end else None


async def switch(on: bool) -> None:
    end = (_today() + timedelta(days=DAYS)).isoformat() if on else ""
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("INSERT OR REPLACE INTO site_settings VALUES (?, ?)", (SETTING, end))
        # Pages that were written before show it or not.
        await database.mark_catalog_changed(conn)
    database.forget_revision()


async def current_round() -> int:
    async with database.catalog_connection() as conn:
        row = await conn.fetchone("SELECT value FROM site_settings WHERE key = ?", (ROUND,))
    return int(row[0]) if row else 1


async def reset() -> None:
    """Forgets every answer and asks everyone again."""
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM support_answers")
    following = await current_round() + 1
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("INSERT OR REPLACE INTO site_settings VALUES (?, ?)", (ROUND, str(following)))
        await database.mark_catalog_changed(conn)
    database.forget_revision()


def accepts(key: str, answer: str, reasons: list[str], message: str) -> bool:
    picked = set(reasons)
    allowed = LABELS if answer == "no" else AGAIN | OFTEN | SCORES
    if len(picked) < len(reasons) or picked - allowed.keys() or any(len(picked & options.keys()) > 1 for options in ONE_OF_EACH):
        return False
    if any(picked & options.keys() and not picked & parents for parents, options in FOLLOW_UPS):
        return False
    return bool(_KEY.fullmatch(key)) and answer in ANSWERS and len(message) <= MESSAGE_LIMIT and "\x00" not in message


async def save(key: str, answer: str, reasons: list[str], message: str, sent: bool = False) -> None:
    """`key` is made up by the page for this one answer, so that writing more adds to it."""
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT INTO support_answers (key, answer, reasons, message, sent) VALUES (?, ?, ?, ?, ?)"
            " ON CONFLICT (key) DO UPDATE SET answer = excluded.answer, reasons = excluded.reasons, message = excluded.message, sent = excluded.sent",
            (key, answer, ",".join(reasons), message, sent))


async def answers(sent: bool | None = None) -> dict[str, int]:
    """How often each was given: all of them, or only those that were sent or not."""
    async with database.suggestions_connection() as conn:
        found = dict(await conn.fetchall("SELECT answer, count(*) FROM support_answers WHERE ? IS NULL OR sent = ? GROUP BY 1", (sent, sent)))
    return {key: found.get(key, 0) for key in ANSWERS}


async def picked(names: dict[str, str], sent: bool = True) -> list[Item]:
    """How often each of `names` was picked, the most common first."""
    async with database.suggestions_connection() as conn:
        rows = await conn.fetchall("SELECT reasons FROM support_answers WHERE reasons != '' AND sent = ?", (sent,))
    counts = Counter(key for row in rows for key in row[0].split(","))
    return [Item(name=names[key], count=count) for key, count in counts.most_common() if key in names]


async def messages(limit: int = 100) -> list[tuple[str, str, str, str]]:
    """(when, question, answer, text), newest first."""
    async with database.suggestions_connection() as conn:
        rows = await conn.fetchall(
            "SELECT created_at, answer, message FROM support_answers WHERE message != '' ORDER BY id DESC LIMIT ?", (limit,))
    return [(at, "Do you use Shelf?", ANSWERS[answer][0], text) for at, answer, text in rows]


async def people(today: date | None = None) -> list[tuple[date, int]]:
    """Visitors on each whole day, oldest first. Days nobody came count too."""
    today = today or _today()
    async with database.catalog_connection() as conn:
        found = dict(await conn.fetchall(
            "SELECT day, sum(visitors) FROM visits_daily WHERE bot = 0 AND day >= ? AND day < ? GROUP BY 1",
            (COUNTED_SINCE.isoformat(), today.isoformat())))
    days = [COUNTED_SINCE + timedelta(days=i) for i in range((today - COUNTED_SINCE).days)]
    return [(day, int(found.get(day.isoformat(), 0))) for day in days]
