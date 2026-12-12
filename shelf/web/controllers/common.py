"""Shared helpers, constants, and URL builders for catalog controllers."""

from __future__ import annotations

import asyncio
import os
import re
import time
from datetime import UTC, datetime, timedelta
from functools import partial
from random import choice
from typing import Any
from urllib.parse import quote, urlencode

from litestar import Litestar, Request
from litestar.background_tasks import BackgroundTask
from litestar.connection import ASGIConnection
from litestar.exceptions import (
    HTTPException,
    PermissionDeniedException,
    ValidationException,
)
from litestar.handlers import BaseRouteHandler
from litestar.response import Redirect

from shelf.web import feedback
from shelf.catalog import health as health_checks
from shelf.catalog.detection import (
    ACTIVITY_LIMIT,
    EDITABLE,
    LIST_FIELDS,
    QUERIES,
    REPOSITORY_NAME,
    SEEDS,
    detect,
    display,
    safe_url,
)
from shelf.catalog.store import (
    DISCOVER_INTERVALS,
    REFRESH_INTERVALS,
    acquire,
    snapshot,
    now,
    star_history,
)
from shelf.refresh.github import GitHub
from shelf.refresh.scheduler import next_runs
from shelf.web.addresses import remember as remember_addresses
from shelf.web.addresses import repository_slug
from shelf.db.database import database
from shelf.refresh.http import HTTPClient, HTTPError
from shelf.refresh.feature_tracking import BASE_URL as TRACKING_BASE_URL
from shelf.refresh.feature_tracking import (
    SOURCE_AVATAR_URL,
    SOURCE_CREDIT,
    SOURCE_NAME,
    SOURCE_REPO_URL,
)
from shelf.models import Library
from shelf.catalog.search import SearchEntry
from shelf.catalog.whats_new import feature_updates, weeks as feature_weeks

PAGE_SIZES = (12, 24, 48)
PREVIEW_SIZES = (10, 3, 5, 15, 20, 30)
NEWS_LIMIT = 80

SORTS = {
    "recommended": "Recommended",
    "relevance": "Relevance",
    "stars": "Stars",
    "health": "Health",
    "updated": "Last push",
    "name": "Name",
    "forks": "Forks",
    "released": "Release date",
    "created": "Creation date",
    "added": "Date added",
}
SORT_DIRECTIONS = {"asc": "Ascending", "desc": "Descending"}
SORT_LABELS = {
    "recommended": ("Least recommended", "Recommended"),
    "relevance": ("Least relevant", "Most relevant"),
    "stars": ("Fewest stars", "Most stars"),
    "health": ("Least healthy", "Healthiest"),
    "updated": ("Oldest push", "Latest push"),
    "name": ("Name A–Z", "Name Z–A"),
    "forks": ("Fewest forks", "Most forks"),
    "released": ("Oldest release", "Latest release"),
    "created": ("Oldest repository", "Newest repository"),
    "added": ("Earliest added", "Latest added"),
}
VIEWS = {
    "catalog": "Shelf",
    "fork": "Upstream fork",
    "push": "Push month",
    "language": "Language",
    "maintainer": "Maintainer",
    "owner": "GitHub owner",
}
DETAIL_TABS = {
    "reviews": ("Reviews", "star"),
    "overview": ("Overview", "book-open"),
    "health": ("Health", "heart-pulse"),
    "features": ("Discord features", "sparkles"),
    "community": ("Support server", "discord"),
    "packages": ("Packages", "package"),
    "addons": ("Add-ons", "blocks"),
    "forks": ("Forks", "git-fork"),
    "issues": ("Issues", "circle-dot"),
    "pulls": ("Pull requests", "git-pull-request"),
    "commits": ("Commits", "git-commit"),
    "stars": ("Stars", "star"),
    "changes": ("Shelf changes", "history"),
    "edit": ("Suggest an edit", "message-square-plus"),
    "manage": ("Edit", "pencil"),
}
TAB_ORDER = [
    "overview",
    "health",
    "features",
    "community",
    "issues",
    "packages",
    "addons",
    "forks",
    "edit",
]

