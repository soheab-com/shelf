"""Numbers behind the admin tabs: overview, refresh table, stats."""

from __future__ import annotations

import os
import statistics
import time
from datetime import UTC, datetime, timedelta
from typing import Literal

import msgspec

from shelf.catalog.priority import KINDS, kind_of
from shelf.catalog.store import run_log, running_scan
from shelf.refresh import ratelimits, refresher
from shelf.refresh.scan import is_dev_mode
from shelf.refresh.scheduler import next_runs
from shelf.db.database import database
from shelf.models import Catalog

KIND_LABELS = {"library": "Library", "addon": "Add-on", "fork": "Fork"}
SIGNAL_LABELS = {
    "views": "Views (30 days)",
    "position": "Overview position",
    "stars": "Stars",
    "health": "Health",
    "reviews": "Reviews",
    "push": "Last push",
    "release": "Last release",
    "changes": "Changed lately",
    "open_items": "Open suggestions",
}
State = Literal["", "due", "overdue", "slim", "archived", "pinned"]
Sort = Literal["score", "next", "last", "name"]
# What the schedule can be set to, in hours.
HOUR_CHOICES = (1, 3, 6, 12, 24, 36, 48, 72, 120, 168, 240, 336, 504, 720, 1080, 1440, 2160)
NEXT_LABELS = {
    "refresh-due:library": "Libraries",
    "refresh-due:addon": "Add-ons",
    "refresh-due:fork": "Forks",
    "stars": "Daily stars update",
    "refresh-features": "Discord features",
    "discover": "Discovery of new libraries",
}


class Gauge(msgspec.Struct):
    label: str
    limit: int
    remaining: int
    share: int
    reserve: int
    low: bool
    reset: str
    reset_clock: str


class Overview(msgspec.Struct):
    due_now: int
    refreshed_today: int
    total: int
    gauges: list[Gauge]
    calls_today: list[tuple[str, int]]


class NextRun(msgspec.Struct):
    label: str
    at: str
    """Empty when its time has come and it waits for the scheduler."""


class Status(msgspec.Struct):
    """How the scheduler is doing, in the words the owner reads."""

    state: Literal["running", "paused", "off", "waiting", "active"]
    title: str
    note: str = ""
    started: str = ""
    lines: list[dict[str, str]] = []
    next: list[NextRun] = []


class RefreshRow(msgspec.Struct):
    id: int
    repository: str
    kind: str
    score: float
    standing: float
    interval: str
    pin: str
    """The value of its choice in the list: "score", "manual" or a number of hours."""
    last: str
    last_raw: str
    next: str
    next_raw: str
    slim: bool
    overdue: bool


class SignalPoints(msgspec.Struct):
    label: str
    points: float
    share: int


class RepoBox(msgspec.Struct):
    score: int
    kind: str
    top: int
    signals: list[SignalPoints]
    interval: str
    interval_hours: float | None
    pinned_hours: float | None
    last: str
    last_calls: int
    next: str
    stored: str
    requests: int
    approved: int
    public: str = "off"
    pin_label: str | None = None


class CallerRow(msgspec.Struct):
    caller: str
    calls: int
    share: float
    per_repo: str


class TableRow(msgspec.Struct):
    name: str
    rows: int
    size: int
    growth: int | None


class Stats(msgspec.Struct):
    size: int
    size_week_ago: int
    slim: int
    total: int
    calls_today: int
    calls_week_avg: int
    median_age: int | None
    median_top_age: int | None
    sizes: list[tuple[str, int]]
    daily_calls: list[tuple[str, int]]
    callers: list[CallerRow]
    tables: list[TableRow]
    views_total: int
    top_views: list[tuple[str, int]]


