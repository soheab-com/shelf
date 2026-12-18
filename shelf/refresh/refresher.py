"""When each repo is refreshed next, and the runs that refresh what's due.

`refresh_state` keeps one row per repo: its kind, score and what each signal added, the interval
that follows from it, when it was last refreshed and when it's due. Runners pick due repos,
overdue first, and refresh them within a call budget that follows GitHub's real rate limit.
"""

from __future__ import annotations

import logging
from datetime import UTC, datetime, timedelta

import msgspec

from shelf.catalog import priority
from shelf.db.database import database
from shelf.models import Catalog, Library

log = logging.getLogger(__name__)

RESCORE_EVERY = timedelta(hours=1)
_last_rescore: datetime | None = None


class RefreshState(msgspec.Struct):
    repository_id: int
    kind: str
    score: float
    signals: dict[str, float]
    interval_hours: float | None
    last_refreshed: str | None
    next_due: str | None
    slim: bool
    pinned_hours: float | None
    last_calls: int = 0
    standing: float = 0
    # Set after a failure or when a repo is gone; rescoring never brings it back earlier.
    postponed_until: str | None = None
    quiet_refreshes: int = 0


COLUMNS = (
    "repository_id, kind, score, signals, interval_hours, last_refreshed, next_due, slim,"
    " pinned_hours, last_calls, postponed_until"
)


def from_row(row: tuple) -> RefreshState:
    signals = msgspec.json.decode(row[3] or "{}", type=dict[str, float])
    return RefreshState(
        repository_id=row[0],
        kind=row[1],
        score=row[2],
        signals={k: v for k, v in signals.items() if not k.startswith("_")},
        interval_hours=row[4],
        last_refreshed=row[5],
        next_due=row[6],
        slim=bool(row[7]),
        pinned_hours=row[8],
        last_calls=row[9] or 0,
        standing=signals.get("_standing", 0),
        postponed_until=row[10],
        quiet_refreshes=int(signals.get("_quiet_refreshes", 0)),
    )


def encode_signals(signals: dict[str, float], standing: float, quiet_refreshes: int) -> str:
    return msgspec.json.encode(
        {**signals, "_standing": standing, "_quiet_refreshes": quiet_refreshes}
    ).decode()


def refresh_interval(
    catalog: Catalog, lib: Library, standing: float, pinned: float | None, quiet_refreshes: int
) -> float | None:
    kind = priority.kind_of(lib)
    interval = priority.interval_hours(
        standing, kind, catalog.refresh_mode, catalog.intervals,
        archived=lib.archived, archived_hours=catalog.archived_hours, pinned_hours=pinned,
    )
    if interval is None or pinned is not None or lib.archived or not quiet_refreshes:
        return interval
    return min(catalog.intervals[kind][1], interval * 2 ** quiet_refreshes)


def to_row(state: RefreshState) -> tuple:
    return (
        state.repository_id,
        state.kind,
        state.score,
        encode_signals(state.signals, state.standing, state.quiet_refreshes),
        state.interval_hours,
        state.last_refreshed,
        state.next_due,
        int(state.slim),
        state.pinned_hours,
        state.last_calls,
        state.postponed_until,
    )


async def load_states() -> dict[int, RefreshState]:
    async with database.catalog_connection() as conn:
        rows = await conn.fetchall(f"SELECT {COLUMNS} FROM refresh_state")
    return {row[0]: from_row(row) for row in rows}


INSERT = f"INSERT OR REPLACE INTO refresh_state ({COLUMNS}) VALUES (?,?,?,?,?,?,?,?,?,?,?)"


async def store(states: list[RefreshState]) -> None:
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.executemany(INSERT, [to_row(state) for state in states])


def spread(repository_id: int) -> float:
    """Where in its first interval a repo without history becomes due, so they don't all come at once."""
    return (repository_id % 97) / 97


