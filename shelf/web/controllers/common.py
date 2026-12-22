"""Shared helpers, constants, and URL builders for catalog controllers."""

from __future__ import annotations

import asyncio
import re
from collections import Counter
from datetime import UTC, datetime, timedelta
from functools import partial
from random import choice, sample
from typing import Any
from urllib.parse import quote, urlencode

from litestar import Litestar, Request
from markupsafe import Markup
from litestar.background_tasks import BackgroundTask
from litestar.connection import ASGIConnection
from litestar.exceptions import (
    HTTPException,
    PermissionDeniedException,
    ValidationException,
)
from litestar.handlers import BaseRouteHandler
from litestar.response import Redirect

from shelf import config
from shelf.web import feedback, maintainers
from shelf.catalog import health as health_checks
from shelf.catalog.detection import (
    ACTIVITY_LIMIT,
    EDITABLE,
    LIST_FIELDS,
    QUERIES,
    REPOSITORY_NAME,
    SEEDS,
    detect,
    safe_url,
)
from shelf.catalog.store import (
    DISCOVER_INTERVALS,
    REFRESH_INTERVALS,
    acquire,
    now,
    snapshot,
)
from shelf.refresh.github import GitHub
from shelf.refresh.scheduler import next_runs
from shelf.web.addresses import repository_slug
from shelf.web.assessment import assessed_catalog
from shelf.web import summary
from shelf.web.scope import is_owner as scope_is_owner
from shelf.web.share import meta as share_meta
from shelf.web.share.rows import one as share_row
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
from shelf.catalog.whats_new import feature_updates, weeks as feature_weeks

PAGE_SIZES = (12, 24, 48)
PREVIEW_SIZES = (10, 3, 5, 15, 20, 30)
NEWS_LIMIT = 80
CATALOG_DAYS = 30
CATALOG_DAY_LIMIT = 12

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
    "manage": ("Manage", "pencil"),
}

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


def alphabetical(value: str) -> tuple[str, str]:
    """Case-insensitive order with a fixed tie-break ("zlib" before "Zlib"), so a page renders
    the same bytes every time."""
    return value.casefold(), value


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


def comparison_url(app: Litestar, *repositories: str) -> str:
    base = app.route_reverse("catalog-compare")
    return f"{base}?{urlencode({'repos': ','.join(repositories)}, safe='/,')}" if repositories else base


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
    return scope_is_owner(connection.scope)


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


def tour_examples(rows: list[dict[str, Any]]) -> dict[str, Any]:
    libraries = [
        row for row in rows
        if not (row["fork"] or row["parents"] or row["archived"])
    ]
    layouts = [row for row in libraries if row["description"] and row["language"]]
    if len(layouts) < 2:
        layouts = libraries or rows
    search = [row for row in rows if "discord" in row["repository"].lower()]
    communities = sorted((row for row in libraries if row.get("discord_invite")), key=lambda row: row["stars"], reverse=True)[:12]
    # The pictures in What's new: well-known libraries, so visitors recognize what they see.
    drawn = [row for row in layouts if row["avatar"] and row["banner"]] or layouts
    return {
        "scene_libraries": sorted(drawn, key=lambda row: row["stars"], reverse=True)[:8],
        "layout_examples": sample(layouts, min(2, len(layouts))),
        "search_examples": sample(search, min(4, len(search))),
        "community_example": choice(communities) if communities else None,
    }


def tour_people_library_for(rows: list[dict[str, Any]]) -> dict[str, Any] | None:
    candidates = [row for row in rows if any(person.get("commits") for person in row.get("people") or [])]
    known = sorted(candidates, key=lambda row: row["stars"], reverse=True)[:12]
    return choice(known) if known else None


# Pages whose link previews fall back to the home page's.
_HOME_PREVIEW = ("/library/",)


async def share_head(request: Request, selected: dict[str, Any] | None) -> Markup:
    """Link-preview tags for this page: the library's own for library pages, else the page's."""
    if selected is not None:
        if row := await share_row(selected["id"]):
            return share_meta.tags(*share_meta.library(row, request.query_params.get("format")))
        return Markup("")
    path = request.url.path.removeprefix(config.url_prefix()) or "/"
    if path.startswith("/admin"):
        return Markup("")
    data = await summary.current(request.app)
    found = share_meta.page(path, data) or (share_meta.page("/", data) if path.startswith(_HOME_PREVIEW) else None)
    return share_meta.tags(*found) if found else Markup("")


