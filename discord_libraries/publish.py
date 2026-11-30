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


# Tables that only matter to the running catalog: cached GitHub responses, run logs and discovery's memory
# of repositories it already left out. Published snapshots don't carry them.
RUNTIME_TABLES = ("github_http_cache", "scan_logs", "discovery_seen")


def runtime_tables(database: sqlite3.Connection) -> list[str]:
    return [name for name in RUNTIME_TABLES if database.execute(
        "SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = ?", (name,)
    ).fetchone()]


def publish() -> None:
    if not CATALOG.is_file() or CATALOG == SNAPSHOT:
        raise SystemExit("Set CATALOG_DATABASE to the live database outside the Git checkout.")
    SNAPSHOT.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=SNAPSHOT.parent) as temporary:
        copy = Path(temporary) / SNAPSHOT.name
        with closing(sqlite3.connect(CATALOG.as_uri() + "?mode=ro", uri=True)) as source:
            with closing(sqlite3.connect(copy)) as destination:
                source.backup(destination)
                # Runtime-only tables are dropped, then the copy is repacked to remove their pages.
                if dropped := runtime_tables(destination):
                    with destination:
                        for name in dropped:
                            destination.execute(f"DROP TABLE {name}")
                    destination.execute("VACUUM")
                if destination.execute("PRAGMA quick_check").fetchone() != ("ok",):
                    raise RuntimeError("SQLite backup failed its integrity check.")
                tables = ("repositories", "edits", "exclusions", "scan_state")
                if SNAPSHOT.exists():
                    with closing(sqlite3.connect(SNAPSHOT.as_uri() + "?mode=ro", uri=True)) as prior:
                        # Run history and status text change on every run; only library data counts.
                        volatile = "WHERE key NOT IN ('history', 'message', 'updated', 'schedule_anchor', 'discovery', 'discovery_page')"
                        unchanged = not runtime_tables(prior) and all(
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