async def rescore(
    catalog: Catalog,
    now: datetime | None = None,
    signals: dict[int, priority.Signals] | None = None,
) -> dict[int, RefreshState]:
    """Recompute every repo's kind, score, interval and slim flag, and store them."""
    global _last_rescore
    now = now or datetime.now(UTC)
    if signals is None:
        signals = await priority.gather_signals(catalog)
    kinds = {key: priority.kind_of(lib) for key, lib in catalog.libraries.items()}
    points = {key: priority.contributions(signals[key], catalog.weights) for key in catalog.libraries}
    scores = {key: round(min(100.0, sum(value.values())), 1) for key, value in points.items()}
    standing = priority.standings(scores, kinds)
    states: dict[int, RefreshState] = {}
    async with database.catalog_transaction(immediate=True) as conn:
        old = {
            row[0]: from_row(row)
            for row in await conn.fetchall(f"SELECT {COLUMNS} FROM refresh_state")
        }
        for key, lib in catalog.libraries.items():
            before = old.get(key)
            pinned = before.pinned_hours if before else None
            quiet_refreshes = before.quiet_refreshes if before else 0
            interval = refresh_interval(catalog, lib, standing[key], pinned, quiet_refreshes)
            last = before.last_refreshed if before else None
            if interval is None:
                due = None
            elif last:
                due = (datetime.fromisoformat(last) + timedelta(hours=interval)).isoformat()
                # A repo queued for now (a request or an on-demand view) stays queued.
                if before and before.next_due and before.next_due < due:
                    previous_due = (
                        datetime.fromisoformat(last) + timedelta(hours=before.interval_hours)
                        if before.interval_hours is not None
                        else None
                    )
                    if (
                        not quiet_refreshes
                        or previous_due is None
                        or before.next_due < previous_due.isoformat()
                    ):
                        due = before.next_due
            elif before and before.next_due:
                due = before.next_due
            else:
                due = (now + timedelta(hours=interval * spread(key))).isoformat()
            postponed = before.postponed_until if before else None
            if postponed and postponed > now.isoformat():
                due = max(due or postponed, postponed) if interval is not None else None
            else:
                postponed = None
            states[key] = RefreshState(
                repository_id=key,
                kind=kinds[key],
                score=scores[key],
                signals=points[key],
                interval_hours=interval,
                last_refreshed=last,
                next_due=due,
                slim=priority.is_slim(kinds[key], standing[key], catalog.slim_below),
                pinned_hours=pinned,
                last_calls=before.last_calls if before else 0,
                standing=standing[key],
                postponed_until=postponed,
                quiet_refreshes=quiet_refreshes,
            )
        rows = [to_row(state) for state in states.values()]
        await conn.execute("DELETE FROM refresh_state")
        await conn.executemany(INSERT, rows)
    _last_rescore = now
    return states


async def rescore_if_stale(catalog: Catalog, now: datetime | None = None) -> None:
    now = now or datetime.now(UTC)
    if _last_rescore is None or now - _last_rescore >= RESCORE_EVERY:
        await rescore(catalog, now)


async def due(
    kind: str,
    now: datetime,
    limit: int,
    *,
    longest: float,
    ahead: timedelta = timedelta(0),
) -> list[RefreshState]:
    """Repos of one kind that are due (or due within `ahead`). Repos not refreshed for longer than
    the kind's longest interval come first, then the rest by score."""
    async with database.catalog_connection() as conn:
        rows = await conn.fetchall(
            f"SELECT {COLUMNS} FROM refresh_state WHERE kind = ? AND interval_hours IS NOT NULL"
            " AND (next_due <= ? OR ("
            " (postponed_until IS NULL OR postponed_until <= ?) AND EXISTS ("
            " SELECT 1 FROM github_webhook_queue AS q WHERE q.repository_id = refresh_state.repository_id"
            " AND q.ready <= ?) AND NOT EXISTS ("
            " SELECT 1 FROM exclusions AS e WHERE e.repository_id = refresh_state.repository_id)))",
            (kind, (now + ahead).isoformat(), now.isoformat(), now.isoformat()),
        )
    states = [from_row(row) for row in rows]

    def overdue(state: RefreshState) -> bool:
        return bool(state.last_refreshed) and now - datetime.fromisoformat(
            state.last_refreshed
        ) > timedelta(hours=longest)

    states.sort(key=lambda state: (not overdue(state), -state.score))
    return states[:limit]


