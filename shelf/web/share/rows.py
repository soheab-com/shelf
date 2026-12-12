"""The fields Shelf's link previews, Discord embeds and share images show for one library."""

from __future__ import annotations

import re
from datetime import UTC, datetime, timedelta
from typing import Any
from urllib.parse import quote, urlencode, urlsplit

from shelf.catalog.store import versioned_snapshot
from shelf.models import Library
from shelf import config

REPOSITORY = re.compile(r"[\w.-]+/[\w.-]+", re.ASCII)
LOGIN = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9-]{0,38}")
PACKAGE_NAME = re.compile(r"(?:@[a-zA-Z0-9_.-]+/)?[a-zA-Z0-9][a-zA-Z0-9_.-]*")
INSTALL = {
    "package.json": "npm install",
    "pyproject.toml": "python -m pip install",
    "setup.py": "python -m pip install",
    "setup.cfg": "python -m pip install",
    "Cargo.toml": "cargo add",
}


def public_url(value: str | None) -> str:
    if not value or not value.startswith("https://") or any(c.isspace() or c in "<>()" for c in value):
        return ""
    try:
        url = urlsplit(value)
    except ValueError:
        return ""
    return value if url.hostname and not url.username and not url.password else ""


def line(value: str, limit: int) -> str:
    return " ".join(value.replace("—", " · ").split())[:limit]


def day(value: str | None) -> str:
    try:
        stamp = datetime.fromisoformat(value or "")
    except ValueError:
        return ""
    return f"{stamp:%b} {stamp.day}, {stamp.year}"


def install(library: Library) -> str:
    own = library.repository.rsplit("/", 1)[-1].casefold()
    for package in sorted(library.packages, key=lambda item: (item.name or "").casefold() != own):
        command = INSTALL.get(package.file.rsplit("/", 1)[-1])
        if command and package.name and PACKAGE_NAME.fullmatch(package.name):
            return f"{command} {package.name}"
    return ""


def people(library: Library, maintainers: list[str]) -> dict[str, Any]:
    window = library.people_commit_window
    branch = (window.branch if window else "") or library.default_branch or ""
    checked = (window.until if window else "") or (library.pulse.checked if library.pulse else "")
    bounds: dict[str, str] = {}
    try:
        until = datetime.fromisoformat(checked or library.checked).astimezone(UTC)
        since = datetime.fromisoformat(window.since).astimezone(UTC) if window else until - timedelta(days=365)
        bounds = {"since": f"{since:%Y-%m-%dT%H:%M:%SZ}", "until": f"{until:%Y-%m-%dT%H:%M:%SZ}"}
    except ValueError:
        pass
    counts = {
        person.login.casefold(): (person.login, person.commits)
        for person in library.people
        if person.login and person.commits > 0 and LOGIN.fullmatch(person.login)
    }
    leads = {
        login.casefold(): counts.get(login.casefold(), (login, 0))
        for login in maintainers
        if LOGIN.fullmatch(login)
    }

    def links(login: str, commits: int) -> dict[str, Any]:
        query = urlencode({"author": login, **bounds})
        return {
            "login": login,
            "profile": f"https://github.com/{login}",
            "commits": commits,
            "history": f"https://github.com/{library.repository}/commits/{quote(branch or 'HEAD')}/?{query}",
        }

    active = sorted(
        (entry for key, entry in counts.items() if key not in leads),
        key=lambda entry: (-entry[1], entry[0].casefold()),
    )
    return {
        "branch": branch,
        "bounds": bounds,
        "estimated": not checked,
        "sampled": window is None,
        "maintainers": [links(*entry) for entry in list(leads.values())[:6]],
        "contributors": [links(*entry) for entry in active[:6]],
    }


def share_row(library: Library, edits: dict[str, str], href: str) -> dict[str, Any]:
    """`href` is the library's path on Shelf, like /library/owner/repo."""
    name = edits.get("name", library.name)
    description = edits.get("description", library.description)
    maintainers = (
        [login.strip() for login in edits["maintainers"].split(",")] if "maintainers" in edits else library.maintainers
    )
    commit = library.latest_commit
    snapshot = library.health_snapshot
    return {
        "id": library.id,
        "repo": library.repository,
        "name": line(name, 120) or library.repository.split("/")[-1],
        "lang": line(library.language, 40),
        "stars": library.stars,
        "href": href,
        "license": line(library.license, 50),
        "release": line(library.release, 60),
        "description": line(description, 230),
        "archived": library.archived,
        "avatar": public_url(library.avatar),
        "banner": public_url(library.banner),
        "health": {
            "score": max(0, min(100, round(snapshot.score))),
            "status": line(snapshot.status, 40),
            "verdict": line(snapshot.verdict, 40),
            "signals": {key: max(0, min(100, round(value))) for key, value in snapshot.signals.items()},
        } if snapshot else None,
        "people": people(library, maintainers),
        "accent": 0xA855F7 if library.repository == "discordjs/discord.js" else None,
        "forks": library.fork_count,
        "issues": library.open_items,
        "install": install(library),
        "docs": public_url(edits.get("documentation", library.documentation)),
        "homepage": public_url(library.homepage),
        "changelog": public_url(edits.get("changelog", library.changelog)),
        "release_url": public_url(library.release_url),
        "released": day(library.released),
        "push": day(library.pushed),
        "commit": line(commit.message.split("\n", 1)[0], 105) if commit else "",
        "commit_url": public_url(commit.url) if commit else "",
        "features": [line(value, 45) for value in library.features[:4]],
    }


_all: tuple[str, list[dict[str, Any]]] = ("", [])


async def all_rows() -> list[dict[str, Any]]:
    """Share rows for every listed library, most-starred first, built once per catalog revision."""
    global _all
    revision, catalog = await versioned_snapshot()
    if _all[0] != revision:
        prefix = config.url_prefix()
        excluded = set(catalog.excluded)
        rows = [
            share_row(library, catalog.edits.get(key, {}), f"{prefix}/library/{library.repository}")
            for key, library in catalog.libraries.items()
            if key not in excluded and REPOSITORY.fullmatch(library.repository)
        ]
        rows.sort(key=lambda row: (-row["stars"], row["repo"].casefold()))
        _all = (revision, rows)
    return _all[1]


async def one(library_id: int) -> dict[str, Any] | None:
    return next((row for row in await all_rows() if row["id"] == library_id), None)
