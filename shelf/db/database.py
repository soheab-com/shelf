"""Async SQLite access backed by asqlite connection pools."""

from __future__ import annotations

import asyncio
import re
import sqlite3
import time
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager, closing
from hashlib import blake2b
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from uuid import uuid4

import asqlite
import msgspec

from shelf import memory
from shelf.db import packing
from shelf.models import Catalog, Library, ScanRun
from shelf.models.catalog import (
    DEFAULT_INTERVALS,
    DEFAULT_POPULAR_MIN_STARS,
    DEFAULT_WEIGHTS,
)
from shelf import config
from shelf.paths import SNAPSHOT

CATALOG = Path(config.get("DATABASE") or SNAPSHOT)
SUGGESTIONS_DATABASE = CATALOG.with_name("suggestions.sqlite3")
SCHEMA_FILE = Path(__file__).with_name("schema.sql")
REVISION_TTL = 2.0

_SECTION_RE = re.compile(r"^--\s*@section\s+(\w+)\s*$", re.MULTILINE)


def load_schema_sections(path: Path = SCHEMA_FILE) -> dict[str, str]:
    """Read schema.sql split by `-- @section <name>` markers."""
    text = path.read_text(encoding="utf-8")
    matches = list(_SECTION_RE.finditer(text))
    if not matches:
        return {"catalog": text, "suggestions": text}
    sections: dict[str, str] = {}
    for index, match in enumerate(matches):
        start = match.end()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        sections[match.group(1)] = text[start:end].strip()
    return sections


_LIBRARY = msgspec.json.Decoder(Library)
_EDITS = msgspec.json.Decoder(dict[str, str])


# Library id -> (digest of its stored JSON, decoded Library), so a reload only decodes libraries
# whose stored data changed. A refresh batch touches a few dozen of ~1,000.
Known = dict[int, tuple[bytes, Library]]


def _decode_libraries(rows: list[sqlite3.Row], known: Known | None) -> dict[int, Library]:
    if known is None:
        return {row[0]: _LIBRARY.decode(row[1]) for row in rows}
    with memory.building():
        libraries: dict[int, Library] = {}
        seen: Known = {}
        for key, raw in rows:
            digest = blake2b(raw, digest_size=16).digest()
            previous = known.get(key)
            library = previous[1] if previous is not None and previous[0] == digest else _LIBRARY.decode(raw)
            libraries[key] = library
            seen[key] = (digest, library)
        known.clear()
        known.update(seen)
    return libraries


def _init_connection(connection: sqlite3.Connection) -> None:
    connection.execute("PRAGMA busy_timeout = 5000")
    connection.execute("PRAGMA synchronous = NORMAL")
    connection.execute("PRAGMA temp_store = MEMORY")
    connection.execute("PRAGMA cache_size = -8000")