async def update(repository_id: int, **values: object) -> None:
    columns = ", ".join(f"{name} = ?" for name in values)
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute(
            f"UPDATE refresh_state SET {columns} WHERE repository_id = ?",
            (*values.values(), repository_id),
        )


async def get(repository_id: int) -> RefreshState | None:
    async with database.catalog_connection() as conn:
        row = await conn.fetchone(
            f"SELECT {COLUMNS} FROM refresh_state WHERE repository_id = ?", (repository_id,)
        )
    return from_row(row) if row else None


async def mark_refreshed(
    catalog: Catalog, library: Library, now: datetime, calls: int, *,
    meaningful_change: bool, refresh_started: datetime | None = None,
) -> None:
    async with database.catalog_transaction(immediate=True) as conn:
        row = await conn.fetchone(
            f"SELECT {COLUMNS} FROM refresh_state WHERE repository_id = ?", (library.id,)
        )
        if row is None:
            return
        state = from_row(row)
        quiet_refreshes = 0 if meaningful_change else min(state.quiet_refreshes + 1, 32)
        interval = refresh_interval(
            catalog, library, state.standing, state.pinned_hours, quiet_refreshes
        )
        due = (now + timedelta(hours=interval)).isoformat() if interval is not None else None
        await conn.execute(
            "UPDATE refresh_state SET signals = ?, interval_hours = ?, last_refreshed = ?,"
            " next_due = ?, last_calls = ?, postponed_until = NULL WHERE repository_id = ?",
            (
                encode_signals(state.signals, state.standing, quiet_refreshes),
                interval, now.isoformat(), due, calls, library.id,
            ),
        )

        if refresh_started is not None:
            await conn.execute(
                "DELETE FROM github_webhook_queue WHERE repository_id = ? AND received < ?",
                (library.id, refresh_started.isoformat()),
            )


async def postpone(repository_id: int, hours: float, now: datetime | None = None) -> None:
    now = now or datetime.now(UTC)
    until = (now + timedelta(hours=hours)).isoformat()
    await update(repository_id, next_due=until, postponed_until=until)


async def queue_now(repository_id: int, now: datetime | None = None) -> None:
    now = now or datetime.now(UTC)
    await update(repository_id, next_due=now.isoformat())


PERIODS = {"library": 3600, "addon": 6 * 3600, "fork": 6 * 3600}
RUN_CAP = 400


