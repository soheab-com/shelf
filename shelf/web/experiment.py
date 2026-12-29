"""The Discord server design as an experiment: who tries it, what they say about it, and what the owner hears.

It shares the tables of the preview trial (`preview_events`, `preview_feedback`); its names there start with `PREFIX`.
"""

from __future__ import annotations

import re

import msgspec

from shelf.web.preferences import CHOICES
from shelf.web.preview import MESSAGE_LIMIT
from shelf.web.visits import THEMES

STYLE = "server"
PREFIX = "server-"
ANYTIME, MISMATCH = "anytime", "mismatch"
# These take pictures, and then need no words.
WITH_PICTURES = (ANYTIME, MISMATCH)
# Every question: its text and its answers. One without answers is answered in words.
MOMENTS: dict[str, tuple[str, dict[str, str]]] = {
    "look": ("How do you like Shelf as a Discord server?", {"love": "Love it", "okay": "It’s okay", "no": "Not my thing"}),
    "finding": ("Can you find what you’re looking for?", {"yes": "Yes", "mostly": "Mostly", "no": "No"}),
    "members": ("Are the member list and profiles useful?", {"yes": "Yes", "little": "A little", "no": "No"}),
    "phone": ("How is getting around on your phone?", {"easy": "Easy", "okay": "Okay", "hard": "Hard"}),
    "keep": ("Would you keep using this design?", {"yes": "Yes", "sometimes": "Now and then", "no": "No"}),
    "better": ("What would make this design better?", {}),
    "leaving": ("What made you switch?", {
        "looks": "The looks", "lost": "Couldn’t find things", "slow": "Too slow", "broken": "Something broke", "curious": "Just looking",
    }),
    ANYTIME: ("What do you think of the Discord server design?", {}),
    MISMATCH: ("What doesn’t match Discord?", {}),
}
EVENTS = ("shown", "joined", "returned", "declined", "left")
SOURCES = {"invitation": "the invitation", "settings": "Settings", "link": "a shared link", "account": "their synced settings"}
FEATURES = {
    "members": "member list", "profiles": "profiles", "themes": "Discord themes", "search": "chat bar", "menu": "library menu", "phone": "phone",
}
DISCORD_THEMES = frozenset(CHOICES["catalog-discord-theme"].split())


class Use(msgspec.Struct, forbid_unknown_fields=False):
    """What a browser says about how it used the design. It says nothing when view counting is off."""

    source: str = ""
    days: str = ""
    pages: str = ""
    theme: str = ""
    style: str = ""
    used: str = ""


def _number(sent: str, limit: int) -> int | None:
    return min(int(sent), limit) if re.fullmatch(r"[0-9]{1,6}", sent) else None


def describe(use: Use) -> dict[str, object]:
    """Lines for the log. Only what is known here is passed on, so nothing a browser makes up ends up in it."""
    return {
        "came_from": SOURCES.get(use.source),
        "day": _number(use.days, 3650) or None,
        "pages": _number(use.pages, 100_000) or None,
        "discord_theme": use.theme.replace("-", " ").title() if use.theme in DISCORD_THEMES and use.theme != "default" else None,
        "now_uses": THEMES.get(use.style) if use.style != STYLE else None,
        "used": ", ".join(FEATURES[name] for name in dict.fromkeys(use.used.split(",")) if name in FEATURES) or None,
    }


def accepts(moment: str, answer: str, message: str, pictures: int = 0) -> bool:
    """Whether this is feedback the page could have sent."""
    if moment not in MOMENTS or len(message) > MESSAGE_LIMIT or "\x00" in message:
        return False
    if pictures and moment not in WITH_PICTURES:
        return False
    answers = MOMENTS[moment][1]
    return answer in answers if answers else not answer and bool(message or pictures)
