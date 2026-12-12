"""Back up the live SQLite database and publish it from the catalog checkout."""

from __future__ import annotations

import argparse
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from shelf import config
from shelf.db.database import CATALOG, database
from shelf.paths import PROJECT

ROOT = PROJECT
SNAPSHOT = ROOT / "data" / "catalog.sqlite3"


def git(*arguments: str, check: bool = True) -> subprocess.CompletedProcess:
    # The scheduler's read-only API token overrides the checkout's Git
    # credential helper when gh is installed. Publish with Git's credentials.
    env = {**os.environ, "GIT_TERMINAL_PROMPT": "0"}
    for name in config.TOKEN_VARIABLES:
        env.pop(name, None)
    return subprocess.run(
        ["git", "-C", str(ROOT), *arguments],
        check=check,
        env=env,
    )


# Tables that only matter to the running catalog: cached GitHub responses, run logs and discovery's memory
# of repositories it already left out. Published snapshots don't carry them.
RUNTIME_TABLES = (
    "github_http_cache",
    "scan_logs",
    "discovery_seen",
    "site_settings",
    "api_calls",
    "rate_limits",
    "refresh_state",
    "refresh_requests",
    "db_sizes",
    "visits_daily",
    "visitor_days",
    "visit_terms",
    "visit_term_hashes",
)


def publish() -> None:
    if not CATALOG.is_file() or CATALOG == SNAPSHOT:
        raise SystemExit(
            "Set CATALOG_DATABASE to the live database outside the Git checkout."
        )
    SNAPSHOT.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=SNAPSHOT.parent) as temporary:
        copy = Path(temporary) / SNAPSHOT.name
        changed = database.create_clean_snapshot(
            copy,
            runtime_tables=RUNTIME_TABLES,
            prior_snapshot=SNAPSHOT,
        )
        if changed:
            copy.replace(SNAPSHOT)
    git("add", "--", "data/catalog.sqlite3")
    changes = git(
        "diff", "--cached", "--quiet", "--", "data/catalog.sqlite3", check=False
    ).returncode
    if changes == 1:
        git(
            "commit",
            "-m",
            "Update catalog database snapshot",
            "--",
            "data/catalog.sqlite3",
        )
    elif changes:
        raise SystemExit("Could not inspect the staged catalog snapshot.")
    delta = git(
        "diff",
        "--quiet",
        "origin/main",
        "HEAD",
        "--",
        "data/catalog.sqlite3",
        check=False,
    ).returncode
    if delta == 1:
        git("push", "origin", "HEAD:main")
    elif delta:
        raise SystemExit("Could not determine which catalog snapshot is published.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.parse_args()
    publish()
