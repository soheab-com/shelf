"""Client and cache for Discord Library Development Tracking (lib-tracking.discord.aitsys.dev)."""

from __future__ import annotations

import asyncio
import logging
import re
from collections import Counter, defaultdict
from datetime import UTC, datetime
from urllib.parse import quote, urljoin

import msgspec

from .database import database
from .http import HTTPClient
from .models import (
    STATUS_ORDER,
    Feature,
    FeatureAdoption,
    FeatureLanguageStat,
    FeaturePeer,
    FeaturesResponse,
    FeatureStatusBucket,
    LibraryFeatureStatus,
    StatsLanguageBreakdown,
    StatsResponse,
    StatsStatusCount,
    Status,
    TrackerLibrary,
    TrackerMedia,
    TrackerPullRequest,
    TrackerReference,
    TrackerResponse,
)

log = logging.getLogger(__name__)

BASE_URL: str = "https://lib-tracking.discord.aitsys.dev"
SOURCE_REPO_URL: str = (
    "https://github.com/Aiko-IT-Systems/AITSYS.Discord.LibraryDevelopmentTracking"
)
SOURCE_NAME: str = "Discord Library Development Tracking"
SOURCE_CREDIT: str = "Aiko IT Systems (AITSYS)"

_GITHUB_URL_RE = re.compile(
    r"(?:https?://)?(?:www\.)?github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?$",
    re.I,
)


def normalize_repository(url_or_name: str) -> str:
    match = _GITHUB_URL_RE.match(url_or_name.strip())
    if match:
        return match.group(1).casefold()
    return url_or_name.strip().strip("/").casefold()


def _clean_version(raw: str | None) -> str | None:
    version = (raw or "").strip() or None
    if version and version.casefold() == "unspecified":
        return None
    return version


def _resolve_url(base_url: str, raw_url: str) -> str:
    url = raw_url.strip()
    if not url:
        return ""
    return urljoin(f"{base_url.rstrip('/')}/", url)


def _normalize_references(
    references: list[TrackerReference],
) -> tuple[TrackerReference, ...]:
    items: list[TrackerReference] = []
    for ref in references:
        url = (ref.url or "").strip()
        if not url:
            continue
        items.append(TrackerReference(kind=(ref.kind or "").strip(), url=url))
    return tuple(items)


def _normalize_media(
    base_url: str, media: list[TrackerMedia]
) -> tuple[TrackerMedia, ...]:
    items: list[TrackerMedia] = []
    for item in media:
        url = _resolve_url(base_url, item.url or "")
        if not url:
            continue
        items.append(
            TrackerMedia(
                id=(item.id or "").strip(),
                url=url,
                content_type=(item.content_type or "").strip() or None,
                type=(item.type or "").strip() or None,
                description=(item.description or "").strip() or None,
            )
        )
    return tuple(items)


def _pct(count: int, total: int) -> float:
    return round((count / total) * 100, 1) if total > 0 else 0.0


