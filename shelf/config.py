"""Shelf's settings from the environment.

Every variable is `SHELF_<NAME>`. The older catalog-era names are still read when the new one is
missing, so an old environment file keeps working; see `LEGACY`. Values are read when asked for,
not at import, so tests and tools can change them.
"""

from __future__ import annotations

import os

# New name -> the variable this setting used to be called.
LEGACY = {
    "DATABASE": "CATALOG_DATABASE",
    "PATH": "CATALOG_PATH",
    "ORIGIN": "CATALOG_ORIGIN",
    "DEV_MODE": "CATALOG_DEV_MODE",
    "REVIEWS": "CATALOG_REVIEWS_PRODUCTION",
    "FEEDBACK_PREVIEW": "CATALOG_FEEDBACK_PREVIEW",
    "FEEDBACK_ORIGIN": "CATALOG_FEEDBACK_ORIGIN",
    "PREVIEW_TOOLS": "CATALOG_PREVIEW_TOOLS",
    "GITHUB_TOKEN": "GITHUB_TOKEN",
    "DISCORD_BOT_TOKEN": "DISCORD_BOT_TOKEN",
}
_TRUE = frozenset({"1", "true", "yes", "on"})


def get(name: str, default: str = "") -> str:
    value = os.environ.get(f"SHELF_{name}")
    if value is None and name in LEGACY:
        value = os.environ.get(LEGACY[name])
    return default if value is None else value


def flag(name: str) -> bool:
    return get(name).strip().lower() in _TRUE


def url_prefix() -> str:
    """Where Shelf's routes start: "" when it owns the host (shelf.soheab.com)."""
    return get("PATH", "/discord/libraries").rstrip("/")


def github_token() -> str:
    """The scheduler's read-only GitHub API token. Git publishing never uses it."""
    return get("GITHUB_TOKEN")


# Every name under which the API token may sit in an environment; stripped from Git's.
TOKEN_VARIABLES = ("SHELF_GITHUB_TOKEN", "GITHUB_TOKEN", "GH_TOKEN")
