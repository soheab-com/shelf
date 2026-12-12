"""Shrink the catalog database in one go.

    uv run python -m shelf.ops.shrink [--dry-run]

Drops the activity lists from repos stored slim (without asking GitHub), compresses cached GitHub
responses and Discord feature data, drops logs of runs no longer in the history, then compacts
the file. Discovery's seen list is kept: dropping it would make discovery check those repos again.
The admin's "Slim now and compact" button runs the same `shrink()`.
"""

from __future__ import annotations

import argparse
import asyncio
import os

import msgspec

from shelf.db import packing
from shelf.db.database import database
from shelf.models import Library

HEAVY = ("recent_commits", "recent_pulls", "recent_issues", "recent_forks", "top_forks")


async def table_sizes() -> dict[str, int]:
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall(
            "SELECT name, SUM(pgsize) FROM dbstat WHERE name NOT LIKE 'sqlite_%' GROUP BY name"
        )
    return {row[0]: row[1] for row in rows}


async def shrink(dry_run: bool = False) -> dict[str, tuple[int, int]]:
    """Returns (before, after) bytes per table, plus "file" for the whole database file."""
    from shelf.catalog.store import HISTORY_LIMIT

    before = await table_sizes()
    file_before = os.path.getsize(database.catalog_path)
    if dry_run:
        return {name: (size, size) for name, size in before.items()} | {
            "file": (file_before, file_before)
        }
    async with database.catalog_transaction(immediate=True) as conn:
        slim = {
            row[0]
            for row in await conn.fetchall(
                "SELECT repository_id FROM refresh_state WHERE slim = 1"
            )
        }
        changed = False
        for key, raw in await conn.fetchall("SELECT id, metadata FROM repositories"):
            if key not in slim:
                continue
            lib = msgspec.json.decode(raw, type=Library)
            if all(getattr(lib, field) is None for field in HEAVY):
                continue
            changed = True
            for field in HEAVY:
                setattr(lib, field, None)
            await conn.execute(
                "UPDATE repositories SET metadata = ? WHERE id = ?",
                (msgspec.json.encode(lib), key),
            )
        if changed:
            await database.mark_catalog_changed(conn)
        for table, key_column, column in (
            ("github_http_cache", "key", "body"),
            ("library_feature_tracking", "repository", "features"),
        ):
            for key, value in await conn.fetchall(f"SELECT {key_column}, {column} FROM {table}"):
                data = value.encode() if isinstance(value, str) else value
                if data[:2] != packing.MARK:
                    await conn.execute(
                        f"UPDATE {table} SET {column} = ? WHERE {key_column} = ?",
                        (packing.compress(data), key),
                    )
        await conn.execute(
            "DELETE FROM github_http_cache WHERE accessed < julianday('now') - 30"
        )
        history = await conn.fetchone("SELECT value FROM scan_state WHERE key = 'history'")
        kept = [
            run["started"]
            for run in msgspec.json.decode((history or ["[]"])[0])[:HISTORY_LIMIT]
        ]
        await conn.execute(
            f"DELETE FROM scan_logs WHERE started NOT IN ({','.join('?' * len(kept)) or "''"})",
            tuple(kept),
        )
    database.forget_revision()
    async with database.catalog_connection() as conn:
        await conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        await conn.execute("VACUUM")
        await conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    after = await table_sizes()
    result = {name: (size, after.get(name, 0)) for name, size in before.items()}
    result["file"] = (file_before, os.path.getsize(database.catalog_path))
    return result


def report(result: dict[str, tuple[int, int]]) -> str:
    rows = sorted(result.items(), key=lambda item: -item[1][0])
    width = max(len(name) for name in result)
    return "\n".join(
        f"{name:<{width}}  {before / 1e6:7.2f} MB -> {after / 1e6:7.2f} MB" for name, (before, after) in rows
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    from shelf.catalog.store import acquire

    handle = acquire()
    if handle is None:
        raise SystemExit("Shelf is already running a refresh or discovery job. Try again when it's finished.")
    with handle:
        print(report(asyncio.run(shrink(args.dry_run))))


if __name__ == "__main__":
    main()