RUN_NAMES = {
    "health": "Health assessment",
    "auto": "Automatic update",
    "refresh-all": "Refresh all",
    "refresh-features": "Discord feature refresh",
    "refresh": "Refresh",
    "discover": "Discovery",
    "discover-popular": "Popular discovery",
    "refresh-due:library": "Library refresh",
    "refresh-due:addon": "Add-on refresh",
    "refresh-due:fork": "Fork refresh",
    "stars": "Daily stars update",
}
CALLERS = {
    "libraries": "Libraries runner",
    "stars": "Daily stars pass",
    "addons": "Add-ons runner",
    "forks": "Forks runner",
    "discovery": "Discovery",
    "requests": "Requests",
    "manual": "Manual",
}


def hours_text(hours: float | None) -> str:
    if hours is None:
        return "Manual"
    if hours < 48:
        return f"{hours:.0f} h"
    return f"{hours / 24:.0f} days"


def hours_name(hours: float) -> str:
    """The same for a choice in a list: "6 hours", "1 day" or "3 weeks"."""
    for unit, size in (("week", 168), ("day", 24)):
        if hours >= size and not hours % size:
            count = round(hours / size)
            return f"{count} {unit}{'' if count == 1 else 's'}"
    return f"{hours:g} hour{'' if hours == 1 else 's'}"


def kind_counts(catalog: Catalog) -> dict[str, int]:
    kinds = [kind_of(lib) for lib in catalog.libraries.values()]
    return {kind: kinds.count(kind) for kind in KINDS}


def by_week(days: list[tuple[str, int]]) -> list[tuple[str, int]]:
    """A year of days is too many bars to tell apart. The newest week is always whole."""
    skipped = len(days) % 7
    return [
        (days[i][0], sum(count for _, count in days[i : i + 7]))
        for i in range(skipped, len(days), 7)
    ]


async def status(catalog: Catalog, busy: bool) -> Status:
    if busy:
        run = await running_scan()
        name = RUN_NAMES.get(run["action"], run["action"]) if run else "An update"
        started = run["started"] if run else ""
        waiting = (catalog.message or "").startswith("GitHub rate limit paused")
        return Status(
            state="running",
            title=f"{name} is running",
            note=catalog.message or "" if waiting else "",
            started=started,
            lines=(await run_log(started))[-5:] if started else [],
        )
    if is_dev_mode():
        return Status(
            state="off", title="Scheduled runs are off here",
            note="This copy of Shelf runs in dev mode. It never refreshes from GitHub by itself.",
        )
    if catalog.paused:
        return Status(state="paused", title="Scheduled runs are paused", note="Nothing is refreshed until you resume.")
    current = datetime.now(UTC).isoformat()
    upcoming = sorted(
        (NextRun(label=NEXT_LABELS[key], at=at if at > current else "") for key, at in next_runs(catalog).items()),
        key=lambda run: run.at,
    )
    if any(gauge.low for gauge in gauges(await ratelimits.snapshot(database), catalog.reserve_share)):
        return Status(
            state="waiting", title="Waiting for GitHub",
            note="Scheduled runs and automatic approval wait until a GitHub limit is above the reserve again.",
            next=upcoming,
        )
    return Status(state="active", title="Everything runs on schedule", next=upcoming)


def ago_text(stamp: str | None, now: datetime) -> str:
    if not stamp:
        return "never"
    seconds = (now - datetime.fromisoformat(stamp)).total_seconds()
    if seconds < 3600:
        return f"{max(1, round(seconds / 60))} min ago"
    if seconds < 48 * 3600:
        return f"{round(seconds / 3600)} h ago"
    return f"{round(seconds / 86400)} days ago"


def until_text(stamp: str | None, now: datetime) -> str:
    if not stamp:
        return "—"
    seconds = (datetime.fromisoformat(stamp) - now).total_seconds()
    if seconds <= 0:
        return "now"
    if seconds < 3600:
        return f"in {max(1, round(seconds / 60))} min"
    if seconds < 48 * 3600:
        return f"in {round(seconds / 3600)} h"
    return f"in {round(seconds / 86400)} days"


