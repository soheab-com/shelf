"""Client and cache for Discord Library Development Tracking (lib-tracking.discord.aitsys.dev)."""

from __future__ import annotations

import asyncio
import logging
import re
import time
from collections import Counter, defaultdict
from urllib.parse import quote, urljoin

import msgspec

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
_CACHE_TTL_SECONDS = 1800.0
_RETRY_BACKOFF_SECONDS = 120.0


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


class LibraryTrackingCache:
    """Fetches and caches per-library Discord feature statuses from lib-tracking.discord.aitsys.dev."""

    def __init__(self, base_url: str = BASE_URL) -> None:
        self.base_url = base_url.rstrip("/")
        self._by_repo: dict[str, list[LibraryFeatureStatus]] = {}
        self._expires_at: float = 0.0
        self._locks: dict[int, asyncio.Lock] = {}

    def _lock(self) -> asyncio.Lock:
        loop_id = id(asyncio.get_running_loop())
        lock = self._locks.get(loop_id)
        if lock is None:
            lock = asyncio.Lock()
            self._locks[loop_id] = lock
        return lock

    async def _refresh(self) -> None:
        now = time.monotonic()
        if now < self._expires_at:
            return
        async with self._lock():
            if time.monotonic() < self._expires_at:
                return
            try:
                async with HTTPClient(base_url=self.base_url, timeout=8.0) as http:
                    summary_bytes, headers = await http.fetch_json(
                        "/api/v1/trackers", timeout=6.0
                    )
                    if not summary_bytes:
                        retry_after = headers.get("retry-after", "")
                        delay = (
                            float(retry_after)
                            if retry_after.isdecimal()
                            else _RETRY_BACKOFF_SECONDS
                        )
                        self._expires_at = time.monotonic() + max(5.0, delay)
                        return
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
                        continue
                    try:
                        tracker = msgspec.json.decode(raw, type=TrackerResponse)
                    except msgspec.DecodeError:
                        continue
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
                self._by_repo = indexed
                self._expires_at = time.monotonic() + _CACHE_TTL_SECONDS
            except Exception as exc:
                log.info("Could not refresh library feature tracking data: %s", exc)
                self._expires_at = time.monotonic() + _RETRY_BACKOFF_SECONDS

    async def features_for(self, repository: str) -> list[LibraryFeatureStatus]:
        await self._refresh()
        return list(self._by_repo.get(normalize_repository(repository), ()))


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
