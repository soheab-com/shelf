"""What each row on Compare means, and how the chosen repositories differ on it."""

from __future__ import annotations

import re
from collections import Counter
from typing import Any

import msgspec

from shelf.models.tracking import GlobalFeature

MEANINGS = {
    "kind": "A library works by itself. An add-on needs another library. A fork is someone’s own copy of a repository.",
    "language": "The main language of the code, according to GitHub.",
    "license": "What you may do with the code. Without a license you need the author’s permission to use it.",
    "parents": "The library this add-on or fork is made for.",
    "stars": "People who starred it on GitHub. Older repositories have had more time to collect them.",
    "fork_count": "Copies other people made on GitHub, often to change something or to contribute.",
    "status": "How active the project is, judged by its commits and releases.",
    "score": "A score from 0 to 100, based on recent activity, releases, issues and more.",
    "pushed": "When code was last pushed to the repository.",
    "release": "The newest version Shelf found, and when it came out.",
    "release_count": "Versions released in the past 12 months. A finished library may not need many.",
    "contributor_count": "People with a commit in the past 12 months. If there is only one, the library depends on that person.",
    "open_items": "Issues and pull requests that are still open, counted together. Popular repositories usually have more.",
    "documentation": "The guide or reference the project links to.",
    "homepage": "The website the project links to.",
    "changelog": "The project’s own list of what changed in each version.",
}
LINKS = {"score": ("How the score works", "about-health"), "status": ("What each status means", "about-health")}
NUMBERS = {
    "stars": ("most", "fewest"), "fork_count": ("most", "fewest"), "score": ("highest", "lowest"),
    "release_count": ("most", "fewest"), "contributor_count": ("most", "fewest"), "open_items": ("most", "fewest"),
}
DATES = {"pushed": ("pushed", "had the latest push"), "release": ("released", "had the latest release")}


MARKUP = re.compile(r"\[([^]]*)\]\([^)]*\)|[*_`#>]+")


class Hint(msgspec.Struct):
    meaning: str
    standing: list[str]
    """How these repositories compare."""
    link: tuple[str, str] | None = None
    """(text, section of the About page)"""


def names_of(rows: list[dict[str, Any]]) -> list[str]:
    """Short names, unless two repositories share one."""
    shared = Counter(row["name"].casefold() for row in rows)
    return [row["repository"] if shared[row["name"].casefold()] > 1 else row["name"] for row in rows]


def standing(key: str, rows: list[dict[str, Any]]) -> list[str]:
    names = names_of(rows)
    if key == "status":
        said = [row["health"]["status_hint"] for row in rows]
        return [f"{name}: {hint[:1].lower()}{hint[1:]}" for name, hint in zip(names, said, strict=True)]
    if key in NUMBERS:
        source = [row["health"] if key in ("score", "release_count", "contributor_count") else row for row in rows]
        known = sorted(
            ((row[key], name) for row, name in zip(source, names, strict=True) if row.get(key) is not None),
            key=lambda pair: -pair[0])
        if len(known) < 2:
            return []
        (high, first), (low, last) = known[0], known[-1]
        if high == low:
            return ["No difference here."]
        most, fewest = NUMBERS[key]
        # Several can share a place, and then neither has it alone.
        ends = [f"{most.capitalize()}: {first} ({high:,})"] if known[1][0] != high else []
        if known[-2][0] != low:
            ends.append(f"{fewest.capitalize()}: {last} ({low:,})")
        return ends
    if key in DATES:
        field, phrase = DATES[key]
        known = sorted(((row[field][:10], name) for row, name in zip(rows, names, strict=True) if row.get(field)), reverse=True)
        return [f"{known[0][1]} {phrase}."] if len(known) > 1 and known[0][0] != known[1][0] else []
    return []


def hints(rows: list[dict[str, Any]]) -> dict[str, Hint]:
    return {key: Hint(meaning, standing(key, rows), LINKS.get(key)) for key, meaning in MEANINGS.items()}


def feature_hint(feature: GlobalFeature, limit: int = 240) -> str:
    """What a Discord feature is, in the first words of its description. Code samples and markup are left out."""
    text = (feature.description_markdown or feature.description or "").split("```", 1)[0]
    first = next((plain for part in re.split(r"\n\s*\n", text) if len(plain := " ".join(MARKUP.sub(r"\1", part).split())) > 20), "")
    return first if len(first) <= limit else first[:limit].rsplit(" ", 1)[0].rstrip(".,;:") + "…"