FIELD_NAMES = {
    "name": "Display name",
    "description": "Description",
    "documentation": "Documentation URL",
    "changelog": "Changelog URL",
    "maintainers": "Maintainers",
    "features": "Features",
    "parents": "Parent libraries",
    "health": "Health report",
}
HEALTH_TOPICS = {
    "score": "The score seems wrong",
    "status": "The status or verdict is wrong",
    "reasons": "A reason is wrong or missing",
    "releases": "Release info is wrong",
    "stars": "The star trend is wrong",
    "other": "Something else",
}
HEADERS = {
    "Cache-Control": "private, no-store",
    "Vary": "Cookie",
    "Referrer-Policy": "same-origin",
}
TRACKING_SOURCE = {
    "url": TRACKING_BASE_URL,
    "repo_url": SOURCE_REPO_URL,
    "name": SOURCE_NAME,
    "credit": SOURCE_CREDIT,
    "avatar_url": SOURCE_AVATAR_URL,
}

GITHUB_REPOSITORY = re.compile(
    r"^\s*(?:https?://)?(?:www\.)?(?:github\.com/)?([A-Za-z0-9-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?\s*$",
)


def route_url(
    app: Litestar,
    name: str,
    *,
    query: dict[str, str | int] | None = None,
    fragment: str = "",
    **path_params: Any,
) -> str:
    base = app.route_reverse(name, **path_params)
    if query:
        encoded = urlencode({k: v for k, v in query.items() if v})
        if encoded:
            base = f"{base}?{encoded}"
    return f"{base}#{fragment}" if fragment else base


def library_url(
    app: Litestar, library_id: int, tab: str = "", **params: str | int
) -> str:
    tab = "" if tab == "overview" else tab
    slug = repository_slug(library_id)
    if not slug:
        base = app.route_reverse("library-alias", library=str(library_id))
        base = f"{base}/{tab}" if tab else base
    elif tab:
        base = app.route_reverse(
            "library-section", owner=slug[0], repo=slug[1], tab=tab
        )
    else:
        base = app.route_reverse("library-overview", owner=slug[0], repo=slug[1])
    encoded = urlencode({k: v for k, v in params.items() if v})
    return f"{base}?{encoded}" if encoded else base


def feature_url(app: Litestar, library_id: int, feature_key: str) -> str:
    return f"{library_url(app, library_id, 'features')}/{quote(feature_key, safe='')}"


def page_redirect(
    app: Litestar,
    library_id: int = 0,
    *,
    tab: str = "",
    background: BackgroundTask | None = None,
    **params: str | int,
) -> Redirect:
    target = (
        library_url(app, library_id, tab, **params)
        if library_id
        else app.route_reverse("catalog-home")
    )
    return Redirect(target, status_code=303, headers=HEADERS, background=background)


def is_owner(connection: ASGIConnection[Any, Any, Any, Any]) -> bool:
    return bool(
        connection.client
        and connection.client.host in ("127.0.0.1", "::1")
        and connection.headers.get("X-Catalog-Owner") == "1"
    )


def require_owner(
    connection: ASGIConnection[Any, Any, Any, Any], _: BaseRouteHandler
) -> None:
    """Litestar route guard allowing only authenticated catalog owners."""
    if not is_owner(connection):
        raise PermissionDeniedException()


def scan_busy(owner: bool) -> bool:
    lock = acquire()
    if lock:
        lock.close()
        return False
    return owner


def repo_name(value: str) -> str:
    value = value.strip().removeprefix("https://github.com/").rstrip("/")
    if (
        len(value) > 180
        or not REPOSITORY_NAME.fullmatch(value)
        or value.split("/")[1] in (".", "..")
    ):
        raise ValidationException(
            "Use a public GitHub repository URL or owner/repository."
        )
    return value


def edit_value(field: str, value: object, repository: str) -> str:
    if not isinstance(value, str) or len(value) > 2000:
        raise ValidationException("Edit values must be 2,000 characters or fewer.")
    value = value.strip()
    if field == "name" and not value:
        raise ValidationException("A library needs a display name.")
    if field in ("documentation", "changelog") and value and not safe_url(value):
        raise ValidationException("Links must be HTTP or HTTPS URLs.")
    if field == "parents":
        parents = [repo_name(part) for part in value.split(",") if part.strip()]
        if any(parent.casefold() == repository.casefold() for parent in parents):
            raise ValidationException("A library cannot be its own parent.")
        value = ", ".join({parent.casefold(): parent for parent in parents}.values())
    return value


_assessed: (
    tuple[tuple[str, int], Any, list[dict[str, Any]], dict[int, list[tuple[str, int]]]] | None
) = None
_assessment_lock = asyncio.Lock()


