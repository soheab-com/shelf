"""Numbers behind the admin tabs: overview, refresh table, stats."""

from __future__ import annotations

import time
from collections import Counter
from collections.abc import Callable, Mapping
from datetime import UTC, datetime, timedelta
from typing import Literal

import msgspec

from shelf.catalog.priority import KINDS, kind_of
from shelf.catalog.store import run_log, running_scan
from shelf.refresh import ratelimits, refresher
from shelf.refresh.scan import is_dev_mode
from shelf.refresh.scheduler import next_runs
from shelf.db.database import database
from shelf.models import Catalog, ScanRun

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
STATES = {"due": "Due now", "overdue": "Overdue", "pinned": "Own interval", "slim": "Stored slim", "archived": "Archived", "hidden": "Hidden from Shelf"}
STARS = {"10": "10 stars or more", "100": "100 or more", "1000": "1,000 or more", "10000": "10,000 or more"}
SORTS = {"score": "Highest score", "stars": "Most stars", "next": "Next refresh", "last": "Longest ago", "calls": "Most GitHub calls", "name": "Name"}
# What a run did: how it is called, and whether it did.
RESULTS: dict[str, tuple[str, Callable[[ScanRun], object]]] = {
    "updated": ("Changed something", lambda run: run.updated or run.added or run.gone),
    "added": ("Found new repositories", lambda run: run.added),
    "released": ("Saw a release", lambda run: run.new_releases),
    "failed": ("Had failures", lambda run: run.failed),
    "gone": ("Lost repositories", lambda run: run.gone),
}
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
    language: str
    stars: int
    calls: int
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


def languages(catalog: Catalog) -> list[tuple[str, int]]:
    """Every language with how many repositories use it, the most used first."""
    return Counter(library.language for library in catalog.libraries.values() if library.language).most_common()


async def refresh_rows(
    catalog: Catalog, filters: Mapping[str, str], *, offset: int = 0, size: int = 50
) -> tuple[list[RefreshRow], int]:
    q, kind, language, state = (filters[key] for key in ("q", "kind", "language", "state"))
    stars, hidden = int(filters["stars"] or 0), set(catalog.excluded)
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
        if lib.stars < stars or language and lib.language != language:
            continue
        if state == "hidden" and item.repository_id not in hidden:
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
                language=lib.language or "",
                stars=lib.stars,
                calls=item.last_calls,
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
        "stars": lambda row: -row.stars,
        "calls": lambda row: -row.calls,
        "next": lambda row: row.next_raw,
        "last": lambda row: row.last_raw,
        "name": lambda row: row.repository.casefold(),
    }
    rows.sort(key=keys[filters["sort"]])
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
