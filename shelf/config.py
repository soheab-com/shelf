"""Shelf's settings from the environment, all named `SHELF_<NAME>`.

Values are read when asked for, not at import, so tests and tools can change them.
"""

from __future__ import annotations

import os

_TRUE = frozenset({"1", "true", "yes", "on"})


def get(name: str, default: str = "") -> str:
    return os.environ.get(f"SHELF_{name}", default)


def flag(name: str) -> bool:
    return get(name).strip().lower() in _TRUE


def background() -> bool:
    """Whether this process refreshes the catalog, counts visits and posts summaries. Of the processes that
    share a database only one may: SHELF_BACKGROUND=0 turns it off in the others."""
    return get("BACKGROUND", "1").strip().lower() not in {"0", "false", "no", "off"}


def url_prefix() -> str:
    """Where Shelf's routes start: "" when it owns the host (shelf.soheab.com)."""
    return get("PATH").rstrip("/")


def github_token() -> str:
    """The scheduler's read-only GitHub API token."""
    return get("GITHUB_TOKEN")


# Every name under which an API token may sit in an environment; stripped from Git's.
TOKEN_VARIABLES = ("SHELF_GITHUB_TOKEN", "GITHUB_TOKEN", "GH_TOKEN", "SHELF_TYPESAFE_API_KEY")