def _build_adoption(libraries: list[TrackerLibrary]) -> FeatureAdoption:
    total = len(libraries)
    counts: Counter[Status] = Counter(lib.status for lib in libraries)
    buckets = tuple(
        FeatureStatusBucket(
            status=status, count=counts[status], percent=_pct(counts[status], total)
        )
        for status in STATUS_ORDER
    )
    released_count = counts[Status.RELEASED]
    active_count = total - counts[Status.NOT_STARTED]

    by_lang: dict[str, list[TrackerLibrary]] = defaultdict(list)
    for lib in libraries:
        lang = (lib.language or "").strip() or "Other"
        by_lang[lang].append(lib)

    language_stats: list[FeatureLanguageStat] = []
    peers_by_language: dict[str, tuple[FeaturePeer, ...]] = {}
    for lang, members in by_lang.items():
        lang_total = len(members)
        lang_counts: Counter[Status] = Counter(item.status for item in members)
        language_stats.append(
            FeatureLanguageStat(
                language=lang,
                total=lang_total,
                released=lang_counts[Status.RELEASED],
                ready=lang_counts[Status.READY_FOR_RELEASE],
                in_review=lang_counts[Status.IN_REVIEW],
                in_progress=lang_counts[Status.IN_PROGRESS],
                not_started=lang_counts[Status.NOT_STARTED],
                released_percent=_pct(lang_counts[Status.RELEASED], lang_total),
                ready_percent=_pct(lang_counts[Status.READY_FOR_RELEASE], lang_total),
                in_review_percent=_pct(lang_counts[Status.IN_REVIEW], lang_total),
                in_progress_percent=_pct(lang_counts[Status.IN_PROGRESS], lang_total),
                not_started_percent=_pct(lang_counts[Status.NOT_STARTED], lang_total),
            )
        )
        sorted_members = sorted(
            members, key=lambda item: (item.status.rank, item.name.casefold())
        )
        peers_by_language[lang] = tuple(
            FeaturePeer(
                name=item.name,
                status=item.status,
                repository=normalize_repository(item.repository_url)
                if item.repository_url
                else None,
                repository_url=item.repository_url,
                version=_clean_version(item.version),
                pull_request=item.resolved_pull_request,
            )
            for item in sorted_members
        )

    language_stats.sort(
        key=lambda item: (-item.total, -item.released, item.language.casefold())
    )
    return FeatureAdoption(
        total_libraries=total,
        status_buckets=buckets,
        released_count=released_count,
        active_count=active_count,
        released_percent=_pct(released_count, total),
        active_percent=_pct(active_count, total),
        languages=tuple(language_stats),
        peers_by_language=peers_by_language,
    )


def _feature_changes(
    previous: list[LibraryFeatureStatus], current: list[LibraryFeatureStatus]
) -> list[str]:
    before = {item.key: item for item in previous}
    after = {item.key: item for item in current}
    changes = []
    for key in sorted(before.keys() | after.keys()):
        old, new = before.get(key), after.get(key)
        if old is None:
            changes.append(f"{new.title} added to tracking ({new.status.label})")
        elif new is None:
            changes.append(f"{old.title} removed from tracking")
        else:
            details = []
            if old.status != new.status:
                details.append(f"{old.status.label} → {new.status.label}")
            if old.version != new.version:
                if new.version:
                    details.append(f"version {new.version}")
                else:
                    details.append("version removed")
            if details:
                changes.append(f"{new.title} ({', '.join(details)})")
    return changes


