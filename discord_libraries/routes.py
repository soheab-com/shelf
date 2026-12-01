from __future__ import annotations

import asyncio
from collections import Counter
import os
import re
import time
from datetime import UTC, datetime, timedelta
from random import choice
from typing import Any
from urllib.parse import quote, urlencode

import aiohttp

from litestar import Controller, Request, get, post
from litestar.background_tasks import BackgroundTask
from litestar.exceptions import HTTPException, NotFoundException, PermissionDeniedException, ValidationException
from litestar.params import FromQuery
from litestar.response import Redirect, Template

from .catalog import first_catalog_days, run_log, running_scan
from .discovery import describe_state
from .catalog import CATALOG, QUERIES, SEEDS, detect, ACTIVITY_LIMIT, DISCOVER_INTERVALS, EDITABLE, REFRESH_INTERVALS, next_runs, now, LIST_FIELDS, REPOSITORY_NAME, GitHub, Library, acquire, display, load, run_scan, safe_url, save, star_history
from . import health as health_checks, suggestions
from .whats_new import FEATURES, LATEST, LATEST_SLIDES
from .package_view import package_views

PAGE = os.environ.get("CATALOG_PATH", "/discord/libraries").rstrip("/")
PAGE_SIZES = (12, 24, 48)
PREVIEW_LIMIT = 5
SORTS = {
    "stars": "Stars", "health": "Health", "updated": "Last push", "name": "Name",
    "forks": "Forks", "released": "Release date", "created": "Creation date", "added": "Date added",
}
SORT_DIRECTIONS = {"asc": "Ascending", "desc": "Descending"}
SORT_LABELS = {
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
    "catalog": "Catalog", "fork": "Upstream fork", "push": "Push month",
    "language": "Language", "maintainer": "Maintainer", "owner": "GitHub owner",
}
DETAIL_TABS = {
    "overview": ("Overview", "book-open"),
    "health": ("Health", "heart-pulse"),
    "packages": ("Packages", "package"),
    "addons": ("Add-ons", "blocks"), "forks": ("Forks", "git-fork"),
    "issues": ("Issues", "circle-dot"), "pulls": ("Pull requests", "git-pull-request"),
    "commits": ("Commits", "git-commit"), "stars": ("Stars", "star"), "changes": ("Catalog changes", "history"),
    "edit": ("Suggest an edit", "message-square-plus"), "manage": ("Edit", "pencil"),
}
TAB_ORDER = ["overview", "health", "issues", "packages", "addons", "forks", "edit"]
HEADERS = {
    "Cache-Control": "private, no-store",
    "Vary": "Cookie",
    "Referrer-Policy": "same-origin",
}


def redirect(library_id: int = 0, *, tab: str = "", background: BackgroundTask | None = None) -> Redirect:
    target = f"{PAGE}?library={library_id}" if library_id else PAGE
    if library_id and tab:
        target += "&" + urlencode({"tab": tab})
    return Redirect(target, status_code=303, headers=HEADERS, background=background)


FIELD_NAMES = {
    "name": "Display name", "description": "Description", "documentation": "Documentation URL",
    "changelog": "Changelog URL", "maintainers": "Maintainers", "features": "Features",
    "parents": "Parent libraries", "health": "Health report",
}
HEALTH_TOPICS = {
    "score": "The score seems wrong", "status": "The status or verdict is wrong",
    "reasons": "A reason is wrong or missing", "releases": "Release info is wrong",
    "stars": "The star trend is wrong", "other": "Something else",
}


NEWS_LIMIT = 80