class Database:
    """Manages asqlite connection pools and all SQLite queries for the catalog and suggestions databases."""

    def __init__(
        self,
        catalog_path: Path = CATALOG,
        suggestions_path: Path | None = None,
        *,
        catalog_pool_size: int = 5,
        suggestions_pool_size: int = 2,
        schema_path: Path = SCHEMA_FILE,
    ) -> None:
        self.catalog_path = Path(catalog_path)
        self.suggestions_path = (
            Path(suggestions_path)
            if suggestions_path is not None
            else self.catalog_path.with_name("suggestions.sqlite3")
        )
        self.catalog_pool_size = catalog_pool_size
        self.suggestions_pool_size = suggestions_pool_size
        self.schema_path = Path(schema_path)
        self._schemas = load_schema_sections(self.schema_path)

        self._catalog_pool: asqlite.Pool | None = None
        self._suggestions_pool: asqlite.Pool | None = None
        self._catalog_loop: asyncio.AbstractEventLoop | None = None
        self._suggestions_loop: asyncio.AbstractEventLoop | None = None
        self._locks: dict[int, asyncio.Lock] = {}
        self._revision: tuple[str, float] = ("", -REVISION_TTL)

    def _lock(self) -> asyncio.Lock:
        loop_id = id(asyncio.get_running_loop())
        lock = self._locks.get(loop_id)
        if lock is None:
            lock = asyncio.Lock()
            self._locks[loop_id] = lock
        return lock

    async def _ensure_catalog_pool(self) -> asqlite.Pool:
        loop = asyncio.get_running_loop()
        if self._catalog_pool is not None and self._catalog_loop is loop:
            return self._catalog_pool
        async with self._lock():
            if self._catalog_pool is not None and self._catalog_loop is loop:
                return self._catalog_pool
            self.catalog_path.parent.mkdir(parents=True, exist_ok=True)
            pool = await asqlite.create_pool(
                str(self.catalog_path),
                size=self.catalog_pool_size,
                init=_init_connection,
            )
            async with pool.acquire() as conn:
                await conn.executescript(self._schemas["catalog"])
            self._catalog_pool = pool
            self._catalog_loop = loop
            return pool

    async def _ensure_suggestions_pool(self) -> asqlite.Pool:
        loop = asyncio.get_running_loop()
        if self._suggestions_pool is not None and self._suggestions_loop is loop:
            return self._suggestions_pool
        async with self._lock():
            if self._suggestions_pool is not None and self._suggestions_loop is loop:
                return self._suggestions_pool
            self.suggestions_path.parent.mkdir(parents=True, exist_ok=True)
            pool = await asqlite.create_pool(
                str(self.suggestions_path),
                size=self.suggestions_pool_size,
                init=_init_connection,
            )
            async with pool.acquire() as conn:
                await conn.executescript(self._schemas["suggestions"])
            self._suggestions_pool = pool
            self._suggestions_loop = loop
            return pool

    async def open(self) -> None:
        """Initialize both connection pools and ensure all schema tables exist."""
        await self._ensure_catalog_pool()
        await self._ensure_suggestions_pool()

    async def close(self) -> None:
        """Gracefully close all open connection pools."""
        loop = asyncio.get_running_loop()
        catalog_pool, catalog_loop, self._catalog_pool, self._catalog_loop = (
            self._catalog_pool,
            self._catalog_loop,
            None,
            None,
        )
        suggestions_pool, suggestions_loop, self._suggestions_pool, self._suggestions_loop = (
            self._suggestions_pool,
            self._suggestions_loop,
            None,
            None,
        )
        if catalog_pool is not None and catalog_loop is loop:
            try:
                async with catalog_pool.acquire() as conn:
                    await conn.execute("PRAGMA optimize")
            except Exception:
                pass
            await catalog_pool.close()
        if suggestions_pool is not None and suggestions_loop is loop:
            try:
                async with suggestions_pool.acquire() as conn:
                    await conn.execute("PRAGMA optimize")
            except Exception:
                pass
            await suggestions_pool.close()

    async def __aenter__(self) -> Database:
        await self.open()
        return self

    async def __aexit__(self, *_: Any) -> None:
        await self.close()

    @asynccontextmanager
    async def catalog_connection(self) -> AsyncGenerator[asqlite.ProxiedConnection]:
        pool = await self._ensure_catalog_pool()
        async with pool.acquire() as conn:
            yield conn

    @asynccontextmanager
    async def suggestions_connection(self) -> AsyncGenerator[asqlite.ProxiedConnection]:
        pool = await self._ensure_suggestions_pool()
        async with pool.acquire() as conn:
            yield conn

    @asynccontextmanager
    async def transaction(
        self,
        conn: asqlite.Connection,
        *,
        immediate: bool = False,
    ) -> AsyncGenerator[asqlite.Connection]:
        if immediate:
            await conn.execute("BEGIN IMMEDIATE")
            try:
                yield conn
            except BaseException:
                await conn.rollback()
                raise
            else:
                await conn.commit()
        else:
            async with conn.transaction():
                yield conn

    @asynccontextmanager
    async def catalog_transaction(
        self, *, immediate: bool = False
    ) -> AsyncGenerator[asqlite.ProxiedConnection]:
        async with (
            self.catalog_connection() as conn,
            self.transaction(conn, immediate=immediate),
        ):
            yield conn

    @asynccontextmanager
    async def suggestions_transaction(
        self, *, immediate: bool = False
    ) -> AsyncGenerator[asqlite.ProxiedConnection]:
        async with (
            self.suggestions_connection() as conn,
            self.transaction(conn, immediate=immediate),
        ):
            yield conn

    async def reviews_enabled(self) -> bool:
        async with self.catalog_connection() as conn:
            row = await conn.fetchone(
                "SELECT value FROM site_settings WHERE key = 'reviews_enabled'"
            )
        return row is not None and row[0] == "1"

    async def set_reviews_enabled(self, enabled: bool) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "INSERT OR REPLACE INTO site_settings VALUES ('reviews_enabled', ?)",
                ("1" if enabled else "0",),
            )

    async def has_libraries(self) -> bool:
        async with self.catalog_connection() as conn:
            return await conn.fetchone("SELECT 1 FROM repositories LIMIT 1") is not None

    async def catalog_cache_key(self) -> str:
        """The catalog's revision, changed by writes that affect what pages show (not request
        logs, analytics or the HTTP cache). Every request asks, so the answer is kept for two
        seconds; this process's own writes clear it at once, other processes' within two seconds."""
        value, read_at = self._revision
        now = time.monotonic()
        if now - read_at < REVISION_TTL:
            return value
        async with self.catalog_connection() as conn:
            row = await conn.fetchone("SELECT value FROM scan_state WHERE key = 'catalog_revision'")
        self._revision = (row[0] if row else "", now)
        return self._revision[0]

    def forget_revision(self) -> None:
        self._revision = ("", -REVISION_TTL)

    @staticmethod
    async def mark_catalog_changed(conn: asqlite.ProxiedConnection) -> None:
        await conn.execute(
            "INSERT OR REPLACE INTO scan_state VALUES ('catalog_revision', ?)",
            (uuid4().hex,),
        )

    # -- Catalog & scan state ------------------------------------------------------------------------

    async def load_catalog(self, *, libraries: bool = True, known: Known | None = None) -> Catalog:
        """The whole catalog, read in one transaction. Decoding ~10 MB of library JSON takes
        100+ ms, so it runs in a worker thread instead of on the event loop. With
        `libraries=False` only settings, edits and exclusions are read (the scheduler's check)."""
        if not self.catalog_path.is_file() and self._catalog_pool is None:
            return Catalog()
        async with self.catalog_connection() as conn:
            rows = await conn.fetchall("""
                SELECT 0 AS kind, key, value FROM scan_state
                UNION ALL SELECT 1, repository_id, metadata FROM edits
                UNION ALL SELECT 2, repository_id, NULL FROM exclusions
                UNION ALL SELECT 3, id, metadata FROM repositories WHERE ?
            """, (libraries,))
        values = {row[1]: row[2] for row in rows if row[0] == 0}
        edit_rows = [(row[1], row[2]) for row in rows if row[0] == 1]
        exclusion_rows = [(row[1],) for row in rows if row[0] == 2]
        repo_rows = [(row[1], row[2]) for row in rows if row[0] == 3]
        decoded = await asyncio.to_thread(_decode_libraries, repo_rows, known) if repo_rows else {}
        return Catalog(
            libraries=decoded,
            edits={row[0]: _EDITS.decode(row[1]) for row in edit_rows},
            discovery_page=int(values.get("discovery_page", "1")),
            message=values.get("message") or None,
            updated=values.get("updated") or None,
            excluded=[row[0] for row in exclusion_rows],
            refresh_hours=int(
                values.get("refresh_hours", values.get("auto_hours", "12")) or "12"
            ),
            discover_days=int(values.get("discover_days", "7")),
            feature_refresh_hours=int(values.get("feature_refresh_hours", "12")),
            last_feature_refresh=values.get("last_feature_refresh") or None,
            popular_min_stars=int(
                values.get("popular_min_stars", str(DEFAULT_POPULAR_MIN_STARS))
            ),
            paused=values.get("paused") == "1",
            schedule_anchor=values.get("schedule_anchor") or None,
            history=msgspec.json.decode(
                values.get("history", "[]"), type=list[ScanRun]
            ),
            refresh_mode=values.get("refresh_mode") or "score",
            intervals=msgspec.json.decode(values["intervals"], type=dict[str, list[float]])
            if values.get("intervals")
            else dict(DEFAULT_INTERVALS),
            archived_hours=float(values.get("archived_hours") or -1),
            slim_below=float(values.get("slim_below") or 35),
            reserve_share=float(values.get("reserve_share") or 0.1),
            weights=msgspec.json.decode(values["weights"], type=dict[str, float])
            if values.get("weights")
            else dict(DEFAULT_WEIGHTS),
            last_stars_pass=values.get("last_stars_pass") or None,
            last_runs=msgspec.json.decode(values["last_runs"], type=dict[str, str])
            if values.get("last_runs")
            else {},
            public_refresh=values.get("public_refresh") or "off",
            auto_approve=values.get("auto_approve", "1") != "0",
            request_floor_hours=float(values.get("request_floor_hours") or 6),
            requests_per_person=int(values.get("requests_per_person") or 5),
            requests_per_day=int(values.get("requests_per_day") or 50),
        )

    async def save_library(self, lib: Library, *, defer_revision: bool = False) -> None:
        """Store one refreshed library right away, so a run that stops halfway keeps what it did."""
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                """
                INSERT INTO repositories VALUES (?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET full_name = excluded.full_name, metadata = excluded.metadata
                WHERE repositories.full_name IS NOT excluded.full_name
                   OR repositories.metadata IS NOT excluded.metadata
                """,
                (lib.id, lib.repository, msgspec.json.encode(lib)),
            )
            if not defer_revision:
                await self.mark_catalog_changed(conn)
        if not defer_revision:
            self.forget_revision()

    async def save_catalog(self, catalog: Catalog) -> None:
        from shelf.catalog.store import HISTORY_LIMIT

        day = datetime.now(UTC).date().isoformat()
        library_ids = set(catalog.libraries)
        repo_rows = [
            (lib.id, lib.repository, msgspec.json.encode(lib))
            for lib in catalog.libraries.values()
        ]
        history_rows = []
        for run in catalog.history:
            if not run.finished:
                continue
            for change in run.changes:
                if not change.health or change.id not in library_ids:
                    continue
                match = re.fullmatch(r"Health score (\d+) → (\d+)", change.health[0])
                if match:
                    history_rows.append((
                        change.id, run.finished, int(match[2]),
                        msgspec.json.encode(change.health).decode(),
                    ))
        for lib in catalog.libraries.values():
            snapshot = lib.health_snapshot
            if snapshot and snapshot.recorded:
                history_rows.append((lib.id, snapshot.recorded, snapshot.score, "[]"))
        star_rows = [(lib.id, day, lib.stars) for lib in catalog.libraries.values()]
        # Edits and exclusions reference repositories(id); drop any stale ids absent from libraries.
        edit_rows = [
            (key, msgspec.json.encode(value))
            for key, value in catalog.edits.items()
            if key in library_ids
        ]
        exclusion_rows = [(key,) for key in catalog.excluded if key in library_ids]
        state_rows = [
            ("discovery_page", str(catalog.discovery_page)),
            ("message", catalog.message or ""),
            ("updated", catalog.updated or ""),
            ("refresh_hours", str(catalog.refresh_hours)),
            ("discover_days", str(catalog.discover_days)),
            ("feature_refresh_hours", str(catalog.feature_refresh_hours)),
            ("last_feature_refresh", catalog.last_feature_refresh or ""),
            ("popular_min_stars", str(catalog.popular_min_stars)),
            ("paused", "1" if catalog.paused else "0"),
            ("schedule_anchor", catalog.schedule_anchor or ""),
            ("history", msgspec.json.encode(catalog.history[:HISTORY_LIMIT]).decode()),
            ("refresh_mode", catalog.refresh_mode),
            ("intervals", msgspec.json.encode(catalog.intervals).decode()),
            ("archived_hours", str(catalog.archived_hours)),
            ("slim_below", str(catalog.slim_below)),
            ("reserve_share", str(catalog.reserve_share)),
            ("weights", msgspec.json.encode(catalog.weights).decode()),
            ("last_stars_pass", catalog.last_stars_pass or ""),
            ("last_runs", msgspec.json.encode(catalog.last_runs).decode()),
            ("public_refresh", catalog.public_refresh),
            ("auto_approve", "1" if catalog.auto_approve else "0"),
            ("request_floor_hours", str(catalog.request_floor_hours)),
            ("requests_per_person", str(catalog.requests_per_person)),
            ("requests_per_day", str(catalog.requests_per_day)),
        ]
        async with self.catalog_transaction(immediate=True) as conn:
            before_row = await conn.fetchone("SELECT total_changes()")
            before_changes = before_row[0] if before_row else 0
            for table, key, rows in (
                ("edits", "repository_id", edit_rows),
                ("exclusions", "repository_id", exclusion_rows),
                ("repositories", "id", repo_rows),
            ):
                await conn.execute(
                    f"DELETE FROM {table} WHERE {key} NOT IN (SELECT value FROM json_each(?))",
                    (msgspec.json.encode([row[0] for row in rows]).decode(),),
                )
            await conn.executemany("""
                INSERT INTO repositories VALUES (?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET full_name = excluded.full_name, metadata = excluded.metadata
                WHERE repositories.full_name IS NOT excluded.full_name
                   OR repositories.metadata IS NOT excluded.metadata
            """, repo_rows)
            # Archive the retained scan log before it rolls over. A retry of the
            # same scan cannot add another point. Never assign a guessed date to
            # the previous score of an imported change.
            await conn.executemany("""
                INSERT OR IGNORE INTO health_history VALUES (?, ?, ?, ?)
            """, history_rows)
            # One star count per library per day (the day's last save wins).
            await conn.executemany("""
                INSERT INTO star_counts VALUES (?, ?, ?)
                ON CONFLICT(repository_id, day) DO UPDATE SET stars = excluded.stars
                WHERE star_counts.stars IS NOT excluded.stars
            """, star_rows)
            await conn.executemany("""
                INSERT INTO edits VALUES (?, ?)
                ON CONFLICT(repository_id) DO UPDATE SET metadata = excluded.metadata
                WHERE edits.metadata IS NOT excluded.metadata
            """, edit_rows)
            await conn.executemany(
                "INSERT INTO exclusions VALUES (?) ON CONFLICT(repository_id) DO NOTHING",
                exclusion_rows,
            )
            await conn.executemany("""
                INSERT INTO scan_state VALUES (?, ?)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value
                WHERE scan_state.value IS NOT excluded.value
            """, state_rows)
            after_row = await conn.fetchone("SELECT total_changes()")
            after_changes = after_row[0] if after_row else 0
            if after_changes > before_changes:
                await self.mark_catalog_changed(conn)
        if after_changes > before_changes:
            self.forget_revision()

    async def health_history(self, repository_id: int) -> list[dict[str, Any]]:
        """Keep the first reading and each change, including returns to an earlier score."""
        async with self.catalog_transaction() as conn:
            rows = await conn.fetchall("""
                SELECT recorded, score, reasons
                FROM (
                    SELECT recorded, score, reasons, lag(score) OVER (ORDER BY recorded) AS previous
                    FROM health_history WHERE repository_id = ?
                )
                WHERE score IS NOT previous
                ORDER BY recorded DESC LIMIT 90
            """, (repository_id,))
        return [
            {"at": at, "score": score, "reasons": msgspec.json.decode(reasons)}
            for at, score, reasons in rows
        ]

    async def star_history(self, days: int = 400) -> dict[int, list[tuple[str, int]]]:
        """Daily star counts per library, oldest first, as the catalog recorded them."""
        if not self.catalog_path.is_file() and self._catalog_pool is None:
            return {}
        since = (datetime.now(UTC) - timedelta(days=days)).date().isoformat()
        async with self.catalog_connection() as conn:
            try:
                rows = await conn.fetchall(
                    "SELECT repository_id, day, stars FROM star_counts WHERE day >= ? ORDER BY repository_id, day",
                    (since,),
                )
            except sqlite3.OperationalError:
                return {}
        history: dict[int, list[tuple[str, int]]] = {}
        for key, day, stars in rows:
            history.setdefault(key, []).append((day, stars))
        return history

    async def first_catalog_days(self) -> dict[int, str]:
        """First recorded day for entries that appeared after star tracking began."""
        if not self.catalog_path.is_file() and self._catalog_pool is None:
            return {}
        async with self.catalog_connection() as conn:
            try:
                rows = await conn.fetchall("""
                    SELECT repository_id, MIN(day) FROM star_counts
                    GROUP BY repository_id HAVING MIN(day) > (SELECT MIN(day) FROM star_counts)
                """)
            except sqlite3.OperationalError:
                return {}
        return {row[0]: row[1] for row in rows}

    async def set_running_scan(self, started: str, action: str) -> None:
        payload = msgspec.json.encode({"started": started, "action": action}).decode()
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "INSERT OR REPLACE INTO scan_state VALUES ('running', ?)", (payload,)
            )

    async def clear_running_scan(self) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute("DELETE FROM scan_state WHERE key = 'running'")

    async def get_running_scan(self) -> dict[str, str] | None:
        """The run in progress, if any: {"started": ..., "action": ...}."""
        async with self.catalog_connection() as conn:
            try:
                row = await conn.fetchone(
                    "SELECT value FROM scan_state WHERE key = 'running'"
                )
            except sqlite3.OperationalError:
                return None
        return msgspec.json.decode(row[0]) if row else None

    async def set_scan_message(self, message: str) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "INSERT OR REPLACE INTO scan_state VALUES ('message', ?)", (message,)
            )
            await self.mark_catalog_changed(conn)
        self.forget_revision()

    async def append_scan_log(
        self, started: str, line: int, at: str, level: str, text: str
    ) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "INSERT OR REPLACE INTO scan_logs VALUES (?, ?, ?, ?, ?)",
                (started, line, at, level, text),
            )

    async def get_scan_log(self, started: str) -> list[dict[str, str]]:
        async with self.catalog_connection() as conn:
            try:
                rows = await conn.fetchall(
                    "SELECT at, level, text FROM scan_logs WHERE started = ? ORDER BY line",
                    (started,),
                )
            except sqlite3.OperationalError:
                return []
        return [{"at": at, "level": level, "text": text} for at, level, text in rows]

    async def prune_scan_logs(self, keep: list[str]) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            try:
                await conn.execute(
                    "DELETE FROM scan_logs WHERE started NOT IN (SELECT value FROM json_each(?))",
                    (msgspec.json.encode(keep).decode(),),
                )
            except sqlite3.OperationalError:
                return

    # -- GitHub HTTP cache ---------------------------------------------------------------------------

    async def get_http_cache(
        self, key: bytes
    ) -> tuple[str | None, str | None, bytes, str] | None:
        async with self.catalog_connection() as conn:
            row = await conn.fetchone(
                "SELECT etag, modified, body, link FROM github_http_cache WHERE key = ?",
                (key,),
            )
        return (row[0], row[1], packing.decompress(row[2]), row[3]) if row else None

    async def touch_http_cache(
        self, key: bytes, etag: str | None, modified: str | None, link: str
    ) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                """
                UPDATE github_http_cache SET etag = COALESCE(?, etag),
                modified = COALESCE(?, modified), link = ?, accessed = julianday('now') WHERE key = ?
                """,
                (etag, modified, link, key),
            )

    async def put_http_cache(
        self,
        key: bytes,
        repository: str,
        etag: str | None,
        modified: str | None,
        body: bytes,
        link: str,
    ) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "INSERT OR REPLACE INTO github_http_cache VALUES (?, ?, ?, ?, ?, ?, julianday('now'))",
                (key, repository, etag, modified, packing.compress(body), link),
            )

    async def delete_http_cache(self, key: bytes) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute("DELETE FROM github_http_cache WHERE key = ?", (key,))

    async def prune_http_cache(
        self, active_names: set[str], *, max_entries: int = 10_000
    ) -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "DELETE FROM github_http_cache WHERE repository != '' "
                "AND repository NOT IN (SELECT value FROM json_each(?))",
                (msgspec.json.encode(list(active_names)).decode(),),
            )
            await conn.execute(
                "DELETE FROM github_http_cache WHERE accessed < julianday('now') - 30"
            )
            await conn.execute(
                """
                DELETE FROM github_http_cache WHERE key IN (
                    SELECT key FROM github_http_cache ORDER BY accessed DESC LIMIT -1 OFFSET ?
                )
                """,
                (max_entries,),
            )

    # -- Discovery state & seen cache ----------------------------------------------------------------

    async def load_discovery_state(self, key: str = "discovery") -> str | None:
        async with self.catalog_connection() as conn:
            try:
                row = await conn.fetchone(
                    "SELECT value FROM scan_state WHERE key = ?", (key,)
                )
            except sqlite3.OperationalError:
                return None
        return row[0] if row else None

    async def save_discovery_state(self, payload: str, key: str = "discovery") -> None:
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.execute(
                "INSERT OR REPLACE INTO scan_state VALUES (?, ?)", (key, payload)
            )

    async def load_discovery_seen(self) -> dict[int, str]:
        async with self.catalog_connection() as conn:
            rows = await conn.fetchall("SELECT id, updated FROM discovery_seen")
        return {row[0]: row[1] for row in rows}

    async def forget_discovery_seen(self, ids: set[int]) -> None:
        if not ids:
            return
        params = [(key,) for key in ids]
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.executemany("DELETE FROM discovery_seen WHERE id = ?", params)

    async def save_discovery_seen(
        self, rows: list[tuple[int, str, str, str, str]]
    ) -> None:
        if not rows:
            return
        async with self.catalog_transaction(immediate=True) as conn:
            await conn.executemany(
                "INSERT OR REPLACE INTO discovery_seen VALUES (?, ?, ?, ?, ?)",
                list(rows),
            )

    # -- Moderation suggestions ----------------------------------------------------------------------

    SUGGESTION_FIELDS = "id, library, repository, field, value, note, created"

    async def submit_suggestion(
        self,
        library: int,
        repository: str,
        field: str,
        value: str,
        note: str,
        created: str,
        sender: tuple[str, str, str, str, str] | None = None,
    ) -> None:
        async with self.suggestions_transaction(immediate=True) as conn:
            duplicate = await conn.fetchone(
                """SELECT 1 FROM suggestions WHERE status = 'pending' AND library = ?
                   AND repository = ? COLLATE NOCASE AND field = ? AND value = ?""",
                (library, repository, field, value),
            )
            if duplicate:
                return
            count_row = await conn.fetchone(
                "SELECT count(*) FROM suggestions WHERE status = 'pending'"
            )
            if count_row and count_row[0] >= 500:
                raise ValueError(
                    "The suggestion queue is full. Please try again later."
                )
            row = await conn.fetchone(
                "INSERT INTO suggestions (library, repository, field, value, note, created) "
                "VALUES (?, ?, ?, ?, ?, ?) RETURNING id",
                (library, repository, field, value, note, created),
            )
            if sender and row:
                await conn.execute(
                    "INSERT INTO suggestion_details (suggestion_id, discord_id, discord_username, discord_name, "
                    "discord_avatar, context) VALUES (?, ?, ?, ?, ?, ?)",
                    (row[0], *sender),
                )

    async def suggestion_senders(self, ids: list[int]) -> dict[int, dict[str, object]]:
        """Sender details per suggestion id (missing for older suggestions)."""
        if not ids:
            return {}
        marks = ", ".join("?" * len(ids))
        async with self.suggestions_connection() as conn:
            rows = await conn.fetchall(
                "SELECT suggestion_id, discord_id, discord_username, discord_name, discord_avatar, context "
                f"FROM suggestion_details WHERE suggestion_id IN ({marks})",
                tuple(ids),
            )
        return {
            row["suggestion_id"]: {**dict(row), "context": msgspec.json.decode(row["context"] or "{}")}
            for row in rows
        }

    async def list_pending_suggestions(
        self,
    ) -> list[tuple[int, int, str, str, str, str, str]]:
        async with self.suggestions_connection() as conn:
            rows = await conn.fetchall(
                f"SELECT {self.SUGGESTION_FIELDS} FROM suggestions WHERE status = 'pending' ORDER BY id DESC",
            )
        return [tuple(row) for row in rows]

    async def get_pending_suggestion(
        self, item: int
    ) -> tuple[int, int, str, str, str, str, str] | None:
        async with self.suggestions_connection() as conn:
            row = await conn.fetchone(
                f"SELECT {self.SUGGESTION_FIELDS} FROM suggestions WHERE id = ? AND status = 'pending'",
                (item,),
            )
        return tuple(row) if row else None

    async def finish_suggestion(self, item: int, status: str) -> None:
        async with self.suggestions_transaction(immediate=True) as conn:
            changed = await conn.execute(
                "UPDATE suggestions SET status = ? WHERE id = ? AND status = 'pending'",
                (status, item),
            )
            if changed.get_cursor().rowcount:
                await conn.execute(
                    "INSERT OR REPLACE INTO suggestion_handled (suggestion_id) VALUES (?)", (item,)
                )

    async def handled_suggestions(self, limit: int = 50) -> list[dict[str, object]]:
        """Approved and rejected suggestions, newest first."""
        async with self.suggestions_connection() as conn:
            rows = await conn.fetchall(
                f"SELECT {self.SUGGESTION_FIELDS}, s.status, h.handled_at FROM suggestions s "
                "LEFT JOIN suggestion_handled h ON h.suggestion_id = s.id "
                "WHERE s.status != 'pending' ORDER BY s.id DESC LIMIT ?",
                (limit,),
            )
        return [dict(row) for row in rows]

    # -- Snapshot backup (used by publish.py) --------------------------------------------------------

    @staticmethod
    def _existing_tables(
        connection: sqlite3.Connection, candidates: tuple[str, ...]
    ) -> list[str]:
        return [
            name
            for name in candidates
            if connection.execute(
                "SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = ?",
                (name,),
            ).fetchone()
        ]

    def create_clean_snapshot(
        self,
        destination_path: Path,
        *,
        runtime_tables: tuple[str, ...],
        prior_snapshot: Path | None = None,
    ) -> bool:
        """Back up the live catalog database, drop runtime-only tables, verify integrity, and report
        whether the resulting snapshot differs from `prior_snapshot`.

        Returns True when the snapshot changed (or no prior snapshot exists), False when unchanged.
        """
        with closing(
            sqlite3.connect(self.catalog_path.as_uri() + "?mode=ro", uri=True)
        ) as source:
            with closing(sqlite3.connect(destination_path)) as destination:
                source.backup(destination)
                if dropped := self._existing_tables(destination, runtime_tables):
                    with destination:
                        for name in dropped:
                            destination.execute(f"DROP TABLE {name}")
                    destination.execute("VACUUM")
                if destination.execute("PRAGMA quick_check").fetchone() != ("ok",):
                    raise RuntimeError("SQLite backup failed its integrity check.")
                tables = ("repositories", "edits", "exclusions", "scan_state")
                if prior_snapshot is not None and prior_snapshot.exists():
                    with closing(
                        sqlite3.connect(prior_snapshot.as_uri() + "?mode=ro", uri=True)
                    ) as prior:
                        # Run history and status text change on every run; only library data counts.
                        volatile = (
                            "WHERE key NOT IN "
                            "('history', 'message', 'updated', 'schedule_anchor', 'discovery', 'discovery_page')"
                        )
                        unchanged = not self._existing_tables(
                            prior, runtime_tables
                        ) and all(
                            destination.execute(query).fetchall()
                            == prior.execute(query).fetchall()
                            for table in tables
                            for query in [
                                f"SELECT * FROM {table} {volatile if table == 'scan_state' else ''} ORDER BY 1"
                            ]
                        )
                        return not unchanged
        return True


database = Database()
