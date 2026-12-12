"""Where Shelf's own files live inside the checkout."""

from __future__ import annotations

from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
TEMPLATES = PROJECT / "templates"
STATIC = PROJECT / "static"
# The published SQLite snapshot (tracked in Git); the live database lives elsewhere.
SNAPSHOT = PROJECT / "data" / "catalog.sqlite3"