async def assessed_catalog(request: Request | None = None, *, card_reviews: bool = False) -> tuple[Any, list[dict[str, Any]]]:
    """The catalog and its display rows with health attached. Scoring every library takes most of a
    page render, so the result is reused until the catalog changes, or for ten minutes at most
    (health counts days since the last push and release)."""
    global _assessed
    key = (await database.catalog_cache_key(), int(time.monotonic() // 600))
    if _assessed is None or _assessed[0] != key:
        async with _assessment_lock:
            key = (await database.catalog_cache_key(), int(time.monotonic() // 600))
            if _assessed is None or _assessed[0] != key:
                catalog, stars = await asyncio.gather(snapshot(), star_history())

                def build() -> list[dict[str, Any]]:
                    rows = [
                        display(lib, catalog.edits.get(lib.id, {}))
                        for lib in catalog.libraries.values()
                    ]
                    for row in rows:
                        row["search_entry"] = SearchEntry.from_row(row)
                    health_checks.assess_catalog(rows, stars)
                    return rows

                rows = await asyncio.to_thread(build)
                _assessed = (key, catalog, rows, stars)
                remember_addresses({row["id"]: row["repository"] for row in rows})
    base_key, catalog, rows, stars = _assessed
    if feedback.enabled() and request is not None:
        include_views = request.cookies.get("catalog-health-views") != "off"
        reviews_enabled = await feedback.reviews_enabled(request)
        card_reviews = card_reviews and reviews_enabled
        review_health = reviews_enabled and request.cookies.get("catalog-health-reviews") != "off"
        views = await _recent_views() if include_views else {}
        reviews = {}
        if review_health or card_reviews:
            _, reviews = await asyncio.to_thread(feedback.health_inputs, False, True)
        health_reviews = reviews if review_health else {}
        # Catalog cards, autocomplete and detail pages share the same scores.
        # Only the inputs to health scoring belong in this cache key.
        if views or health_reviews:
            key = (
                base_key,
                _views[0] if include_views and _views else None,
                tuple(sorted(health_reviews.items())),
            )
            if key not in _adjusted:
                async with _adjustment_lock:
                    if key not in _adjusted:
                        adjusted = [dict(row) for row in rows]
                        await asyncio.to_thread(
                            health_checks.assess_catalog, adjusted, stars, views=views, reviews=health_reviews
                        )
                        if len(_adjusted) >= 16 or any(k[0] != base_key for k in _adjusted):
                            _adjusted.clear()
                        _adjusted[key] = adjusted
            rows = _adjusted[key]
        # Displaying a rating is independent of using it as a health signal.
        if card_reviews and reviews:
            rows = [
                {**row, "card_reviews": reviews[row["id"]]} if row["id"] in reviews else row
                for row in rows
            ]
    return catalog, rows


# Scored row lists per input mix, see assessed_catalog.
_adjustment_lock = asyncio.Lock()
_adjusted: dict[tuple[Any, ...], list[dict[str, Any]]] = {}
# Page views change with nearly every visit, so health reads a snapshot that is at most ten
# minutes old instead of rescoring the whole catalog on each request.
_views: tuple[int, dict[int, int]] | None = None


async def _recent_views() -> dict[int, int]:
    global _views
    bucket = int(time.monotonic() // 600)
    if _views is None or _views[0] != bucket:
        views, _ = await asyncio.to_thread(feedback.health_inputs, True, False)
        _views = (bucket, views)
    return _views[1]


def tour_library_for(active_rows: list[dict[str, Any]]) -> dict[str, Any] | None:
    candidates = [
        row
        for row in active_rows
        if not row["fork"] and row["banner"] and row["release"]
    ]
    pool = sorted(
        candidates or active_rows, key=lambda row: row["stars"], reverse=True
    )[:20]
    return choice(pool) if pool else None


def tour_people_library_for(rows: list[dict[str, Any]]) -> dict[str, Any] | None:
    candidates = [row for row in rows if any(person.get("commits") for person in row.get("people") or [])]
    return choice(candidates) if candidates else None


async def base_context(
    request: Request,
    *,
    nav_section: str,
    catalog: Any = None,
    owner: bool,
    busy: bool,
    settings: str = "",
    admin: str = "",
    selected: dict[str, Any] | None = None,
    detail_tab: str = "",
    has_feature_tracking: bool = False,
    submitted: bool = False,
    suggestion_error: str = "",
) -> dict[str, Any]:
    app = request.app
    reviews_enabled = await feedback.reviews_enabled(request)
    updates = feature_updates(reviews_enabled)
    latest = updates[0]
    admin_counts = {}
    if admin:
        from shelf.refresh import user_requests as refresh_requests
        from shelf.catalog import suggestions as suggestion_queue

        admin_counts = {
            "requests": await refresh_requests.pending_count()
            + len(await suggestion_queue.pending()),
        }
    return {
        "admin_counts": admin_counts,
        "page": app.route_reverse("catalog-home").rstrip("/"),
        "sign_in_url": feedback.sign_in_url,
        "library_url": partial(library_url, app),
        "feature_url": partial(feature_url, app),
        "route_url": partial(route_url, app),
        "nav_section": nav_section,
        "catalog": catalog,
        "owner": owner,
        "busy": busy,
        "settings": settings,
        "admin": admin,
        "selected": selected,
        "detail_tab": detail_tab,
        "detail_tabs": {
            key: value for key, value in DETAIL_TABS.items()
            if key != "reviews" or reviews_enabled
        },
        "feedback_preview": reviews_enabled,
        "catalog_views_enabled": feedback.enabled(),
        "feedback_samples": reviews_enabled and not feedback.PRODUCTION,
        "has_feature_tracking": has_feature_tracking,
        "submitted": submitted,
        "suggestion_error": suggestion_error[:200],
        "now_iso": now(),
        "preview_tools": os.environ.get("CATALOG_PREVIEW_TOOLS") == "1",
        "feature_updates": updates,
        "feature_weeks": feature_weeks(datetime.now(UTC).date(), updates),
        "features_latest": f"{latest['date']}:{latest['title']}",
        "latest_slides": latest["slides"],
        "tracking_source": TRACKING_SOURCE,
    }


def recent_releases(rows: list[dict[str, Any]], limit: int = 8) -> dict[str, Any]:
    """The home page's release strip: the newest releases first, and how many landed this week."""
    released = sorted(
        (row for row in rows if row["released"] and row["release"]),
        key=lambda row: row["released"],
        reverse=True,
    )
    week = (datetime.now(UTC) - timedelta(days=7)).isoformat()[:10]
    return {
        "week": sum(1 for row in released if row["released"] >= week),
        "rows": released[:limit],
    }


def news_feed(
    catalog: Any,
    rows: list[dict[str, Any]],
    excluded: set[int],
    first_days: dict[int, str] | None = None,
) -> dict[str, Any]:
    """Public "What's new": each recent run in detail, then earlier releases grouped by day."""
    by_repo = {row["repository"].casefold(): row for row in rows}
    by_id = {row["id"]: row for row in rows}
    excluded_repos = {
        row["repository"].casefold() for row in rows if row["id"] in excluded
    }
    runs = []
    for position, run in enumerate(catalog.history):
        previous = next(
            (
                older.started
                for older in catalog.history[position + 1 :]
                if older.finished
            ),
            "",
        )
        if not run.finished or run.action not in (
            "refresh-all",
            "discover",
            "discover-popular",
            "auto",
            "refresh",
        ):
            continue
        bulk = len(run.added) > max(20, len(rows) // 2)

        def fresh(change: Any) -> tuple[list[str], str]:
            row = by_id.get(change.id)
            stale = bool(change.release) and not (
                row and row["released"] and row["released"] > previous
            )
            if not stale:
                return change.items, change.release
            first, *rest = change.items or [""]
            if first == f"First release {change.release}" or first.endswith(
                f" → {change.release}"
            ):
                return rest, ""
            return change.items, ""

        changes = []
        for change in run.changes:
            if change.id in excluded:
                continue
            items, release = fresh(change)
            if items:
                changes.append(
                    {
                        "row": by_id.get(change.id),
                        "name": change.name,
                        "repository": change.repository,
                        "items": items,
                        "release": release,
                    }
                )
        changes.sort(
            key=lambda c: (
                not c["release"],
                all(i.endswith(("star", "stars")) for i in c["items"]),
                c["name"].casefold(),
            )
        )
        runs.append(
            {
                "when": run.finished,
                "action": run.action,
                "message": run.message,
                "added": []
                if bulk
                else [
                    {
                        "row": by_repo.get(repository.casefold()),
                        "repository": repository,
                    }
                    for repository in run.added
                    if repository.casefold() not in excluded_repos
                ],
                "bulk_added": len(run.added) if bulk else 0,
                "gone": run.gone,
                "changes": changes,
                "detailed": bool(run.changes),
                "updated": run.updated,
                "new_commits": run.new_commits,
                "new_releases": run.new_releases,
                "star_change": run.star_change,
                "refreshed": run.refreshed,
                "total": run.total,
                "partial": run.action != "discover"
                and run.total > 0
                and run.refreshed < run.total,
            }
        )
    runs = [
        run
        for run in runs
        if run["added"]
        or run["bulk_added"]
        or run["gone"]
        or run["changes"]
        or run["updated"]
        or run["partial"]
    ]
    releases = sorted(
        (
            row
            for row in rows
            if row["released"] and row["release"] and row["id"] not in excluded
        ),
        key=lambda row: row["released"],
        reverse=True,
    )[:NEWS_LIMIT]
    days: dict[str, list[dict[str, Any]]] = {}
    for row in releases:
        days.setdefault(row["released"][:10], []).append(row)
    catalog_events = [
        {"when": run["when"], "kind": "added", **item}
        for run in runs
        for item in run["added"]
    ] + [
        {"when": run["when"], "kind": "removed", "row": None, "repository": repository}
        for run in runs
        for repository in run["gone"]
    ]
    discovered = {
        repository.casefold() for run in catalog.history for repository in run.added
    }
    oldest_check = min(
        (run.started[:10] for run in catalog.history if run.finished), default=""
    )
    first_days = first_days or {}
    for row in rows:
        if row["id"] in excluded or row["repository"].casefold() in discovered:
            continue
        first_day = first_days.get(row["id"], "")
        when = row.get("manually_added") or (
            first_day if first_day > oldest_check else ""
        )
        if when:
            catalog_events.append(
                {
                    "when": when,
                    "kind": "added",
                    "row": row,
                    "repository": row["repository"],
                }
            )
    catalog_events.sort(key=lambda event: event["when"], reverse=True)
    return {
        "runs": runs[:10],
        "release_days": list(days.items()),
        "catalog_events": catalog_events,
    }


def star_weeks_view(row: dict[str, Any]) -> dict[str, Any]:
    """GitHub's weekly star history, newest first, with each day's bar height (0..1) and date."""
    weeks = [
        item
        if isinstance(item, dict)
        else {
            "week": item[0],
            "total": item[1],
            "days": item[2] if len(item) > 2 else [],
        }
        for item in row.get("star_weeks") or []
    ]
    weeks.sort(key=lambda item: item["week"], reverse=True)
    peak = max((day for item in weeks for day in item["days"]), default=0) or 1
    today = datetime.now(UTC).date()
    view = []
    for item in weeks:
        start = datetime.fromisoformat(item["week"]).date()
        days = [
            {
                "date": (start + timedelta(days=offset)).isoformat(),
                "count": count,
                "height": count / peak,
                "future": start + timedelta(days=offset) > today,
            }
            for offset, count in enumerate(item["days"])
        ]
        view.append({"week": item["week"], "total": item["total"], "days": days})
    total = sum(item["total"] for item in weeks)
    best = max(weeks, key=lambda item: item["total"], default=None)
    return {"weeks": view, "total": total, "best": best, "count": len(weeks)}


def about_context(catalog: Any) -> dict[str, Any]:
    """Live numbers and the actual patterns the scanner uses, for the About page."""
    from shelf.catalog import detection as source
    from shelf.catalog import versions
    from shelf.catalog.manifests import KNOWN_FILES

    runs = [run for run in catalog.history if run.finished]
    last_refresh = next(
        (
            run
            for run in runs
            if run.action in ("auto", "refresh-all") or run.action.startswith("refresh-due:")
        ),
        None,
    )
    last_discover = next(
        (run for run in runs if run.action in ("auto", "discover", "discover-popular")), None
    )
    libraries = list(catalog.libraries.values())
    return {
        "queries": source.QUERIES,
        "library_topics": sorted(source.LIBRARY_TOPICS),
        "patterns": [
            ("Says it's a Discord library", "WRAPPER", source.WRAPPER.pattern),
            ("Calls itself a library", "LIBRARY", source.LIBRARY.pattern),
            (
                "Looks like a bot, template or tool (rejected)",
                "PROJECT",
                source.PROJECT.pattern,
            ),
            (
                "Builds on another library (rejected as a wrapper)",
                "DEPENDENCY",
                source.DEPENDENCY.pattern,
            ),
            (
                "Topic match, but describes a bot or tool (rejected)",
                "TOPIC_REJECT",
                source.TOPIC_REJECT.pattern,
            ),
            ("Describes an add-on", "ADDON", source.ADDON.pattern),
            ("Names a known library", "PARENT_NAME", source.PARENT_NAME.pattern),
            (
                "Add-on word, then the library (“extension for discord.py”)",
                "ADDON_RELATION",
                source.ADDON_RELATION.pattern,
            ),
            (
                "Library, then the add-on word (“a hikari command handler”)",
                "ADDON_QUALIFIER",
                source.ADDON_QUALIFIER.pattern,
            ),
            (
                "A version number in a tag, branch or badge",
                "VERSION",
                versions.VERSION.pattern,
            ),
            (
                "A README image used as the banner",
                "BANNER",
                r"\b(?:banner|hero|header|cover|logo)\b",
            ),
            (
                "Documentation link text",
                "DOCS_LINK",
                r"(?:api )?(?:docs|documentation|reference)|javadocs?",
            ),
            (
                "Changelog link text",
                "CHANGELOG_LINK",
                r"change\s?log|release notes|version history|(?:github )?releases",
            ),
            (
                "Changelog file in the repository root",
                "CHANGELOG_FILE",
                r"(?:change[_-]?log|changes|history|news)(?:\.[^.]+)?",
            ),
            (
                "A maintainer in a “Maintainers” README section",
                "MAINTAINER",
                r"(?:https://github\.com/|(?<![\w/])@)([\w-]+)(?=[\s)\],]|$)",
            ),
        ],
        "languages": sorted(
            (
                (lang, sum(1 for lib in libraries if lib.language == lang))
                for lang in {lib.language for lib in libraries}
            ),
            key=lambda item: -item[1],
        ),
        "with_banner": sum(1 for lib in libraries if lib.banner),
        "with_maintainers": sum(1 for lib in libraries if lib.maintainers),
        "with_changelog": sum(1 for lib in libraries if lib.changelog),
        "with_forks": sum(1 for lib in libraries if lib.top_forks),
        "release_sources": {
            name: sum(
                1
                for lib in libraries
                if lib.release and (lib.release_source or "Release") == name
            )
            for name in ("Release", "Tag", "Badge", "Branch")
        },
        "edited": len(catalog.edits),
        "parents": sorted(source.PARENTS.items()),
        "features": list(source.FEATURES.items()),
        "files": sorted(KNOWN_FILES),
        "refresh_hours": catalog.refresh_hours,
        "intervals": catalog.intervals,
        "discover_days": catalog.discover_days,
        "paused": catalog.paused,
        "discovery_page": catalog.discovery_page,
        "last_refresh": last_refresh,
        "last_discover": last_discover,
        "runs": len(runs),
        "with_commit": sum(1 for lib in libraries if lib.latest_commit),
        "with_pulse": sum(1 for lib in libraries if lib.pulse),
        "with_star_weeks": sum(1 for lib in libraries if lib.star_weeks),
        "slim": sum(1 for lib in libraries if lib.recent_commits is None and lib.top_forks is None),
        "health_weights": [
            (health_checks.SIGNALS[key][0], round(weight * 100))
            for key, weight in health_checks.WEIGHTS.items()
        ],
        "with_release": sum(1 for lib in libraries if lib.release),
        "with_docs": sum(1 for lib in libraries if lib.documentation),
        "with_packages": sum(1 for lib in libraries if lib.packages),
        "archived": sum(1 for lib in libraries if lib.archived),
        "by_evidence": sorted({lib.evidence for lib in libraries}),
        "evidence_counts": {
            name: sum(1 for lib in libraries if lib.evidence == name)
            for name in {lib.evidence for lib in libraries}
        },
        "total": len(libraries),
        "excluded": len(catalog.excluded),
    }


def search_matches(query: str, repo: dict[str, Any], readme: str) -> bool:
    words = lambda text: " " + " ".join(re.findall(r"[a-z0-9]+", text.casefold())) + " "
    topics = {topic.casefold() for topic in repo.get("topics") or ()}
    if topic := re.fullmatch(r"topic:(\S+)", query):
        return topic[1].casefold() in topics
    field = re.search(r"in:(description|readme)", query)
    text = words(
        readme if field and field[1] == "readme" else repo.get("description") or ""
    )
    return all(words(phrase) in text for phrase in re.findall(r'"([^"]+)"', query))


async def detection_check(text: str, catalog: Any) -> dict[str, Any]:
    """Owner tool: would discovery pick this repository up, and why or why not."""
    match = GITHUB_REPOSITORY.match(text)
    if not match:
        return {
            "error": "Enter a GitHub repository, like owner/name or its github.com link."
        }
    name = f"{match[1]}/{match[2]}"
    try:
        async with (
            HTTPClient(
                os.environ.get("GITHUB_TOKEN", ""), db=database, timeout=15.0
            ) as http,
            asyncio.timeout(30),
        ):
            github = GitHub(http)
            repo = await github.get("/repos/" + name, optional=True)
            if not repo:
                return {"error": f"GitHub has no public repository called {name}."}
            name = repo["full_name"]
            readme = await github.get(f"/repos/{name}/readme", optional=True, raw=True)
    except (HTTPError, TimeoutError):
        return {"error": "GitHub didn't answer in time. Try again in a moment."}
    found = detect(repo, readme or "")
    queries = [query for query in QUERIES if search_matches(query, repo, readme or "")]
    library = catalog.libraries.get(repo["id"])
    seeded = name.casefold() in {seed.casefold() for seed in SEEDS}
    found_by_search = bool(queries) or seeded
    return {
        "repository": name,
        "url": repo["html_url"],
        "description": repo.get("description") or "",
        "language": repo.get("language") or "",
        "stars": repo.get("stargazers_count", 0),
        "topics": repo.get("topics") or [],
        "fork": repo.get("fork", False),
        "has_readme": bool(readme),
        "detection": found,
        "queries": queries,
        "seeded": seeded,
        "verdict": (
            "detected"
            if found.accepted and found_by_search
            else "accepted-unseen"
            if found.accepted
            else "rejected"
        ),
        "library": library,
        "excluded": repo["id"] in catalog.excluded,
    }


async def fetch_library(
    repository: str, parents: tuple[str, ...] | None = None, *, pending: str = ""
) -> Library:
    """Load a repository from GitHub as a catalog entry, accepted whatever discovery would say."""
    try:
        async with (
            HTTPClient(
                os.environ.get("GITHUB_TOKEN", ""), db=database, timeout=10.0
            ) as http,
            asyncio.timeout(20),
        ):
            github = GitHub(http)
            repo = await github.get("/repos/" + repository, optional=True)
            if repo and parents is None:
                readme = await github.get(
                    f"/repos/{repo['full_name']}/readme", optional=True, raw=True
                )
                parents = tuple(detect(repo, readme or "").parents)
            library = (
                await github.inspect(repo, known=True, previous_parents=parents or ())
                if repo
                else None
            )
    except (HTTPError, TimeoutError) as exc:
        raise HTTPException(
            status_code=502,
            detail=" ".join(
                ("GitHub could not load this repository.", pending)
            ).strip(),
        ) from exc
    if library is None:
        raise ValidationException(
            "GitHub could not find a public repository with a detected language."
        )
    return library


__all__ = [
    "ACTIVITY_LIMIT",
    "DETAIL_TABS",
    "DISCOVER_INTERVALS",
    "EDITABLE",
    "FIELD_NAMES",
    "HEADERS",
    "HEALTH_TOPICS",
    "LIST_FIELDS",
    "PAGE_SIZES",
    "PREVIEW_SIZES",
    "QUERIES",
    "REFRESH_INTERVALS",
    "REPOSITORY_NAME",
    "SORTS",
    "SORT_DIRECTIONS",
    "SORT_LABELS",
    "TAB_ORDER",
    "TRACKING_SOURCE",
    "VIEWS",
    "about_context",
    "assessed_catalog",
    "base_context",
    "detection_check",
    "edit_value",
    "fetch_library",
    "is_owner",
    "library_url",
    "news_feed",
    "next_runs",
    "page_redirect",
    "recent_releases",
    "repo_name",
    "repository_slug",
    "require_owner",
    "route_url",
    "scan_busy",
    "star_weeks_view",
    "tour_library_for",
]