def gauges(limits: dict[str, ratelimits.Limit], reserve_share: float) -> list[Gauge]:
    now = time.time()
    rows = []
    for bucket, label in (("core", "REST"), ("graphql", "GraphQL"), ("search", "Search")):
        limit = limits.get(bucket)
        if limit is None:
            continue
        reset = max(0, limit.reset_at - now)
        remaining = limit.limit if reset == 0 else limit.remaining
        rows.append(
            Gauge(
                label=label,
                limit=limit.limit,
                remaining=remaining,
                share=round(100 * remaining / max(1, limit.limit)),
                reserve=round(100 * reserve_share),
                low=reset > 0 and ratelimits.below_reserve(limit, reserve_share),
                reset="now" if reset == 0 else f"{round(reset / 60)} min" if reset >= 60 else f"{round(reset)} s",
                reset_clock=datetime.fromtimestamp(limit.reset_at, UTC).strftime("%H:%M"),
            )
        )
    return rows


async def calls_by_hour(day: str) -> list[tuple[str, int]]:
    async with database.catalog_transaction() as conn:
        rows = dict(
            await conn.fetchall(
                "SELECT substr(hour, 12, 2), sum(calls) FROM api_calls WHERE hour LIKE ? GROUP BY 1",
                (day + "T%",),
            )
        )
    return [(f"{h:02d}:00", rows.get(f"{h:02d}", 0)) for h in range(24)]


async def calls_by_day(days: int, now: datetime) -> list[tuple[str, int]]:
    start = (now - timedelta(days=days - 1)).date()
    async with database.catalog_transaction() as conn:
        rows = dict(
            await conn.fetchall(
                "SELECT substr(hour, 1, 10), sum(calls) FROM api_calls WHERE hour >= ? GROUP BY 1",
                (start.isoformat(),),
            )
        )
    return [
        ((start + timedelta(days=i)).isoformat(), rows.get((start + timedelta(days=i)).isoformat(), 0))
        for i in range(days)
    ]


async def calls_by_caller(days: int, now: datetime) -> list[CallerRow]:
    since = (now - timedelta(days=days)).strftime("%Y-%m-%dT%H")
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall(
            "SELECT caller, sum(calls) FROM api_calls WHERE hour >= ? GROUP BY caller ORDER BY 2 DESC",
            (since,),
        )
        refreshed = dict(
            await conn.fetchall(
                "SELECT kind, count(*) FROM refresh_state WHERE last_refreshed >= ? GROUP BY kind",
                ((now - timedelta(days=days)).isoformat(),),
            )
        )
    total = sum(row[1] for row in rows) or 1
    per_kind = {"libraries": "library", "addons": "addon", "forks": "fork"}
    return [
        CallerRow(
            caller=CALLERS.get(caller, caller),
            calls=calls,
            share=round(100 * calls / total, 1),
            per_repo=(
                f"{calls / refreshed[per_kind[caller]]:.1f}"
                if caller in per_kind and refreshed.get(per_kind[caller])
                else "—"
            ),
        )
        for caller, calls in rows
    ]


async def overview(catalog: Catalog) -> Overview:
    now = datetime.now(UTC)
    states = await refresher.load_states()
    due_now = sum(
        1
        for state in states.values()
        if state.next_due and state.interval_hours is not None and state.next_due <= now.isoformat()
    )
    today = now.date().isoformat()
    refreshed_today = sum(1 for state in states.values() if (state.last_refreshed or "") >= today)
    limits = await ratelimits.snapshot(database)
    return Overview(
        due_now=due_now,
        refreshed_today=refreshed_today,
        total=len(catalog.libraries),
        gauges=gauges(limits, catalog.reserve_share),
        calls_today=await calls_by_hour(today),
    )