async def run_due(github, catalog: Catalog, kind: str, budget: int, runlog, run, health_before: dict) -> None:
    """Refresh due repos of one kind, best first, until the call budget is spent."""
    from shelf.refresh.scan import compare
    from shelf.refresh.http import RateLimitBudgetExceeded

    now = datetime.now(UTC)
    await rescore_if_stale(catalog, now)
    lo, hi = catalog.intervals[kind]
    queue = await due(kind, now, 500, longest=hi)
    http = github.http
    limit = http.limits.get("graphql")
    if (
        not queue
        and limit is not None
        and 0 < limit.reset_at - now.timestamp() < 3600
        and budget > 0
    ):
        # Plenty left just before the reset: refresh what would be due in the next 12 hours.
        queue = await due(kind, now, 500, longest=hi, ahead=timedelta(hours=12))
        # Respect quiet-refresh backoff even when GitHub has spare budget.
        queue = [
            state for state in queue
            if not state.quiet_refreshes or (
                (library := catalog.libraries.get(state.repository_id)) is not None
                and state.interval_hours == refresh_interval(
                    catalog, library, state.standing, state.pinned_hours, 0
                )
            )
        ]
        if queue:
            await runlog.add(f"Pulling {len(queue)} repos forward while GitHub's limit has room.", "detail")
    run.total = 0
    spent = 0
    for state in queue:
        if spent >= budget:
            await runlog.add(f"Stopped at the call budget ({budget}); the rest stay due.", "detail")
            break
        library = catalog.libraries.get(state.repository_id)
        if library is None:
            continue
        run.total += 1
        before_calls = http.calls
        refresh_started = datetime.now(UTC)
        try:
            result = await github.refresh(library, slim=state.slim)
        except RateLimitBudgetExceeded:
            run.total -= 1
            await runlog.add("GitHub's rate limit was reached; the rest stay due.", "warn")
            break
        except Exception as exc:
            run.failed += 1
            log.warning("Refresh of %s failed: %s", library.repository, exc)
            await runlog.add(f"{library.repository} failed: {type(exc).__name__} {exc}".strip(), "warn")
            await postpone(state.repository_id, 1)
            spent += http.calls - before_calls
            continue
        calls = http.calls - before_calls
        spent += calls
        if result is None:
            run.gone.append(library.repository)
            await runlog.add(
                f"{library.repository} is gone from GitHub (deleted, made private or renamed away).",
                "warn",
            )
            await postpone(state.repository_id, hi)
            continue
        meaningful_change = compare(library, result, run)
        health_before[result.id] = library.health_snapshot
        catalog.libraries[result.id] = result
        # Checkpoint progress for crash recovery. The scan's final save_catalog
        # publishes one revision so readers need only rescore once per batch.
        await database.save_library(result, defer_revision=True)
        run.refreshed += 1
        await mark_refreshed(
            catalog, result, datetime.now(UTC), calls,
            meaningful_change=meaningful_change, refresh_started=refresh_started,
        )
        if hasattr(http, "flush_usage"):
            await http.flush_usage()
    await runlog.add(
        f"Refreshed {run.refreshed} of {run.total} due {kind} repos with {spent} GitHub calls."
        + (f" {run.failed} failed." if run.failed else "")
    )


STARS_QUERY_SIZE = 100


async def stars_pass(github, catalog: Catalog, runlog) -> int:
    """Stars, last push and archived for every repo, 100 per GraphQL query."""
    libraries = list(catalog.libraries.values())
    updated = 0
    archived_changed = False
    for start in range(0, len(libraries), STARS_QUERY_SIZE):
        chunk = libraries[start : start + STARS_QUERY_SIZE]
        parts = []
        for index, lib in enumerate(chunk):
            owner, name = lib.repository.split("/", 1)
            parts.append(
                f"r{index}: repository(owner: {msgspec.json.encode(owner).decode()},"
                f" name: {msgspec.json.encode(name).decode()})"
                " { databaseId stargazerCount pushedAt isArchived }"
            )
        query = "query { " + " ".join(parts) + " }"
        async with github.http.request(
            "POST", "/graphql", headers=github.http.authorization, json={"query": query}
        ) as response:
            payload = await response.json(content_type=None)
        data = (payload or {}).get("data") or {}
        for index, lib in enumerate(chunk):
            repo = data.get(f"r{index}")
            if not repo or repo.get("databaseId") != lib.id:
                await runlog.add(f"{lib.repository}: not found by the stars pass.", "warn")
                continue
            lib.stars = repo["stargazerCount"]
            lib.pushed = repo["pushedAt"] or lib.pushed
            if lib.archived != repo["isArchived"]:
                lib.archived = repo["isArchived"]
                archived_changed = True
            updated += 1
    await runlog.add(f"Updated stars for {updated} repos.")
    if archived_changed:
        await rescore(catalog)
    return updated