def news_feed(
    catalog: Any, rows: list[dict[str, Any]], excluded: set[int], first_days: dict[int, str] | None = None,
) -> dict[str, Any]:
    """Public "What's new": each recent run in detail, then earlier releases grouped by day."""
    by_repo = {row["repository"].casefold(): row for row in rows}
    by_id = {row["id"]: row for row in rows}
    excluded_repos = {row["repository"].casefold() for row in rows if row["id"] in excluded}
    runs = []
    for position, run in enumerate(catalog.history):
        previous = next((older.started for older in catalog.history[position + 1:] if older.finished), "")
        if not run.finished or run.action not in ("refresh-all", "discover", "auto", "refresh"):
            continue
        # Only the catalog's first import (more than half of today's catalog in one run) isn't news.
        bulk = len(run.added) > max(20, len(rows) // 2)
        # Older runs could record a long-published version as new; keep only releases published near the run.
        def fresh(change: Any) -> tuple[list[str], str]:
            row = by_id.get(change.id)
            # A real release has a publish date on or after the previous day; badge versions have none.
            stale = bool(change.release) and not (row and row["released"] and row["released"] > previous)
            if not stale:
                return change.items, change.release
            # The release entry is recorded first. Other change descriptions can also use arrows.
            first, *rest = change.items or [""]
            if first == f"First release {change.release}" or first.endswith(f" → {change.release}"):
                return rest, ""
            return change.items, ""
        changes = []
        for change in run.changes:
            if change.id in excluded:
                continue
            items, release = fresh(change)
            if items:
                changes.append({"row": by_id.get(change.id), "name": change.name, "repository": change.repository,
                                "items": items, "release": release})
        # Releases first, then the most changes; star-only changes last.
        changes.sort(key=lambda c: (not c["release"], all(i.endswith(("star", "stars")) for i in c["items"]), c["name"].casefold()))
        runs.append({
            "when": run.finished, "action": run.action, "message": run.message,
            "added": [] if bulk else [
                {"row": by_repo.get(repository.casefold()), "repository": repository}
                for repository in run.added
                if repository.casefold() not in excluded_repos
            ],
            "bulk_added": len(run.added) if bulk else 0,
            "gone": run.gone, "changes": changes, "detailed": bool(run.changes),
            "updated": run.updated, "new_commits": run.new_commits, "new_releases": run.new_releases,
            "star_change": run.star_change, "refreshed": run.refreshed, "total": run.total,
            "partial": run.action != "discover" and run.total > 0 and run.refreshed < run.total,
        })
    # Runs where nothing happened only add noise.
    runs = [
        run for run in runs
        if run["added"] or run["bulk_added"] or run["gone"] or run["changes"] or run["updated"] or run["partial"]
    ]
    releases = sorted(
        (row for row in rows if row["released"] and row["release"] and row["id"] not in excluded),
        key=lambda row: row["released"], reverse=True,
    )[:NEWS_LIMIT]
    days: dict[str, list[dict[str, Any]]] = {}
    for row in releases:
        days.setdefault(row["released"][:10], []).append(row)
    catalog_events = [
        {"when": run["when"], "kind": "added", **item} for run in runs for item in run["added"]
    ] + [
        {"when": run["when"], "kind": "removed", "row": None, "repository": repository} for run in runs for repository in run["gone"]
    ]
    discovered = {repository.casefold() for run in catalog.history for repository in run.added}
    oldest_check = min((run.started[:10] for run in catalog.history if run.finished), default="")
    first_days = first_days or {}
    for row in rows:
        if row["id"] in excluded or row["repository"].casefold() in discovered:
            continue
        # Older manual additions have only a snapshot day. Use it where scan history can account for discovery.
        first_day = first_days.get(row["id"], "")
        when = row.get("manually_added") or (first_day if first_day > oldest_check else "")
        if when:
            catalog_events.append({"when": when, "kind": "added", "row": row, "repository": row["repository"]})
    catalog_events.sort(key=lambda event: event["when"], reverse=True)
    return {"runs": runs[:10], "release_days": list(days.items()), "catalog_events": catalog_events}


def star_weeks_view(row: dict[str, Any]) -> dict[str, Any]:
    """GitHub's weekly star history, newest first, with each day's bar height (0..1) and date."""
    weeks = [item if isinstance(item, dict) else {"week": item[0], "total": item[1], "days": item[2] if len(item) > 2 else []}
             for item in row.get("star_weeks") or []]
    weeks.sort(key=lambda item: item["week"], reverse=True)
    peak = max((day for item in weeks for day in item["days"]), default=0) or 1
    today = datetime.now(UTC).date()
    view = []
    for item in weeks:
        start = datetime.fromisoformat(item["week"]).date()
        days = [
            {"date": (start + timedelta(days=offset)).isoformat(), "count": count, "height": count / peak,
             "future": start + timedelta(days=offset) > today}
            for offset, count in enumerate(item["days"])
        ]
        view.append({"week": item["week"], "total": item["total"], "days": days})
    total = sum(item["total"] for item in weeks)
    best = max(weeks, key=lambda item: item["total"], default=None)
    return {"weeks": view, "total": total, "best": best, "count": len(weeks)}


def is_owner(request: Request) -> bool:
    return bool(request.client and request.client.host in ("127.0.0.1", "::1")
                and request.headers.get("X-Catalog-Owner") == "1")


def repo_name(value: str) -> str:
    value = value.strip().removeprefix("https://github.com/").rstrip("/")
    if len(value) > 180 or not REPOSITORY_NAME.fullmatch(value) or value.split("/")[1] in (".", ".."):
        raise ValidationException("Use a public GitHub repository URL or owner/repository.")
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


def about_context(catalog: Any) -> dict[str, Any]:
    """Live numbers and the actual patterns the scanner uses, for the About page."""
    from . import catalog as source
    from .manifests import KNOWN_FILES
    from . import versions
    runs = [run for run in catalog.history if run.finished]
    last_refresh = next((run for run in runs if run.action in ("auto", "refresh-all")), None)
    last_discover = next((run for run in runs if run.action in ("auto", "discover")), None)
    libraries = list(catalog.libraries.values())
    return {
        "queries": source.QUERIES,
        "library_topics": sorted(source.LIBRARY_TOPICS),
        "patterns": [
            ("Says it's a Discord library", "WRAPPER", source.WRAPPER.pattern),
            ("Calls itself a library", "LIBRARY", source.LIBRARY.pattern),
            ("Looks like a bot, template or tool (rejected)", "PROJECT", source.PROJECT.pattern),
            ("Builds on another library (rejected as a wrapper)", "DEPENDENCY", source.DEPENDENCY.pattern),
            ("Topic match, but describes a bot or tool (rejected)", "TOPIC_REJECT", source.TOPIC_REJECT.pattern),
            ("Describes an add-on", "ADDON", source.ADDON.pattern),
            ("Names a known library", "PARENT_NAME", source.PARENT_NAME.pattern),
            ("Add-on word, then the library (“extension for discord.py”)", "ADDON_RELATION", source.ADDON_RELATION.pattern),
            ("Library, then the add-on word (“a hikari command handler”)", "ADDON_QUALIFIER", source.ADDON_QUALIFIER.pattern),
            ("A version number in a tag, branch or badge", "VERSION", versions.VERSION.pattern),
            ("A README image used as the banner", "BANNER", r"\b(?:banner|hero|header|cover|logo)\b"),
            ("Documentation link text", "DOCS_LINK", r"(?:api )?(?:docs|documentation|reference)|javadocs?"),
            ("Changelog link text", "CHANGELOG_LINK", r"change\s?log|release notes|version history|(?:github )?releases"),
            ("Changelog file in the repository root", "CHANGELOG_FILE", r"(?:change[_-]?log|changes|history|news)(?:\.[^.]+)?"),
            ("A maintainer in a “Maintainers” README section", "MAINTAINER", r"(?:https://github\.com/|(?<![\w/])@)([\w-]+)(?=[\s)\],]|$)"),
        ],
        "languages": sorted(((lang, sum(1 for lib in libraries if lib.language == lang)) for lang in {lib.language for lib in libraries}), key=lambda item: -item[1]),
        "with_banner": sum(1 for lib in libraries if lib.banner),
        "with_maintainers": sum(1 for lib in libraries if lib.maintainers),
        "with_changelog": sum(1 for lib in libraries if lib.changelog),
        "with_forks": sum(1 for lib in libraries if lib.top_forks),
        "release_sources": {name: sum(1 for lib in libraries if lib.release and (lib.release_source or "Release") == name) for name in ("Release", "Tag", "Badge", "Branch")},
        "edited": len(catalog.edits),
        "parents": sorted(source.PARENTS.items()),
        "features": list(source.FEATURES.items()),
        "files": sorted(KNOWN_FILES),
        "refresh_hours": catalog.refresh_hours, "discover_days": catalog.discover_days, "paused": catalog.paused,
        "discovery_page": catalog.discovery_page,
        "last_refresh": last_refresh, "last_discover": last_discover,
        "runs": len(runs),
        "with_commit": sum(1 for lib in libraries if lib.latest_commit),
        "with_pulse": sum(1 for lib in libraries if lib.pulse),
        "with_star_weeks": sum(1 for lib in libraries if lib.star_weeks),
        "health_weights": [(health_checks.SIGNALS[key][0], round(weight * 100)) for key, weight in health_checks.WEIGHTS.items()],
        "with_release": sum(1 for lib in libraries if lib.release),
        "with_docs": sum(1 for lib in libraries if lib.documentation),
        "with_packages": sum(1 for lib in libraries if lib.packages),
        "archived": sum(1 for lib in libraries if lib.archived),
        "by_evidence": sorted({lib.evidence for lib in libraries}),
        "evidence_counts": {name: sum(1 for lib in libraries if lib.evidence == name) for name in {lib.evidence for lib in libraries}},
        "total": len(libraries), "excluded": len(catalog.excluded),
    }


_assessed: tuple[tuple[int, int, int], Any, list[dict[str, Any]]] | None = None


async def assessed_catalog() -> tuple[Any, list[dict[str, Any]]]:
    """The catalog and its display rows with health attached. Scoring every library takes most of a
    page render, so the result is reused until the database file changes, or for ten minutes at most
    (health counts days since the last push and release)."""
    global _assessed
    try:
        stat = CATALOG.stat()
        key = (stat.st_mtime_ns, stat.st_size, int(time.monotonic() // 600))
    except OSError:
        key = (0, 0, int(time.monotonic() // 600))
    if _assessed is None or _assessed[0] != key:
        def build() -> tuple[Any, list[dict[str, Any]]]:
            catalog = load()
            rows = [display(lib, catalog.edits.get(lib.id, {})) for lib in catalog.libraries.values()]
            health_checks.assess_catalog(rows, star_history())
            return catalog, rows
        catalog, rows = await asyncio.to_thread(build)
        _assessed = (key, catalog, rows)
    return _assessed[1], _assessed[2]


def recent_releases(rows: list[dict[str, Any]], limit: int = 8) -> dict[str, Any]:
    """The home page's release strip: the newest releases first, and how many landed this week."""
    released = sorted((row for row in rows if row["released"] and row["release"]), key=lambda row: row["released"], reverse=True)
    week = (datetime.now(UTC) - timedelta(days=7)).isoformat()[:10]
    return {"week": sum(1 for row in released if row["released"] >= week), "rows": released[:limit]}


GITHUB_REPOSITORY = re.compile(r"^\s*(?:https?://)?(?:www\.)?(?:github\.com/)?([A-Za-z0-9-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?\s*$")


def search_matches(query: str, repo: dict[str, Any], readme: str) -> bool:
    """Whether one of discovery's GitHub searches would return this repository, worked out locally
    (GitHub allows 30 searches a minute). Phrases match word by word, as GitHub's search does."""
    words = lambda text: " " + " ".join(re.findall(r"[a-z0-9]+", text.casefold())) + " "
    topics = {topic.casefold() for topic in repo.get("topics") or ()}
    if (topic := re.fullmatch(r"topic:(\S+)", query)):
        return topic[1].casefold() in topics
    field = re.search(r"in:(description|readme)", query)
    text = words(readme if field and field[1] == "readme" else repo.get("description") or "")
    return all(words(phrase) in text for phrase in re.findall(r'"([^"]+)"', query))


async def detection_check(text: str, catalog: Any) -> dict[str, Any]:
    """Owner tool: would discovery pick this repository up, and why or why not."""
    match = GITHUB_REPOSITORY.match(text)
    if not match:
        return {"error": "Enter a GitHub repository, like owner/name or its github.com link."}
    name = f"{match[1]}/{match[2]}"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "discord-library-catalog"}
    try:
        async with aiohttp.ClientSession(
            base_url="https://api.github.com", headers=headers, timeout=aiohttp.ClientTimeout(total=15),
        ) as session, asyncio.timeout(30):
            github = GitHub(session, os.environ.get("GITHUB_TOKEN", ""))
            repo = await github.get("/repos/" + name, optional=True)
            if not repo:
                return {"error": f"GitHub has no public repository called {name}."}
            name = repo["full_name"]
            readme = await github.get(f"/repos/{name}/readme", optional=True, raw=True)
    except (aiohttp.ClientError, TimeoutError):
        return {"error": "GitHub didn't answer in time. Try again in a moment."}
    found = detect(repo, readme or "")
    queries = [query for query in QUERIES if search_matches(query, repo, readme or "")]
    library = catalog.libraries.get(repo["id"])
    seeded = name.casefold() in {seed.casefold() for seed in SEEDS}
    found_by_search = bool(queries) or seeded
    return {
        "repository": name, "url": repo["html_url"], "description": repo.get("description") or "",
        "language": repo.get("language") or "", "stars": repo.get("stargazers_count", 0),
        "topics": repo.get("topics") or [], "fork": repo.get("fork", False), "has_readme": bool(readme),
        "detection": found, "queries": queries, "seeded": seeded,
        "verdict": (
            "detected" if found.accepted and found_by_search
            else "accepted-unseen" if found.accepted
            else "rejected"
        ),
        "library": library, "excluded": repo["id"] in catalog.excluded,
    }


async def fetch_library(repository: str, parents: tuple[str, ...] | None = None, *, pending: str = "") -> Library:
    """Load a repository from GitHub as a catalog entry, accepted whatever discovery would say.
    With `parents` None, add-on parents are worked out the way discovery would."""
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "discord-library-catalog"}
    try:
        async with aiohttp.ClientSession(
            base_url="https://api.github.com", headers=headers, timeout=aiohttp.ClientTimeout(total=10),
        ) as session, asyncio.timeout(20):
            github = GitHub(session, os.environ.get("GITHUB_TOKEN", ""))
            repo = await github.get("/repos/" + repository, optional=True)
            if repo and parents is None:
                readme = await github.get(f"/repos/{repo['full_name']}/readme", optional=True, raw=True)
                parents = tuple(detect(repo, readme or "").parents)
            library = await github.inspect(repo, known=True, previous_parents=parents or ()) if repo else None
    except (aiohttp.ClientError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail=" ".join(("GitHub could not load this repository.", pending)).strip()) from exc
    if library is None:
        raise ValidationException("GitHub could not find a public repository with a detected language.")
    return library


class DiscordLibrariesController(Controller):
    path = PAGE

    @get("/summary.json", cache=False, sync_to_thread=True)
    def summary(self) -> dict[str, Any]:
        """A small public summary for the site's home page spotlight."""
        catalog = load()
        excluded = set(catalog.excluded)
        active = [lib for key, lib in catalog.libraries.items() if key not in excluded]
        # Counted the same way as the catalog header: forks also count as wrappers or add-ons.
        wrappers = [lib for lib in active if not lib.parents]
        originals = [lib for lib in wrappers if not lib.fork]
        addons = [lib for lib in active if lib.parents and not lib.fork]

        def card(lib: Library) -> dict[str, Any]:
            return {
                "id": lib.id, "name": lib.name, "language": lib.language, "stars": lib.stars,
                "avatar": lib.avatar, "pushed": lib.pushed, "release": lib.release,
                "parents": [parent.split("/")[-1] for parent in lib.parents][:2],
            }

        by_stars = lambda libs: sorted(libs, key=lambda lib: lib.stars, reverse=True)
        languages: dict[str, int] = {}
        for lib in originals:
            languages[lib.language] = languages.get(lib.language, 0) + 1
        popular = [name for name, count in sorted(languages.items(), key=lambda item: -item[1]) if count >= 4][:8]
        return {
            "wrappers": len(wrappers), "addons": sum(1 for lib in active if lib.parents),
            "forks": sum(1 for lib in active if lib.fork), "languages": len({lib.language for lib in wrappers}),
            "updated": catalog.updated,
            "top": [card(lib) for lib in by_stars(originals)[:8]],
            "active": [card(lib) for lib in sorted(
                (lib for lib in originals if lib.stars >= 20), key=lambda lib: lib.pushed, reverse=True,
            )[:8]],
            "addons_top": [card(lib) for lib in by_stars(addons)[:8]],
            "by_language": {
                name: [card(lib) for lib in by_stars(lib for lib in originals if lib.language == name)[:6]]
                for name in popular
            },
        }

    @get("/", cache=False)
    async def page(
        self, request: Request, q: FromQuery[str] = "", language: FromQuery[str] = "",
        sort: FromQuery[str] = "stars", direction: FromQuery[str] = "", library: FromQuery[int] = 0,
        excluded: FromQuery[bool] = False, kind: FromQuery[str] = "",
        fork: FromQuery[str] = "", status: FromQuery[str] = "", license: FromQuery[str] = "",
        feature: FromQuery[str] = "", resources: FromQuery[str] = "",
        activity: FromQuery[int] = 0, min_stars: FromQuery[str] = "",
        parent: FromQuery[str] = "", dependency: FromQuery[str] = "", health: FromQuery[str] = "",
        view: FromQuery[str] = "catalog", group: FromQuery[str] = "", group_view: FromQuery[str] = "",
        p: FromQuery[int] = 1, size: FromQuery[int] = 12, surprise: FromQuery[bool] = False,
        addon_page: FromQuery[int] = 1, catalog_fork_page: FromQuery[int] = 1, top_fork_page: FromQuery[int] = 1,
        submitted: FromQuery[bool] = False, review: FromQuery[bool] = False, settings: FromQuery[str] = "", admin: FromQuery[str] = "",
        suggestion_error: FromQuery[str] = "", tab: FromQuery[str] = "overview", section: FromQuery[str] = "",
        activity_state: FromQuery[str] = "", upstream: FromQuery[str] = "", tabsearch: FromQuery[str] = "", within: FromQuery[str] = "",
        check: FromQuery[str] = "", log: FromQuery[str] = "",
    ) -> Template | Redirect:
        owner = is_owner(request)
        if tabsearch and within != "tab":
            # The search bar's "only this tab" toggle was off: search the whole catalog.
            kind = fork = parent = upstream = ""
            view = "catalog"
        settings = "look" if settings in ("true", "navbar") else settings if settings in ("look", "account", "cards", "health", "features", "about", "embeds", "images", "suggest", "news") else ""
        admin = "review" if review or admin == "true" else admin if admin in ("review", "updates", "tools") else ""
        if not owner and (admin or excluded):
            raise PermissionDeniedException()
        if library:
            settings = admin = ""
        lock = acquire()
        if lock:
            lock.close()
        catalog, rows = await assessed_catalog()
        rows = list(rows)
        first_days = (
            await asyncio.to_thread(first_catalog_days)
            if sort == "added" or (settings == "news" and section == "catalog") else {}
        )
        added_dates = {}
        if sort == "added":
            discoveries = {
                repository.casefold(): run.finished
                for run in reversed(catalog.history) if run.finished
                for repository in run.added
            }
            added_dates = {
                row["id"]: row["manually_added"] or row["discovered_at"]
                or discoveries.get(row["repository"].casefold()) or first_days.get(row["id"], "")
                for row in rows
            }
        selected = next((row for row in rows if row["id"] == library), None)
        if library and (selected is None or (library in catalog.excluded and not owner)):
            raise NotFoundException("Library not found.")
        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in rows if row["id"] not in excluded_ids]
        by_repository = {row["repository"].casefold(): row for row in active_rows}
        preview_tools = os.environ.get("CATALOG_PREVIEW_TOOLS") == "1"
        tour_library = None
        if (not selected and not settings and not admin) or preview_tools or settings == "features":
            candidates = [row for row in active_rows if not row["fork"] and row["banner"] and row["release"]]
            pool = sorted(candidates or active_rows, key=lambda row: row["stars"], reverse=True)[:20]
            if pool:
                tour_library = choice(pool)

        card_examples = {}
        if settings == "cards":
            for row in sorted(active_rows, key=lambda row: (
                bool(row["banner"]), bool(row["fork"] and row["archived"]), row["stars"],
            ), reverse=True):
                kind = "fork" if row["fork"] else "addon" if row["parents"] else "library"
                card_examples.setdefault(kind, row)

        def fork_library(row: dict[str, Any]) -> str:
            """The library a fork belongs to: a fork of an add-on counts under the library it extends."""
            if row["parents"]:
                return row["parents"][0]
            root = row["fork_source"] or row["fork_parent"]
            known = by_repository.get(root.casefold()) if root else None
            return known["parents"][0] if known and known["parents"] else root
        related = []
        related_forks = []
        if selected:
            repository = selected["repository"].casefold()
            related = [
                row for row in active_rows if repository in (parent.casefold() for parent in row["parents"])
            ]
            related.sort(key=lambda row: (row["stars"], row["pushed"]), reverse=True)
            related_forks = sorted(
                (row for row in active_rows if row["id"] != library and repository in (
                    row["fork_parent"].casefold(), row["fork_source"].casefold(),
                )),
                key=lambda row: (row["stars"], row["pushed"]), reverse=True,
            )
        rows = [row for row in rows if (row["id"] in excluded_ids) == excluded]
        languages = sorted({row["language"] for row in rows}, key=str.casefold)
        licenses = sorted({row["license"] for row in rows if row["license"]}, key=str.casefold)
        features = sorted({item for row in rows for item in row["features"]}, key=str.casefold)
        stars_threshold = int(min_stars) if min_stars.isascii() and min_stars.isdecimal() and len(min_stars) <= 9 else 0
        view = view if view in VIEWS else "catalog"
        if view == "catalog" or (group_view and group_view != view):
            group = ""
        filters = dict(
            q=q, language=language, kind=kind, fork=fork, status=status, license=license,
            feature=feature, resources=resources, activity=activity, min_stars=stars_threshold,
            parent=parent, dependency=dependency, upstream=upstream,
            health=health if health in health_checks.HEALTH_FILTERS else "",
        )
        terms = q.casefold().split()
        cutoff = (datetime.now(UTC) - timedelta(days=activity)).date().isoformat() if activity in (30, 90, 365) else ""
        sort = sort if sort in SORTS else "stars"
        direction = direction if direction in SORT_DIRECTIONS else ""
        descending = direction == "desc" if direction else sort != "name"
        size = size if size in PAGE_SIZES else PAGE_SIZES[0]

        def group_name(row: dict[str, Any]) -> str:
            if view == "fork":
                if not row["fork"]:
                    return "Original repositories"
                return row["fork_source"] or row["fork_parent"] or "Upstream unavailable"
            if view == "push":
                return row["pushed"][:7] or "Unknown"
            if view == "owner":
                return row["repository"].split("/", 1)[0]
            if view == "maintainer":
                return ", ".join(sorted(set(row["maintainers"]), key=str.casefold)) or "No listed maintainers"
            return row["language"]

        def group_label(name: str) -> str:
            if view == "push" and name != "Unknown":
                return datetime.strptime(name, "%Y-%m").strftime("%B %Y")
            return name

        def searchable_text(row: dict[str, Any]) -> str:
            return " ".join((
                row["repository"], row["name"], row["description"], row["language"],
                row["fork_parent"], row["fork_source"], *row["topics"],
                *row["features"], *row["maintainers"], *row["parents"],
            )).casefold()

        def matches_filters(row: dict[str, Any]) -> bool:
            return (
                (not language or row["language"] == language)
                and (kind not in ("wrapper", "addon") or bool(row["parents"]) == (kind == "addon"))
                and (fork not in ("original", "fork") or row["fork"] == (fork == "fork"))
                and (status not in ("active", "archived") or row["archived"] == (status == "archived"))
                and (not license or row["license"] == license)
                and (not feature or feature in row["features"])
                and (resources not in ("documentation", "changelog", "release") or bool(row[resources]))
                and (not cutoff or row["pushed"][:10] >= cutoff)
                and row["stars"] >= filters["min_stars"]
                and (not filters["health"] or health_checks.matches(row["health"], filters["health"]))
                and (not parent or parent.casefold() in (item.casefold() for item in row["parents"]))
                and (not upstream or fork_library(row).casefold() == upstream.casefold())
                and (not dependency or any(
                    dependency.casefold() in item.casefold() for package in row["packages"]
                    for item in (*package["dependencies"], *package["development"])
                ))
                and (not group or group_name(row).casefold() == group.casefold())
            )

        scoped_rows = [row for row in rows if matches_filters(row)]
        search_rows = [(row, searchable_text(row)) for row in scoped_rows]
        visible = [row for row, text in search_rows if all(term in text for term in terms)]
        visible.sort(key=lambda row: row["name"].casefold(), reverse=sort == "name" and descending)
        if sort == "health":
            visible.sort(key=lambda row: (row["health"]["score"], row["stars"]), reverse=descending)
        elif sort in ("stars", "forks"):
            key = "stars" if sort == "stars" else "fork_count"
            # Ties go to the most recently active in either direction.
            visible.sort(key=lambda row: row["pushed"], reverse=True)
            visible.sort(key=lambda row: row[key] if row[key] is not None else -1, reverse=descending)
            if sort == "forks":
                visible.sort(key=lambda row: row["fork_count"] is None)
        elif sort == "added":
            visible.sort(key=lambda row: added_dates[row["id"]], reverse=descending)
            visible.sort(key=lambda row: not added_dates[row["id"]])
        elif sort != "name":
            key = "pushed" if sort == "updated" else sort
            visible.sort(key=lambda row: row[key], reverse=descending)
            visible.sort(key=lambda row: not row[key])
        if view == "push":
            visible.sort(key=lambda row: row["pushed"][:7], reverse=sort != "updated" or descending)
            visible.sort(key=lambda row: not row["pushed"])
        elif view != "catalog":
            # Language groups go largest first; other groupings stay alphabetical.
            group_sizes = Counter(group_name(row) for row in visible) if view == "language" else Counter()
            visible.sort(key=lambda row: (
                group_name(row) in ("No listed maintainers", "Upstream unavailable", "Original repositories"),
                -group_sizes[group_name(row)],
                group_name(row).casefold(),
            ))

        page_count = max(1, (len(visible) + size - 1) // size)
        p = min(max(p, 1), page_count)
        start = (p - 1) * size

        def url(**updates: str | int) -> str:
            query = {**filters, "sort": sort if sort != "stars" else "", "direction": direction,
                     "size": size if size != PAGE_SIZES[0] else 0}
            query.update(excluded="true" if excluded else "", p=p if p > 1 else 0,
                         view=view if view != "catalog" else "", group=group)
            query.update(updates)
            encoded = urlencode({key: val for key, val in query.items() if val})
            return f"{PAGE}?{encoded}" if encoded else PAGE

        # A fork can also be catalogued as a library or add-on. Keep the surprise pools distinct
        # unless the visitor explicitly asks for forks.
        surprise_candidates = [row for row in visible if not row["fork"]] if kind in ("wrapper", "addon") and fork != "fork" else visible
        if surprise and not library and not settings and not admin:
            destination = url(library=choice(surprise_candidates)["id"], surprise="true") if surprise_candidates else url()
            return Redirect(destination, status_code=303, headers=HEADERS)

        addons: dict[str, list[dict[str, Any]]] = {}
        fork_groups: dict[str, list[dict[str, Any]]] = {}
        grouped: dict[str, list[dict[str, Any]]] = {}
        wrappers = []
        mixed_sections: dict[str, list[dict[str, Any]]] = {}
        if view == "catalog" and not kind and fork != "fork":
            mixed_sections = {"Libraries": [], "Add-ons": [], "Forks": []}
        for row in visible if mixed_sections else visible[start:start + size]:
            if view != "catalog":
                grouped.setdefault(group_name(row), []).append(row)
            elif fork == "fork":
                fork_groups.setdefault(fork_library(row) or "", []).append(row)
            elif mixed_sections:
                section_name = "Forks" if row["fork"] else "Add-ons" if row["parents"] else "Libraries"
                if len(mixed_sections[section_name]) < PREVIEW_LIMIT:
                    mixed_sections[section_name].append(row)
            elif row["parents"]:
                for repository in row["parents"]:
                    if not parent or repository.casefold() == parent.casefold():
                        addons.setdefault(repository.casefold(), []).append(row)
            else:
                wrappers.append(row)
        tab = "addons" if tab == "ecosystem" else tab if tab in DETAIL_TABS and (tab != "manage" or owner) else "overview"
        def detail_page(items: list[dict[str, Any]], requested: int) -> tuple[list[dict[str, Any]], int, int]:
            limit = PAGE_SIZES[0]
            pages = max(1, (len(items) + limit - 1) // limit)
            current = min(max(requested, 1), pages)
            offset = (current - 1) * limit
            return items[offset:offset + limit], current, pages

        related_page, addon_page, addon_pages = detail_page(related, addon_page)
        catalog_forks, catalog_fork_page, catalog_fork_pages = detail_page(related_forks, catalog_fork_page)
        ranked_forks = sorted(
            selected["top_forks"] or [], key=lambda row: (row["stars"], row["pushed"]), reverse=True,
        ) if selected and tab == "forks" else []
        top_forks, top_fork_page, top_fork_pages = detail_page(ranked_forks, top_fork_page)

        def pagination_url(field: str, number: int) -> str:
            if field == "p":
                return url(p=number)
            pages = {"addon_page": addon_page} if tab == "addons" else {
                "catalog_fork_page": catalog_fork_page, "top_fork_page": top_fork_page,
            }
            pages[field] = number
            return url(library=library, tab=tab, **{key: page for key, page in pages.items() if page > 1})

        library_changes = [
            (run.finished, change.items, change.release, change.health)
            for run in catalog.history if run.finished
            for change in run.changes if change.id == library and (change.items or change.health)
        ] if selected and tab == "changes" else []
        if library_changes and selected.get("star_weeks"):
            # GitHub's daily star counts replace the catalog's own "+N stars" lines, so stars aren't counted twice.
            library_changes = [
                (finished, kept, release, health_items) for finished, items, release, health_items in library_changes
                if (kept := [item for item in items if not item.endswith((" star", " stars"))]) or health_items
            ]
        if selected and tab == "changes":
            oldest = min([finished[:10] for finished, _, _, _ in library_changes] + [(datetime.now(UTC) - timedelta(days=30)).date().isoformat()])
            for week in star_weeks_view(selected)["weeks"]:
                for day in week["days"]:
                    if day["count"] and day["date"] >= oldest:
                        label = f"+{day['count']} star{'s' if day['count'] != 1 else ''} on GitHub"
                        library_changes.append((day["date"] + "T23:59:59+00:00", [label], "", []))
            library_changes.sort(key=lambda entry: entry[0], reverse=True)

        # Open first and by default; "all" is the last filter. Counts are of the recent items the catalog keeps.
        activity_states = {"open": "Open", "closed": "Closed"}
        if tab == "pulls":
            activity_states = {"open": "Open", "merged": "Merged", "closed": "Closed", "draft": "Draft"}
        activity_states["all"] = "All"
        activity_state = activity_state if activity_state in activity_states else "open"
        items = selected.get("recent_issues" if tab == "issues" else "recent_pulls") if selected and tab in ("issues", "pulls") else None
        activity_counts = Counter(item["state"] for item in items or [])
        activity_counts["all"] = len(items or [])
        activity_rows = [
            item for item in items or [] if activity_state == "all" or item["state"] == activity_state
        ][:ACTIVITY_LIMIT]
        wrapper_count = sum(not row["parents"] for row in rows)
        # The filter strip above the bottom bar: every add-on parent, fork upstream or language
        # in the current preset, most common first. Picking one is the same as "Only these".
        strip_kind = "" if library or settings or admin else (
            "addon" if kind == "addon" else "fork" if fork == "fork" else "language" if view == "language" else ""
        )
        strip_counts: Counter[str] = Counter()
        for row in active_rows if strip_kind else []:
            if strip_kind == "addon":
                strip_counts.update(dict.fromkeys(row["parents"], 1))
            elif strip_kind == "fork" and row["fork"] and fork_library(row):
                strip_counts[fork_library(row)] += 1
            elif strip_kind == "language" and row["language"]:
                strip_counts[row["language"]] += 1
        strip_options = strip_counts.most_common()
        forks_tab = fork == "fork" and not kind
        tab_languages = sorted({
            row["language"] for row in rows if row["language"]
            and (kind not in ("addon", "wrapper") or bool(row["parents"]) == (kind == "addon"))
            and (not forks_tab or row["fork"])
        } | ({language} if language else set()))
        reset_filters = {
            "kind": kind, "fork": "fork" if forks_tab else "",
            "view": "fork" if forks_tab else "language" if view == "language" else "",
            "excluded": "true" if excluded else "",
        }
        reset_query = urlencode({key: value for key, value in reset_filters.items() if value})
        headers = HEADERS
        if selected:
            headers = {
                **HEADERS,
                "X-Catalog-Library": quote(selected["name"][:120], safe=""),
                "X-Catalog-Repository": selected["repository"],
                "X-Catalog-Tab": tab,
                "X-Catalog-Tab-Name": quote(DETAIL_TABS[tab][0], safe=""),
            }
        return Template(
            template_name="discord_library_catalog.html.jinja2", headers=headers,
            context={
                "page": PAGE, "url": url, "rows": wrappers, "matches": len(visible), "mixed_sections": mixed_sections,
                "surprise_pick": surprise and selected is not None and tab == "overview",
                "surprise_count": len(surprise_candidates),
                "search_index": [
                    {"name": row["name"], "repo": row["repository"], "lang": row["language"],
                     "href": url(library=row["id"]), "stars": row["stars"], "search": text}
                    for row, text in search_rows
                ] if not selected else [],
                "total": len(rows), "result_start": start + 1 if visible else 0,
                "result_end": min(start + size, len(visible)), "page_number": p,
                "page_count": page_count,
                "page_sizes": PAGE_SIZES, "size": size, "languages": languages, "licenses": licenses,
                "features": features, "filters": filters, "sort": sort, "sorts": SORTS, "direction": direction,
                "sort_directions": SORT_DIRECTIONS, "sort_label": SORT_LABELS[sort][descending], "selected": selected,
                "added_dates": added_dates,
                "view": view, "views": VIEWS, "group": group, "group_label": group_label, "grouped": grouped,
                "zip_languages": [(value, value) for value in languages], "tab_languages": tab_languages,
                "forks_tab": forks_tab, "filter_reset_url": f"{PAGE}?{reset_query}" if reset_query else PAGE,
                "zip_licenses": [(value, value) for value in licenses],
                "zip_features": [(value, value) for value in features],
                "wrapper_count": wrapper_count, "addon_count": len(rows) - wrapper_count,
                "fork_count": sum(row["fork"] for row in rows),
                "busy": owner and lock is None, "catalog": catalog, "now_iso": now(), "fields": EDITABLE,
                "owner": owner, "submitted": submitted, "review": admin == "review", "settings": settings, "admin": admin, "field_names": FIELD_NAMES,
                "refresh_intervals": REFRESH_INTERVALS, "discover_intervals": DISCOVER_INTERVALS,
                "next_runs": next_runs(catalog) if admin == "updates" else {},
                "log_run": (next((run for run in catalog.history if run.started == log), None) or (
                    (current := running_scan()) and current["started"] == log and {**current, "finished": ""}
                ) or None) if admin == "updates" and log else None,
                "running_scan": running_scan() if admin == "updates" and lock is None else None,
                "log_lines": run_log(log) if admin == "updates" and log else [],
                "discovery_cursors": describe_state() if admin == "updates" else [],
                "excluded_rows": [
                    display(catalog.libraries[key], catalog.edits.get(key, {}))
                    for key in catalog.excluded if key in catalog.libraries
                ] if admin == "tools" else [],
                "check_query": check[:200] if admin == "tools" else "", "discovery_query_count": len(QUERIES),
                "check": await detection_check(check[:200], catalog) if admin == "tools" and check.strip() else None,
                "tab_order": TAB_ORDER + (["manage"] if owner else []),
                "suggestion_error": suggestion_error[:200],
                "package_views": package_views(
                    selected.get("packages") or [],
                    f"https://github.com/{selected['repository']}/blob/{quote(selected.get('default_branch') or 'HEAD', safe='')}",
                ) if selected and tab == "packages" else [],
                "detail_tab": tab, "detail_tabs": DETAIL_TABS, "activity_state": activity_state,
                "library_changes": library_changes,
                "star_weeks": star_weeks_view(selected) if selected and tab == "stars" else None,
                "health_filters": health_checks.HEALTH_FILTERS, "health_topics": HEALTH_TOPICS,
                "feature_updates": FEATURES, "features_latest": LATEST, "latest_slides": LATEST_SLIDES,
                "preview_tools": preview_tools, "tour_library": tour_library, "card_examples": card_examples,
                "health_alternatives": health_checks.alternatives(selected, active_rows) if selected and tab == "health" else [],
                "activity_available": items is not None, "activity_rows": activity_rows, "activity_states": activity_states, "activity_counts": activity_counts,
                "suggestions": suggestions.pending() if admin == "review" else [],
                "overrides": catalog.edits.get(library, {}),
                "excluded": excluded, "is_excluded": library in excluded_ids,
                "can_refresh": bool(catalog.libraries),
                "addons": dict(sorted(addons.items(), key=lambda item: (-max(r["stars"] for r in item[1]), item[0]))),
                "strip_kind": strip_kind, "strip_options": strip_options,
                "about": about_context(catalog) if settings == "about" else {},
                "news": news_feed(catalog, rows, excluded_ids, first_days) if settings == "news" else [],
                "recent_releases": recent_releases(rows) if not settings and not library and not admin else None,
                "news_section": section if section in ("releases", "activity", "catalog") else "releases",
                "fork_groups": dict(sorted(fork_groups.items(), key=lambda item: (not item[0], -max(r["stars"] for r in item[1]), item[0].casefold()))),
                "related": related_page, "related_count": len(related),
                "related_forks": catalog_forks, "related_fork_count": len(related_forks), "top_forks": top_forks,
                "addon_page": addon_page, "addon_pages": addon_pages,
                "catalog_fork_page": catalog_fork_page, "catalog_fork_pages": catalog_fork_pages,
                "top_fork_page": top_fork_page, "top_fork_pages": top_fork_pages, "pagination_url": pagination_url,
                "by_repository": by_repository, "list_fields": LIST_FIELDS,
            },
        )

    @post("/suggest", status_code=303, request_max_body_size=12_288)
    async def suggest(self, request: Request) -> Redirect:
        form = await request.form()
        library_id = 0
        try:
            kind = form.get("kind")
            catalog = load()
            note = str(form.get("note", "")).strip()
            if len(note) > 1000:
                raise ValidationException("The note must be 1,000 characters or fewer.")
            if kind == "addition":
                repository = repo_name(str(form.get("repository", "")))
                if any(lib.repository.casefold() == repository.casefold() for lib in catalog.libraries.values()):
                    raise ValidationException("This repository is already in the catalog.")
                field = ""
                value = edit_value("parents", form.get("parents", ""), repository)
            elif kind == "health":
                identifier = str(form.get("library", ""))
                library_id = int(identifier) if identifier.isdecimal() and len(identifier) <= 16 else 0
                library = catalog.libraries.get(library_id)
                if not library or library_id in catalog.excluded:
                    library_id = 0
                    raise ValidationException("Choose an included library to report.")
                topic = str(form.get("topic", ""))
                if topic not in HEALTH_TOPICS:
                    raise ValidationException("Choose what looks wrong.")
                if len(note) < 5:
                    raise ValidationException("Tell us a little about what's wrong.")
                repository, field, value = library.repository, "health", HEALTH_TOPICS[topic]
            elif kind == "edit":
                identifier = str(form.get("library", ""))
                library_id = int(identifier) if identifier.isdecimal() and len(identifier) <= 16 else 0
                library = catalog.libraries.get(library_id)
                field = str(form.get("field", ""))
                if not library or library_id in catalog.excluded:
                    library_id = 0
                    raise ValidationException("Choose an included library to correct.")
                if field not in EDITABLE:
                    raise ValidationException("Choose a library and a field to correct.")
                repository = library.repository
                value = edit_value(field, form.get("value"), repository)
            else:
                raise ValidationException("Choose a suggestion type.")
            try:
                suggestions.submit(library_id, repository, field, value, note)
            except ValueError as exc:
                raise ValidationException(str(exc)) from exc
        except ValidationException as exc:
            back = "health" if kind == "health" else "edit"
            query = urlencode({"suggestion_error": exc.detail, **({"library": library_id, "tab": back} if library_id else {"settings": "suggest"})})
            return Redirect(f"{PAGE}?{query}", status_code=303, headers=HEADERS)
        query = urlencode({"submitted": "true", **({"library": library_id, "tab": "health" if kind == "health" else "edit"} if library_id else {"settings": "suggest"})})
        return Redirect(f"{PAGE}?{query}", status_code=303, headers=HEADERS)

    @staticmethod
    async def approve_addition(item: suggestions.Suggestion) -> Library:
        parents = tuple(part.strip() for part in item.value.split(",") if part.strip())
        return await fetch_library(item.repository, parents, pending="The suggestion is still pending.")

    @post("/manage", status_code=303)
    async def manage(self, request: Request) -> Redirect:
        if not is_owner(request):
            raise PermissionDeniedException()
        form = await request.form()
        action = form.get("action")
        if action in ("schedule", "pause", "resume", "restart"):
            refresh, discover = str(form.get("refresh_hours", "")), str(form.get("discover_days", ""))
            if action == "schedule" and not (
                refresh.isdecimal() and int(refresh) in REFRESH_INTERVALS
                and discover.isdecimal() and int(discover) in DISCOVER_INTERVALS
            ):
                raise ValidationException("Choose update intervals.")
            handle = acquire()
            if handle is None:
                # A run is in progress; schedule changes wait for it rather than racing its save.
                return Redirect(PAGE + "?admin=updates", status_code=303, headers=HEADERS)
            with handle:
                catalog = load()
                if action == "schedule":
                    catalog.refresh_hours, catalog.discover_days = int(refresh), int(discover)
                elif action == "restart":
                    catalog.paused, catalog.schedule_anchor = False, now()
                else:
                    catalog.paused = action == "pause"
                save(catalog)
            return Redirect(PAGE + "?admin=updates", status_code=303, headers=HEADERS)
        if action not in ("discover", "refresh-all", "refresh", "edit", "reset", "exclude", "restore", "approve", "reject", "add", "keep-out"):
            raise ValidationException("Unknown catalog action.")
        # Actions started from Tools → "Would discovery find it?" go back to that check.
        checked = str(form.get("check", ""))[:200]
        back_to_check = (lambda: Redirect(f"{PAGE}?{urlencode({'admin': 'tools', 'check': checked})}#detection-check", status_code=303, headers=HEADERS)) if checked else None
        if action in ("add", "keep-out"):
            repository = str(form.get("repository", ""))
            if not REPOSITORY_NAME.fullmatch(repository):
                raise ValidationException("Choose a repository.")
            library = await fetch_library(repository)
            handle = acquire()
            if handle is None:
                raise HTTPException(status_code=409, detail="A GitHub scan is running. Try again when it's done.")
            with handle:
                catalog = load()
                if action == "add":
                    catalog.add_manually(library)
                else:
                    catalog.libraries.setdefault(library.id, library)
                    if library.id not in catalog.excluded:
                        catalog.excluded.append(library.id)
                catalog.message = f"Kept {library.repository} out of the catalog." if action == "keep-out" else f"Added {library.repository}."
                save(catalog)
            return back_to_check() if back_to_check else redirect(library.id)
        library_id = 0
        if action in ("refresh", "edit", "reset", "exclude", "restore"):
            try:
                library_id = int(str(form.get("library", "")))
            except ValueError:
                raise ValidationException("Choose a library.") from None
            if library_id <= 0:
                raise ValidationException("Choose a library.")

        handle = acquire()
        if handle is None:
            return redirect(library_id, tab="manage" if action in ("edit", "reset", "exclude", "restore") else "")
        background = None
        try:
            catalog = load()
            if action in ("approve", "reject"):
                identifier = str(form.get("suggestion", ""))
                item = suggestions.get_pending(int(identifier)) if identifier.isdecimal() and len(identifier) <= 16 else None
                if not item:
                    raise NotFoundException("Suggestion not found.")
                if action == "approve" and item.field == "health":
                    pass  # A health report changes nothing by itself; approving marks it as handled.
                elif action == "approve":
                    if item.library:
                        if item.library not in catalog.libraries:
                            raise NotFoundException("Library not found.")
                        catalog.edits.setdefault(item.library, {})[item.field] = item.value
                    else:
                        library = await self.approve_addition(item)
                        catalog.add_manually(library)
                    save(catalog)
                suggestions.finish(item.id, "approved" if action == "approve" else "rejected")
                return Redirect(PAGE + "?admin=review", status_code=303, headers=HEADERS)
            if library_id and library_id not in catalog.libraries:
                raise NotFoundException("Library not found.")
            if action in ("discover", "refresh-all", "refresh"):
                task = BackgroundTask(run_scan, os.environ.get("GITHUB_TOKEN", ""), action, library_id, handle)
                response = redirect(library_id, background=task)
                if back_to_check and action == "refresh":
                    response = back_to_check()
                    response.background = task
                background = task
                return response

            if action == "exclude":
                if library_id not in catalog.excluded:
                    catalog.excluded.append(library_id)
                catalog.message = "Excluded from the catalog."
            elif action == "restore":
                if library_id in catalog.excluded:
                    catalog.excluded.remove(library_id)
                catalog.message = "Restored to the catalog."
            elif action == "reset":
                catalog.edits.pop(library_id, None)
                catalog.message = "Restored GitHub values."
            else:
                original = display(catalog.libraries[library_id], {})
                overrides: dict[str, str] = {}
                for field in EDITABLE:
                    value = edit_value(field, form.get(field), original["repository"])
                    baseline = original[field]
                    if isinstance(baseline, list):
                        baseline = ", ".join(baseline)
                    if value != baseline:
                        overrides[field] = value
                if overrides:
                    catalog.edits[library_id] = overrides
                else:
                    catalog.edits.pop(library_id, None)
                catalog.message = "Saved library edits."
            save(catalog)
        finally:
            if background is None:
                handle.close()
        if back_to_check and action in ("exclude", "restore"):
            return back_to_check()
        return redirect(library_id, tab="manage" if action in ("edit", "reset", "exclude", "restore") else "")