async def refresh_rows(
    catalog: Catalog,
    *,
    kind: str = "",
    state: State = "",
    q: str = "",
    sort: Sort = "score",
    offset: int = 0,
    size: int = 50,
) -> tuple[list[RefreshRow], int]:
    now = datetime.now(UTC)
    rows = []
    for item in (await refresher.load_states()).values():
        lib = catalog.libraries.get(item.repository_id)
        if lib is None:
            continue
        if kind and item.kind != kind:
            continue
        if q and q.casefold() not in lib.repository.casefold():
            continue
        due = bool(item.next_due and item.interval_hours is not None and item.next_due <= now.isoformat())
        longest = catalog.intervals[item.kind][1]
        overdue = bool(
            item.last_refreshed
            and now - datetime.fromisoformat(item.last_refreshed) > timedelta(hours=longest)
        )
        if state == "due" and not due:
            continue
        if state == "overdue" and not overdue:
            continue
        if state == "slim" and not item.slim:
            continue
        if state == "archived" and not lib.archived:
            continue
        if state == "pinned" and item.pinned_hours is None:
            continue
        rows.append(
            RefreshRow(
                id=item.repository_id,
                repository=lib.repository,
                kind=KIND_LABELS.get(item.kind, item.kind),
                score=item.score,
                standing=item.standing,
                interval=hours_text(item.interval_hours),
                pin=(
                    "score" if item.pinned_hours is None
                    else "manual" if item.pinned_hours < 0
                    else str(round(item.pinned_hours))
                ),
                last=ago_text(item.last_refreshed, now),
                last_raw=item.last_refreshed or "",
                next="—" if item.interval_hours is None else until_text(item.next_due, now),
                next_raw=item.next_due or "9999",
                slim=item.slim,
                overdue=overdue,
            )
        )
    keys = {
        "score": lambda row: -row.score,
        "next": lambda row: row.next_raw,
        "last": lambda row: row.last_raw,
        "name": lambda row: row.repository.casefold(),
    }
    rows.sort(key=keys.get(sort, keys["score"]))
    return rows[offset : offset + size], len(rows)


async def repo_box(catalog: Catalog, library: int) -> RepoBox | None:
    """The per-repo refresh details for the library page."""
    from shelf.refresh import user_requests as refresh_requests

    item = await refresher.get(library)
    lib = catalog.libraries.get(library)
    if item is None or lib is None:
        return None
    now = datetime.now(UTC)
    states = await refresher.load_states()
    same = sorted((s.score for s in states.values() if s.kind == item.kind), reverse=True)
    rank = same.index(item.score) + 1 if item.score in same else len(same)
    top = max(1, round(100 * rank / max(1, len(same))))
    async with database.catalog_transaction() as conn:
        row = await conn.fetchone("SELECT length(metadata) FROM repositories WHERE id = ?", (library,))
    requests, approved = await refresh_requests.for_library(library)
    weights = catalog.weights
    return RepoBox(
        score=round(item.score),
        kind=KIND_LABELS.get(item.kind, item.kind),
        top=top,
        signals=[
            SignalPoints(
                label=SIGNAL_LABELS.get(name, name),
                points=round(points, 1),
                share=round(100 * points / max(0.01, 100 * weights.get(name, 0) / max(1, sum(weights.values())))),
            )
            for name, points in item.signals.items()
        ],
        interval=hours_text(item.interval_hours),
        interval_hours=item.interval_hours,
        pinned_hours=item.pinned_hours,
        last=ago_text(item.last_refreshed, now),
        last_calls=item.last_calls,
        next="only by hand" if item.interval_hours is None else until_text(item.next_due, now),
        stored=("Slim" if item.slim else "Full") + f" · {round((row[0] if row else 0) / 1024)} KB",
        requests=requests,
        approved=approved,
        public=catalog.public_refresh,
        pin_label=(
            None if item.pinned_hours is None
            else "only by hand" if item.pinned_hours < 0
            else hours_text(item.pinned_hours)
        ),
    )


