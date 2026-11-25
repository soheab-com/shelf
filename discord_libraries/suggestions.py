"""Moderation inbox stored separately from the published catalog snapshot."""

from __future__ import annotations

import sqlite3
from contextlib import closing, contextmanager
from dataclasses import dataclass
from collections.abc import Iterator

from .catalog import CATALOG, now

DATABASE = CATALOG.with_name("suggestions.sqlite3")


@dataclass(frozen=True)
class Suggestion:
    id: int
    library: int
    repository: str
    field: str
    value: str
    note: str
    created: str


@contextmanager
def connection() -> Iterator[sqlite3.Connection]:
    DATABASE.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(DATABASE)) as db, db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS suggestions (
                id INTEGER PRIMARY KEY, library INTEGER NOT NULL,
                repository TEXT NOT NULL, field TEXT NOT NULL,
                value TEXT NOT NULL, note TEXT NOT NULL, created TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending'
            )
        """)
        yield db


def submit(library: int, repository: str, field: str, value: str, note: str) -> None:
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        duplicate = db.execute(
            """SELECT 1 FROM suggestions WHERE status = 'pending' AND library = ?
               AND repository = ? COLLATE NOCASE AND field = ? AND value = ?""",
            (library, repository, field, value),
        ).fetchone()
        if duplicate:
            return
        count = db.execute("SELECT count(*) FROM suggestions WHERE status = 'pending'").fetchone()[0]
        if count >= 500:
            raise ValueError("The suggestion queue is full. Please try again later.")
        db.execute(
            "INSERT INTO suggestions (library, repository, field, value, note, created) VALUES (?, ?, ?, ?, ?, ?)",
            (library, repository, field, value, note, now()),
        )


FIELDS = "id, library, repository, field, value, note, created"


def pending() -> list[Suggestion]:
    with connection() as db:
        return [Suggestion(*row) for row in db.execute(
            f"SELECT {FIELDS} FROM suggestions WHERE status = 'pending' ORDER BY id DESC",
        )]


def get_pending(item: int) -> Suggestion | None:
    with connection() as db:
        row = db.execute(
            f"SELECT {FIELDS} FROM suggestions WHERE id = ? AND status = 'pending'", (item,),
        ).fetchone()
        return Suggestion(*row) if row else None


def finish(item: int, status: str) -> None:
    with connection() as db:
        db.execute("UPDATE suggestions SET status = ? WHERE id = ? AND status = 'pending'", (status, item))
