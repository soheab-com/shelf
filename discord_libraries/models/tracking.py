"""Models for Discord Library Development Tracking (lib-tracking.discord.aitsys.dev)."""

from __future__ import annotations

from enum import StrEnum

import msgspec


class Status(StrEnum):
    NOT_STARTED = "NotStarted"
    """Closed without merging, or no PR/release."""
    IN_PROGRESS = "InProgress"
    """Open PR, draft, not yet merged."""
    IN_REVIEW = "InReview"
    """Open PR, under review (not a draft)."""
    READY_FOR_RELEASE = "ReadyForRelease"
    """Merged, with no release recorded yet."""
    RELEASED = "Released"
    """Release recorded, with no newer PR."""

    @property
    def label(self) -> str:
        return {
            Status.NOT_STARTED: "Not started",
            Status.IN_PROGRESS: "In progress",
            Status.IN_REVIEW: "In review",
            Status.READY_FOR_RELEASE: "Ready for release",
            Status.RELEASED: "Released",
        }[self]

    @property
    def tone(self) -> str:
        return {
            Status.NOT_STARTED: "muted",
            Status.IN_PROGRESS: "progress",
            Status.IN_REVIEW: "warn",
            Status.READY_FOR_RELEASE: "accent",
            Status.RELEASED: "good",
        }[self]

    @property
    def rank(self) -> int:
        return {
            Status.RELEASED: 0,
            Status.READY_FOR_RELEASE: 1,
            Status.IN_REVIEW: 2,
            Status.IN_PROGRESS: 3,
            Status.NOT_STARTED: 4,
        }[self]


STATUS_ORDER: tuple[Status, ...] = (
    Status.RELEASED,
    Status.READY_FOR_RELEASE,
    Status.IN_REVIEW,
    Status.IN_PROGRESS,
    Status.NOT_STARTED,
)


class Feature(msgspec.Struct, rename="camel", frozen=True, omit_defaults=True):
    key: str
    title: str
    description: str | None = None
    category: str | None = None
    discord_release_date: str | None = None
    library_count: int = 0


class FeaturesResponse(msgspec.Struct, rename="camel", frozen=True):
    features: list[Feature]
    feature_count: int
    library_count: int
    implementation_count: int


class StatsStatusCount(msgspec.Struct, frozen=True):
    name: Status
    count: int


class StatsLanguageBreakdown(msgspec.Struct, rename="camel", frozen=True):
    language: str
    status_counts: dict[Status, int]


class StatsResponse(msgspec.Struct, rename="camel", frozen=True):
    key: str
    status_counts: list[StatsStatusCount]
    language_breakdown: list[StatsLanguageBreakdown]


class TrackerPullRequest(msgspec.Struct, frozen=True):
    url: str
    number: int | None = None


class TrackerLibrary(msgspec.Struct, rename="camel", frozen=True, omit_defaults=True):
    name: str
    language: str
    status: Status = Status.NOT_STARTED
    repository_url: str | None = None
    version: str | None = None
    pull_request: TrackerPullRequest | str | None = None
    pull_requests: TrackerPullRequest | str | None = None
    commit_url: str | None = None

    @property
    def resolved_pull_request(self) -> TrackerPullRequest | None:
        raw = self.pull_request if self.pull_request is not None else self.pull_requests
        if isinstance(raw, TrackerPullRequest):
            return raw
        if isinstance(raw, str) and raw.strip():
            url = raw.strip()
            tail = url.rstrip("/").rsplit("/", 1)[-1]
            number = int(tail) if tail.isdecimal() else None
            return TrackerPullRequest(url=url, number=number)
        return None


class TrackerResponse(msgspec.Struct, rename="camel", frozen=True, omit_defaults=True):
    key: str
    title: str
    description: str | None = None
    category: str | None = None
    libraries: list[TrackerLibrary] = msgspec.field(default_factory=list)


class FeatureStatusBucket(msgspec.Struct, frozen=True):
    status: Status
    count: int
    percent: float


class FeatureLanguageStat(msgspec.Struct, frozen=True):
    language: str
    total: int
    released: int
    ready: int
    in_review: int
    in_progress: int
    not_started: int
    released_percent: float
    ready_percent: float
    in_review_percent: float
    in_progress_percent: float
    not_started_percent: float


class FeaturePeer(msgspec.Struct, frozen=True, omit_defaults=True):
    name: str
    status: Status
    repository: str | None = None
    repository_url: str | None = None
    version: str | None = None
    pull_request: TrackerPullRequest | None = None


class FeatureAdoption(msgspec.Struct, frozen=True):
    total_libraries: int
    status_buckets: tuple[FeatureStatusBucket, ...]
    released_count: int
    active_count: int
    released_percent: float
    active_percent: float
    languages: tuple[FeatureLanguageStat, ...]
    peers_by_language: dict[str, tuple[FeaturePeer, ...]]


class LibraryFeatureStatus(
    msgspec.Struct, frozen=True, kw_only=True, omit_defaults=True
):
    key: str
    title: str
    status: Status
    tracker_url: str
    description: str | None = None
    category: str | None = None
    discord_release_date: str | None = None
    version: str | None = None
    pull_request: TrackerPullRequest | None = None
    commit_url: str | None = None
    library_language: str | None = None
    adoption: FeatureAdoption | None = None
