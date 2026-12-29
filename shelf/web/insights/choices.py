"""Which settings people use, from what their browsers send once a day."""

from __future__ import annotations

import re
from collections import defaultdict

import msgspec

from shelf.db.database import database
from shelf.web import preferences
from shelf.web.insights.base import Filters, Item
from shelf.web.usage import AI, EVERYONE
from shelf.web.visits import THEMES

NAMES = {
    "discord-libraries-mode": "Color mode", "discord-libraries-accent": "Accent color", "catalog-style": "Design", "catalog-material": "Material palette", "catalog-discord-theme": "Discord theme", "catalog-server-recent": "Recent libraries in the server list", "catalog-server-members": "Member list",
    "catalog-custom": "Own Material color", "catalog-flat": "Flat look", "catalog-glass": "Glass tint", "catalog-font": "Font", "catalog-font-size": "Text size", "catalog-start-tab": "Opening tab",
    "catalog-remember-tabs": "Return to where you were", "catalog-remember-scroll": "Remember scroll position", "catalog-one-search": "One box to search and describe",
    "catalog-search-bar": "Search bar outside Home", "catalog-section-navbar-bottom": "Section tabs at the bottom", "catalog-home-books": "Books on Home",
    "catalog-news-teaser": "Recent releases on Home", AI: "Let AI read descriptions", "catalog-hints": "Point out features", "catalog-motion": "All animations", "catalog-result-view": "Layout of lists",
    "catalog-grid-columns": "Columns", "catalog-glass-holographic": "Holographic", "catalog-navbar-position": "Place of the navigation bar", "catalog-touch-zoom": "Touch zoom",
}
SECTIONS = (
    ("Search", re.compile(r"search|-ai$")),
    ("Look", re.compile(r"mode|accent|style|flat|material|custom|glass|font|corners|borders|shadow")), ("Animations", re.compile(r"motion")),
    ("Navigation", re.compile(r"navbar|tab|bar$|scroll")), ("Cards and lists", re.compile(r"card|result|grid|banner")), ("Health", re.compile(r"health")),
    ("Everything else", re.compile("")),
)


class Report(msgspec.Struct):
    browsers: int
    """Counted once a day each."""
    changed: int
    sections: list[tuple[str, list[Item]]]


def name_of(key: str) -> str:
    if key in NAMES:
        return NAMES[key]
    if key.startswith("catalog-navbar-placement-"):
        return "Tab moved: " + key.removeprefix("catalog-navbar-placement-").replace("-", " ")
    if key.startswith("catalog-navbar-order-"):
        return "Own order: " + key.removeprefix("catalog-navbar-order-").replace("-", " ")
    return key.removeprefix("catalog-").removeprefix("discord-libraries-").replace("-", " ").capitalize()


def value_of(key: str, value: str) -> str:
    return THEMES.get(value, value) if key == "catalog-style" else value.replace("-", " ").capitalize()


async def report(filters: Filters) -> Report:
    async with database.catalog_connection() as conn:
        rows = await conn.fetchall(
            "SELECT key, value, sum(total) FROM settings_daily WHERE day BETWEEN ? AND ? GROUP BY 1, 2 ORDER BY 3 DESC, 1, 2", filters.period.bounds)
    browsers = next((total for key, _, total in rows if key == EVERYONE), 0)
    sections: dict[str, list[Item]] = defaultdict(list)
    keys = set()
    for key, value, total in rows:
        if key == EVERYONE or not (key in preferences.CHOICES or key in preferences.PATTERNS or key in preferences.ORDERS or key == AI):
            continue
        keys.add(key)
        section = next(name for name, pattern in SECTIONS if pattern.search(key))
        share = min(100, round(100 * total / browsers)) if browsers else 0
        sections[section].append(Item(name=f"{name_of(key)}: {value_of(key, value)}", count=total, shown=f"{total:,} · {share}%"))
    return Report(browsers, len(keys), [(name, sections[name]) for name, _ in SECTIONS if sections[name]])
