"""Back up the live SQLite database and publish it from the catalog checkout."""

from __future__ import annotations

import argparse
import os
import sqlite3
import subprocess
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from .catalog import CATALOG

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / "data" / "catalog.sqlite3"


def git(*arguments: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["git", "-C", str(ROOT), *arguments], check=check,
        env={**os.environ, "GIT_TERMINAL_PROMPT": "0"},
    )


def has_http_cache(database: sqlite3.Connection) -> bool:
    return database.execute(
        "SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = 'github_http_cache'"
    ).fetchone() is not None


def publish() -> None:
    if not CATALOG.is_file() or CATALOG == SNAPSHOT:
        raise SystemExit("Set CATALOG_DATABASE to the live database outside the Git checkout.")
    SNAPSHOT.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=SNAPSHOT.parent) as temporary:
        copy = Path(temporary) / SNAPSHOT.name
        with closing(sqlite3.connect(CATALOG.as_uri() + "?mode=ro", uri=True)) as source:
            with closing(sqlite3.connect(copy)) as destination:
                source.backup(destination)
                # REST response bodies are useful at runtime only. Repack the copy to remove their pages.
                if has_http_cache(destination):
                    with destination:
                        destination.execute("DROP TABLE github_http_cache")
                    destination.execute("VACUUM")
                if destination.execute("PRAGMA quick_check").fetchone() != ("ok",):
                    raise RuntimeError("SQLite backup failed its integrity check.")
                tables = ("repositories", "edits", "exclusions", "scan_state")
                if SNAPSHOT.exists():
                    with closing(sqlite3.connect(SNAPSHOT.as_uri() + "?mode=ro", uri=True)) as prior:
                        # Run history and status text change on every run; only library data counts.
                        volatile = "WHERE key NOT IN ('history', 'message', 'updated', 'schedule_anchor')"
                        unchanged = not has_http_cache(prior) and all(
                            destination.execute(query).fetchall() == prior.execute(query).fetchall()
                            for table in tables
                            for query in [f"SELECT * FROM {table} {volatile if table == 'scan_state' else ''} ORDER BY 1"]
                        )
                else:
                    unchanged = False
        if not unchanged:
            copy.replace(SNAPSHOT)
    git("add", "--", "data/catalog.sqlite3")
    changes = git("diff", "--cached", "--quiet", "--", "data/catalog.sqlite3", check=False).returncode
    if changes == 1:
        git("commit", "-m", "Update catalog database snapshot", "--", "data/catalog.sqlite3")
    elif changes:
        raise SystemExit("Could not inspect the staged catalog snapshot.")
    delta = git("diff", "--quiet", "origin/main", "HEAD", "--", "data/catalog.sqlite3", check=False).returncode
    if delta == 1:
        git("push", "origin", "HEAD:main")
    elif delta:
        raise SystemExit("Could not determine which catalog snapshot is published.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.parse_args()
    publish()