async def table_stats() -> list[TableRow]:
    async with database.catalog_transaction() as conn:
        sizes = await conn.fetchall(
            "SELECT name, sum(pgsize) FROM dbstat WHERE name NOT LIKE 'sqlite_%' GROUP BY name"
        )
        names = {
            row[0]
            for row in await conn.fetchall("SELECT name FROM sqlite_master WHERE type = 'table'")
        }
        rows = []
        week = await conn.fetchone(
            "SELECT tables FROM db_sizes WHERE day <= ? ORDER BY day DESC LIMIT 1",
            ((datetime.now(UTC) - timedelta(days=7)).date().isoformat(),),
        )
        before = msgspec.json.decode(week[0], type=dict[str, int]) if week else {}
        for name, size in sorted(sizes, key=lambda row: -row[1]):
            if name not in names:
                continue
            count = (await conn.fetchone(f'SELECT count(*) FROM "{name}"'))[0]
            rows.append(
                TableRow(
                    name=name,
                    rows=count,
                    size=size,
                    growth=size - before[name] if name in before else None,
                )
            )
    return rows


async def record_size(now: datetime | None = None) -> None:
    """Store today's database size once a day."""
    now = now or datetime.now(UTC)
    day = now.date().isoformat()
    async with database.catalog_transaction() as conn:
        if await conn.fetchone("SELECT 1 FROM db_sizes WHERE day = ?", (day,)):
            return
        sizes = dict(
            await conn.fetchall(
                "SELECT name, sum(pgsize) FROM dbstat WHERE name NOT LIKE 'sqlite_%' GROUP BY name"
            )
        )
    size = os.path.getsize(database.catalog_path)
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT OR IGNORE INTO db_sizes VALUES (?, ?, ?)",
            (day, size, msgspec.json.encode(sizes).decode()),
        )


async def sizes_by_day(days: int, now: datetime) -> list[tuple[str, int]]:
    start = (now - timedelta(days=days - 1)).date()
    async with database.catalog_transaction() as conn:
        rows = dict(
            await conn.fetchall("SELECT day, bytes FROM db_sizes WHERE day >= ?", (start.isoformat(),))
        )
    return [((start + timedelta(days=i)).isoformat(), rows.get((start + timedelta(days=i)).isoformat(), 0)) for i in range(days)]


async def stats(catalog: Catalog) -> Stats:
    from shelf.web import feedback

    now = datetime.now(UTC)
    await record_size(now)
    states = await refresher.load_states()
    ages = [
        (now - datetime.fromisoformat(s.last_refreshed)).total_seconds() / 3600
        for s in states.values()
        if s.last_refreshed
    ]
    top = sorted(states.values(), key=lambda s: -s.score)[:50]
    top_ages = [
        (now - datetime.fromisoformat(s.last_refreshed)).total_seconds() / 3600
        for s in top
        if s.last_refreshed
    ]
    daily = await calls_by_day(30, now)
    today_calls = daily[-1][1]
    week = [count for _, count in daily[-8:-1]]
    sizes = await sizes_by_day(30, now)
    week_ago = next((size for day, size in sizes[:-6] if size), 0)
    try:
        views, _ = await feedback.health_inputs(True, False)
    except Exception:
        views = {}
    top_views = sorted(views.items(), key=lambda item: -item[1])[:5]
    return Stats(
        size=os.path.getsize(database.catalog_path),
        size_week_ago=week_ago,
        slim=sum(1 for s in states.values() if s.slim),
        total=len(states),
        calls_today=today_calls,
        calls_week_avg=round(sum(week) / len(week)) if week else 0,
        median_age=round(statistics.median(ages)) if ages else None,
        median_top_age=round(statistics.median(top_ages)) if top_ages else None,
        sizes=sizes,
        daily_calls=daily,
        callers=await calls_by_caller(7, now),
        tables=await table_stats(),
        views_total=sum(views.values()),
        top_views=[
            (catalog.libraries[key].name if key in catalog.libraries else str(key), count)
            for key, count in top_views
        ],
    )
