"""Library page addresses: /library/<owner>/<repo> is the main one, /library/<id> an alias that redirects."""

from __future__ import annotations

import sqlite3
from contextlib import closing

from shelf.db.database import CATALOG

# Library id -> "owner/repo". Refreshed whenever the catalog rows are rebuilt; a miss reads the
# database, so addresses are right even before the first catalog load after a restart.
_repositories: dict[int, str] = {}


def remember(names: dict[int, str]) -> None:
    _repositories.clear()
    _repositories.update(names)


def _stored_name(library_id: int) -> str:
    try:
        with closing(sqlite3.connect(f"file:{CATALOG}?mode=ro", uri=True)) as db:
            row = db.execute(
                "SELECT full_name FROM repositories WHERE id = ?", (library_id,)
            ).fetchone()
    except sqlite3.Error:
        return ""
    return row[0] if row else ""


def repository_slug(library_id: int) -> tuple[str, str] | None:
    """The owner and repository name in a library's address, or None for an unknown library."""
    name = _repositories.get(library_id)
    if name is None:
        name = _stored_name(library_id)
        if name:
            _repositories[library_id] = name
    owner, _, repo = (name or "").partition("/")
    return (owner, repo) if owner and repo else None


def library_path(page: str, library_id: int, tab: str = "") -> str:
    """A library page path under the catalog's base path `page`, for code without the Litestar app."""
    slug = repository_slug(library_id)
    base = f"{page}/library/" + ("/".join(slug) if slug else str(library_id))
    return f"{base}/{tab}" if tab and tab != "overview" else base