def repository_kind(fork: bool, parents: list[str]) -> str:
    if fork:
        return "fork"
    return "addon" if parents else "wrapper"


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
    from shelf.web import preferences

    app = request.app
    nav_catalog = catalog if catalog is not None else await snapshot()
    navbar_counts: Counter[str] = Counter()
    if not selected:
        excluded = set(nav_catalog.excluded)
        navbar_counts = Counter(
            repository_kind(library.fork, library.parents)
            for library in nav_catalog.libraries.values()
            if library.id not in excluded
        )
    reviews_enabled = await feedback.reviews_enabled(request)
    switches = await feedback.switches(request)
    updates = feature_updates(reviews_enabled, switches["favorites_enabled"], bool(await maintainers.offered(request)))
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
        "preferences": await preferences.context(request, include_recent=settings == "account"),
        "navbar_counts": navbar_counts,
        "share_head": await share_head(request, selected),
        "admin_counts": admin_counts,
        "page": app.route_reverse("catalog-home").rstrip("/"),
        "sign_in_url": feedback.sign_in_url,
        "library_url": partial(library_url, app),
        "feature_url": partial(feature_url, app),
        "route_url": partial(route_url, app),
        "comparison_url": partial(comparison_url, app),
        "nav_section": nav_section,
        "catalog": catalog,
        "catalog_updated": nav_catalog.updated,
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
        "favorites_enabled": switches["favorites_enabled"],
        "site_reviews_enabled": switches["site_reviews_enabled"],
        "catalog_views_enabled": feedback.enabled(),
        "feedback_samples": reviews_enabled and not feedback.PRODUCTION,
        "has_feature_tracking": has_feature_tracking,
        "submitted": submitted,
        "suggestion_error": suggestion_error[:200],
        "now_iso": now(),
        "preview_tools": config.flag("PREVIEW_TOOLS"),
        "feature_updates": updates,
        "feature_weeks": feature_weeks(datetime.now(UTC).date(), updates),
        "latest_slides": [slide for slide in latest["slides"] if not slide.get("more")],
        "tracking_source": TRACKING_SOURCE,
    }


GITHUB_AVATAR = re.compile(r"https://avatars[.]githubusercontent[.]com/u/[0-9]+(?:[?]v=[0-9]+)?")


def card_avatar(url: str) -> str:
    """A GitHub avatar at the size a card needs, and any other picture as it is."""
    if not GITHUB_AVATAR.fullmatch(url):
        return url
    separator = "&" if "?" in url else "?"
    return f"{url}{separator}s=96"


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
        if not run.finished or not (
            run.action.startswith("refresh-due:")
            or run.action
            in ("refresh-all", "discover", "discover-popular", "stars", "refresh")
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
                and run.refreshed + len(run.gone) + run.failed < run.total,
                "failed": run.failed,
            }
        )
    runs = [
        run
        for run in runs
        if run["added"]
        or run["bulk_added"]
        or run["gone"]
        or run["changes"]
        or run["partial"]
        or run["failed"]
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
    first_days = first_days or {}
    for row in rows:
        if row["id"] in excluded or row["repository"].casefold() in discovered:
            continue
        first_day = first_days.get(row["id"], "")
        when = row.get("manually_added") or first_day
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
    catalog_days: dict[str, list[dict[str, Any]]] = {}
    for event in catalog_events:
        catalog_days.setdefault(event["when"][:10], []).append(event)
    return {
        "runs": runs[:10],
        "release_days": list(days.items()),
        "catalog_days": [
            (day, events[:CATALOG_DAY_LIMIT], len(events) - CATALOG_DAY_LIMIT)
            for day, events in list(catalog_days.items())[:CATALOG_DAYS]
        ],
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
            if run.action in ("refresh-all",) or run.action.startswith("refresh-due:")
        ),
        None,
    )
    last_discover = next(
        (run for run in runs if run.action in ("discover", "discover-popular")), None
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
                config.github_token(), db=database, timeout=15.0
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
                config.github_token(), db=database, timeout=10.0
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
    "TRACKING_SOURCE",
    "VIEWS",
    "about_context",
    "alphabetical",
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
    "card_avatar",
    "recent_releases",
    "repo_name",
    "repository_slug",
    "require_owner",
    "route_url",
    "scan_busy",
    "star_weeks_view",
    "tour_library_for",
]