class LibraryTrackingCache:
    """Fetches and caches per-library Discord feature statuses from lib-tracking.discord.aitsys.dev."""

    def __init__(self, base_url: str = BASE_URL) -> None:
        self.base_url = base_url.rstrip("/")

    async def refresh(self) -> int | None:
        """Return the number of recorded changes, or None if the refresh failed."""
        try:
            async with HTTPClient(base_url=self.base_url, timeout=8.0) as http:
                summary_bytes, _ = await http.fetch_json(
                    "/api/v1/trackers", timeout=6.0
                )
                if not summary_bytes:
                    log.warning("Could not fetch the library feature tracker list.")
                    return None
                summary = msgspec.json.decode(summary_bytes, type=FeaturesResponse)
                details = await asyncio.gather(
                    *(
                        http.fetch_json(
                            f"/api/v1/trackers/{quote(feat.key, safe='')}",
                            timeout=6.0,
                        )
                        for feat in summary.features
                    )
                )
            indexed: dict[str, list[LibraryFeatureStatus]] = {}
            for feat, (raw, _) in zip(summary.features, details):
                if not raw:
                    log.warning("Could not fetch library feature tracker %s.", feat.key)
                    return None
                tracker = msgspec.json.decode(raw, type=TrackerResponse)
                tracker_url = f"{self.base_url}/features/{quote(feat.key, safe='')}"
                adoption = _build_adoption(tracker.libraries)
                references = _normalize_references(tracker.references)
                media = _normalize_media(self.base_url, tracker.media)
                title = feat.title or tracker.title
                description = (
                    feat.description or tracker.description or ""
                ).strip() or None
                for lib in tracker.libraries:
                    if not lib.repository_url:
                        continue
                    repo_key = normalize_repository(lib.repository_url)
                    if not repo_key:
                        continue
                    indexed.setdefault(repo_key, []).append(
                        LibraryFeatureStatus(
                            key=feat.key,
                            title=title,
                            description=description,
                            category=(
                                feat.category or tracker.category or ""
                            ).strip()
                            or None,
                            discord_release_date=feat.discord_release_date,
                            status=lib.status,
                            version=_clean_version(lib.version),
                            pull_request=lib.resolved_pull_request,
                            commit_url=(lib.commit_url or "").strip() or None,
                            tracker_url=tracker_url,
                            library_language=(lib.language or "").strip() or None,
                            adoption=adoption,
                            references=references,
                            media=media,
                        )
                    )
            rows = [
                (repo, msgspec.json.encode(features)) for repo, features in indexed.items()
            ]
            async with database.catalog_transaction(immediate=True) as conn:
                cached = await conn.fetchall(
                    "SELECT repository, features FROM library_feature_tracking"
                )
                initialized = await conn.fetchone(
                    "SELECT 1 FROM scan_state WHERE key = 'feature_tracking_initialized'"
                )
                previous = dict(cached)
                detected_at = datetime.now(UTC).isoformat()
                events = []
                if previous or initialized:
                    for repo in sorted(previous.keys() | indexed.keys()):
                        old = (
                            msgspec.json.decode(
                                previous[repo], type=list[LibraryFeatureStatus]
                            )
                            if repo in previous
                            else []
                        )
                        events.extend(
                            (repo, detected_at, f"Discord feature: {description}")
                            for description in _feature_changes(old, indexed.get(repo, []))
                        )
                await conn.executemany(
                    "INSERT INTO library_feature_changes (repository, detected_at, description) VALUES (?, ?, ?)",
                    events,
                )
                await conn.execute(
                    "INSERT OR IGNORE INTO scan_state VALUES ('feature_tracking_initialized', '1')"
                )
                await conn.execute("DELETE FROM library_feature_tracking")
                await conn.executemany(
                    "INSERT INTO library_feature_tracking (repository, features) VALUES (?, ?)",
                    rows,
                )
            return len(events)
        except Exception as exc:
            log.warning("Could not refresh library feature tracking data: %s", exc)
            return None

    async def features_for(self, repository: str) -> list[LibraryFeatureStatus]:
        async with database.catalog_connection() as conn:
            row = await conn.fetchone(
                "SELECT features FROM library_feature_tracking WHERE repository = ?",
                (normalize_repository(repository),),
            )
        return msgspec.json.decode(row[0], type=list[LibraryFeatureStatus]) if row else []

    async def change_days_for(self, repository: str) -> dict[str, list[str]]:
        async with database.catalog_connection() as conn:
            rows = await conn.fetchall(
                """
                SELECT detected_at, description FROM library_feature_changes
                WHERE repository = ? ORDER BY detected_at DESC, id
                """,
                (normalize_repository(repository),),
            )
        days: dict[str, list[str]] = {}
        for detected_at, description in rows:
            days.setdefault(detected_at[:10], []).append(description)
        return days


tracking = LibraryTrackingCache()

__all__ = [
    "BASE_URL",
    "SOURCE_CREDIT",
    "SOURCE_NAME",
    "SOURCE_REPO_URL",
    "STATUS_ORDER",
    "Feature",
    "FeatureAdoption",
    "FeatureLanguageStat",
    "FeaturePeer",
    "FeatureStatusBucket",
    "FeaturesResponse",
    "LibraryFeatureStatus",
    "LibraryTrackingCache",
    "StatsLanguageBreakdown",
    "StatsResponse",
    "StatsStatusCount",
    "Status",
    "TrackerLibrary",
    "TrackerMedia",
    "TrackerPullRequest",
    "TrackerReference",
    "TrackerResponse",
    "normalize_repository",
    "tracking",
]
