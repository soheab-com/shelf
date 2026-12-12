"""Catalog state, scan run, and change models."""

from __future__ import annotations

from datetime import UTC, datetime

import msgspec

from shelf.models.library import Library


class Change(msgspec.Struct, omit_defaults=True):
    """One library's changes in a refresh, in plain words (for the public "What's new")."""

    id: int
    repository: str
    name: str
    items: list[str] = msgspec.field(default_factory=list)
    release: str | None = None
    health: list[str] = msgspec.field(default_factory=list)


class ScanRun(msgspec.Struct, omit_defaults=True):
    """What one refresh or discovery run did, for the owner's history in Settings."""

    action: str
    trigger: str
    started: str
    finished: str | None = None
    total: int = 0
    refreshed: int = 0
    failed: int = 0
    added: list[str] = msgspec.field(default_factory=list)
    gone: list[str] = msgspec.field(default_factory=list)
    updated: int = 0
    new_commits: int = 0
    new_releases: list[str] = msgspec.field(default_factory=list)
    star_change: int = 0
    message: str | None = None
    library: int = 0
    changes: list[Change] = msgspec.field(default_factory=list)


DEFAULT_POPULAR_MIN_STARS = 100


DEFAULT_INTERVALS: dict[str, list[float]] = {
    "library": [6, 72],
    "addon": [168, 504],
    "fork": [336, 720],
}
DEFAULT_WEIGHTS: dict[str, float] = {
    "views": 25,
    "position": 15,
    "stars": 10,
    "health": 10,
    "reviews": 8,
    "push": 12,
    "release": 8,
    "changes": 6,
    "open_items": 6,
}


class Catalog(msgspec.Struct, omit_defaults=True):
    libraries: dict[int, Library] = msgspec.field(default_factory=dict)
    edits: dict[int, dict[str, str]] = msgspec.field(default_factory=dict)
    discovery_page: int = 1
    message: str | None = None
    updated: str | None = None
    excluded: list[int] = msgspec.field(default_factory=list)
    refresh_hours: int = 12
    discover_days: int = 7
    popular_min_stars: int = DEFAULT_POPULAR_MIN_STARS
    paused: bool = False
    # Restarting the schedule counts its waits from this moment instead of the last run.
    schedule_anchor: str | None = None
    history: list[ScanRun] = msgspec.field(default_factory=list)
    feature_refresh_hours: int = 12
    last_feature_refresh: str | None = None
    # Dynamic refresh: "score", "groups" or "on_demand".
    refresh_mode: str = "score"
    # Shortest and longest interval in hours per kind.
    intervals: dict[str, list[float]] = msgspec.field(default_factory=lambda: dict(DEFAULT_INTERVALS))
    # -1 means archived repos are refreshed only by hand.
    archived_hours: float = -1
    slim_below: float = 35
    reserve_share: float = 0.1
    weights: dict[str, float] = msgspec.field(default_factory=lambda: dict(DEFAULT_WEIGHTS))
    last_stars_pass: str | None = None
    # When each action last started; history keeps only the latest runs.
    last_runs: dict[str, str] = msgspec.field(default_factory=dict)
    # What visitors see about refresh timing: "off", "basic" or "full".
    public_refresh: str = "off"
    # Refresh requests from visitors.
    auto_approve: bool = True
    request_floor_hours: float = 6
    requests_per_person: int = 5
    requests_per_day: int = 50

    def add_manually(self, library: Library) -> None:
        if library.id not in self.libraries:
            library.manually_added = datetime.now(UTC).isoformat()
            self.libraries[library.id] = library
