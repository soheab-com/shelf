"""Catalog home listing and public JSON summary controller."""

from __future__ import annotations

from collections import Counter
from datetime import UTC, date, datetime
from heapq import nlargest
from math import log10
from random import choice
from typing import Any
from urllib.parse import urlencode, urlsplit

import msgspec
from litestar import Controller, Litestar, Request, Response, get
from litestar.enums import MediaType
import aiohttp
from litestar.exceptions import NotFoundException, PermissionDeniedException
from litestar.params import FromQuery
from litestar.response import Redirect, Template

from shelf.catalog import health as health_checks
from shelf.catalog.store import first_catalog_days, snapshot
from shelf.catalog.detection import safe_url
from shelf.refresh.feature_tracking import tracking
from shelf.models import Library
from shelf.catalog.search import normalize
from shelf.db.database import database
from shelf.web.controllers.favorites import favorite_ids
from shelf.web.controllers.common import (
    HEADERS,
    PAGE_SIZES,
    PREVIEW_SIZES,
    SORT_DIRECTIONS,
    SORT_LABELS,
    SORTS,
    VIEWS,
    assessed_catalog,
    base_context,
    is_owner,
    library_url,
    recent_releases,
    route_url,
    scan_busy,
    tour_library_for,
    tour_people_library_for,
)

PUSH_WINDOWS = {
    0: "Any time",
    7: "Last 7 days",
    14: "Last 14 days",
    30: "Last 30 days",
    60: "Last 60 days",
    90: "Last 90 days",
    180: "Last 180 days",
    365: "Last year",
}


def _legacy_redirect(
    app: Litestar,
    *,
    library: int,
    tab: str,
    activity_state: str,
    settings: str,
    admin: str,
    review: bool,
    section: str,
    check: str,
    log: str,
    submitted: bool,
    suggestion_error: str,
    surprise: bool,
    share_library: str,
    format: str,
) -> Redirect | None:
    """Redirect legacy single-page query URLs (?library=, ?settings=, ?admin=) to dedicated routes."""
    if library:
        extra: dict[str, str | int] = {}
        if activity_state:
            extra["activity_state"] = activity_state
        if submitted:
            extra["submitted"] = "true"
        if suggestion_error:
            extra["suggestion_error"] = suggestion_error
        if surprise:
            extra["surprise"] = "true"
        return Redirect(
            library_url(app, library, tab, **extra), status_code=302, headers=HEADERS
        )
    if review or admin:
        target = "review" if review or admin == "true" else admin
        if target in ("review", "updates", "tools"):
            params = {k: v for k, v in (("check", check), ("log", log)) if v}
            return Redirect(
                route_url(app, f"admin-{target}", query=params),
                status_code=302,
                headers=HEADERS,
            )
    if settings:
        if settings == "news":
            query = {"section": section} if section else None
            return Redirect(
                route_url(app, "catalog-news", query=query),
                status_code=302,
                headers=HEADERS,
            )
        if settings == "suggest":
            params = {
                k: v
                for k, v in (
                    ("submitted", "true" if submitted else ""),
                    ("suggestion_error", suggestion_error),
                )
                if v
            }
            return Redirect(
                route_url(app, "catalog-suggest", query=params),
                status_code=302,
                headers=HEADERS,
            )
        if settings == "about":
            return Redirect(
                route_url(app, "catalog-about"), status_code=302, headers=HEADERS
            )
        normalized = "look" if settings in ("true", "account") else settings
        if normalized in (
            "look",
            "cards",
            "health",
            "features",
            "navbar",
            "embeds",
            "images",
        ):
            query = {"share_library": share_library} if share_library else {}
            if normalized in ("embeds", "images") and format:
                query["format"] = format
            return Redirect(
                route_url(app, f"settings-{normalized}", query=query),
                status_code=302,
                headers=HEADERS,
            )
    return None


BANNER_LIMIT = 6_000_000
BANNER_HOSTS = (
    "raw.githubusercontent.com",
    "repository-images.githubusercontent.com",
    "user-images.githubusercontent.com",
    "images.githubusercontent.com",
    "github.com",
)


# (catalog revision, encoded summary.json)
_summary: tuple[str, bytes] | None = None

class CatalogController(Controller):
    path = "/"

    @get("/banner/{library_id:int}", name="catalog-banner", cache=False, opt={"asset": True})
    async def banner(self, library_id: int) -> Response[bytes]:
        """A library's banner from this origin, so the page can measure how bright it is and only dim
        bright ones in dark mode. It serves catalog banners only, never an arbitrary address."""
        catalog, _ = await assessed_catalog()
        library = catalog.libraries.get(library_id)
        url = safe_url((library.banner or "") if library else "")
        if not url or library_id in set(catalog.excluded):
            raise NotFoundException()
        parsed = urlsplit(url)
        if parsed.scheme != "https" or parsed.hostname not in BANNER_HOSTS:
            raise NotFoundException()
        try:
            async with aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=15),
                headers={"User-Agent": "discord-library-catalog", "Accept": "image/*"},
            ) as session, session.get(url) as upstream:
                media = upstream.headers.get("Content-Type", "").split(";")[0].strip()
                if upstream.status != 200 or not media.startswith("image/"):
                    raise NotFoundException()
                body = await upstream.content.read(BANNER_LIMIT + 1)
        except (aiohttp.ClientError, TimeoutError) as exc:
            raise NotFoundException() from exc
        if len(body) > BANNER_LIMIT:
            raise NotFoundException()
        return Response(
            body,
            media_type=media,
            headers={
                "Cache-Control": "public, max-age=86400",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
            },
        )

    @get("/summary.json", name="catalog-summary", cache=False)
    async def summary(self, request: Request) -> Response[bytes]:
        """A small public summary for the site's home page spotlight, built once per catalog
        revision (feature refreshes run inside scans, which change the revision)."""
        global _summary
        revision = await database.catalog_cache_key()
        if _summary is None or _summary[0] != revision:
            _summary = (revision, msgspec.json.encode(await self._summary(request)))
        return Response(_summary[1], media_type=MediaType.JSON, headers={"Cache-Control": "no-cache"})

    async def _summary(self, request: Request) -> dict[str, Any]:
        catalog = await snapshot()
        excluded = set(catalog.excluded)
        active = [lib for key, lib in catalog.libraries.items() if key not in excluded]
        wrappers = [lib for lib in active if not lib.parents]
        originals = [lib for lib in wrappers if not lib.fork]
        addons = [lib for lib in active if lib.parents and not lib.fork]

        def card(lib: Library) -> dict[str, Any]:
            return {
                "id": lib.id,
                "href": library_url(request.app, lib.id),
                "name": lib.name,
                "language": lib.language,
                "stars": lib.stars,
                "avatar": lib.avatar,
                "pushed": lib.pushed,
                "release": lib.release,
                "parents": [parent.split("/")[-1] for parent in lib.parents][:2],
            }

        by_stars = lambda libs: sorted(libs, key=lambda lib: lib.stars, reverse=True)
        languages: dict[str, int] = {}
        for lib in originals:
            languages[lib.language] = languages.get(lib.language, 0) + 1
        popular = [
            name
            for name, count in sorted(languages.items(), key=lambda item: -item[1])
            if count >= 4
        ][:8]
        features, _ = await tracking.all_features()
        latest = max(
            (lib for lib in wrappers if lib.release and lib.released),
            key=lambda lib: lib.released,
            default=None,
        )
        return {
            "features": [
                {
                    "key": item.key,
                    "title": item.title,
                    "released": item.adoption.released_count,
                    "total": item.adoption.total_libraries,
                    "active": item.adoption.active_count - item.adoption.released_count,
                }
                for item in features
                if item.adoption and item.adoption.total_libraries
            ],
            "latest_release": {"name": latest.name, "release": latest.release, "released": latest.released}
            if latest
            else None,
            "wrappers": len(wrappers),
            "addons": sum(1 for lib in active if lib.parents),
            "forks": sum(1 for lib in active if lib.fork),
            "languages": len({lib.language for lib in wrappers}),
            "updated": catalog.updated,
            "top": [card(lib) for lib in by_stars(originals)[:8]],
            "active": [
                card(lib)
                for lib in sorted(
                    (lib for lib in originals if lib.stars >= 20),
                    key=lambda lib: lib.pushed,
                    reverse=True,
                )[:8]
            ],
            "addons_top": [card(lib) for lib in by_stars(addons)[:8]],
            "by_language": {
                name: [
                    card(lib)
                    for lib in by_stars(
                        lib for lib in originals if lib.language == name
                    )[:6]
                ]
                for name in popular
            },
        }

    @get("/whats-new/tour", name="catalog-whats-new-tour")
    async def whats_new_tour(self, request: Request) -> Template:
        catalog, rows = await assessed_catalog()
        excluded = set(catalog.excluded)
        active = [row for row in rows if row["id"] not in excluded]
        return Template(
            "components/whats_new_tour.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(request, nav_section="catalog", owner=False, busy=False),
                "tour_library": tour_library_for(active),
                "tour_people_library": tour_people_library_for(active),
            },
        )

    @get("/", name="catalog-home", cache=False)
    async def index(
        self,
        request: Request,
        q: FromQuery[str] = "",
        language: FromQuery[str] = "",
        sort: FromQuery[str] = "",
        direction: FromQuery[str] = "",
        excluded: FromQuery[bool] = False,
        kind: FromQuery[str] = "",
        fork: FromQuery[str] = "",
        status: FromQuery[str] = "",
        license: FromQuery[str] = "",
        feature: FromQuery[str] = "",
        resources: FromQuery[str] = "",
        activity: FromQuery[int] = -1,
        custom_activity: FromQuery[str] = "",
        min_stars: FromQuery[str] = "",
        parent: FromQuery[str] = "",
        dependency: FromQuery[str] = "",
        health: FromQuery[str] = "",
        min_health: FromQuery[str] = "",
        view: FromQuery[str] = "catalog",
        group: FromQuery[str] = "",
        group_view: FromQuery[str] = "",
        p: FromQuery[int] = 1,
        size: FromQuery[int] = 12,
        preview: FromQuery[int] = PREVIEW_SIZES[0],
        surprise: FromQuery[bool] = False,
        tabsearch: FromQuery[str] = "",
        within: FromQuery[str] = "",
        # Legacy single-page query parameters redirected cleanly to their new routes
        library: FromQuery[int] = 0,
        tab: FromQuery[str] = "",
        activity_state: FromQuery[str] = "",
        settings: FromQuery[str] = "",
        admin: FromQuery[str] = "",
        review: FromQuery[bool] = False,
        section: FromQuery[str] = "",
        check: FromQuery[str] = "",
        log: FromQuery[str] = "",
        submitted: FromQuery[bool] = False,
        suggestion_error: FromQuery[str] = "",
        share_library: FromQuery[str] = "",
        format: FromQuery[str] = "",
    ) -> Template | Redirect | Response[list[dict[str, Any]]]:
        if redirected := _legacy_redirect(
            request.app,
            library=library,
            tab=tab,
            activity_state=activity_state,
            settings=settings,
            admin=admin,
            review=review,
            section=section,
            check=check,
            log=log,
            submitted=submitted,
            suggestion_error=suggestion_error,
            surprise=surprise,
            share_library=share_library,
            format=format,
        ):
            return redirected

        owner = is_owner(request)
        if not owner and excluded:
            raise PermissionDeniedException()
        if tabsearch and within != "tab":
            kind = fork = parent = upstream = ""
            view = "catalog"
        else:
            upstream = request.query_params.get("upstream", "")

        query = normalize(q)
        terms = query.split()
        compact = query.replace(" ", "")
        autocomplete = request.query_params.get("autocomplete") == "1"
        if autocomplete and len(query) < 2:
            return Response([], headers=HEADERS)

        busy = scan_busy(owner)
        catalog, all_rows = await assessed_catalog(request, card_reviews=not autocomplete)
        rows = list(all_rows)
        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in rows if row["id"] not in excluded_ids]
        by_repository = {row["repository"].casefold(): row for row in active_rows}

        def fork_upstream(row: dict[str, Any]) -> str:
            return row["fork_source"] or row["fork_parent"] or ""

        def repository_kind(row: dict[str, Any]) -> str:
            if row["fork"]:
                return "fork"
            return "addon" if row["parents"] else "wrapper"

        def matches_repository_type(row: dict[str, Any]) -> bool:
            if fork == "fork":
                return row["fork"] and (
                    kind not in ("wrapper", "addon")
                    or bool(row["parents"]) == (kind == "addon")
                )
            if kind in ("wrapper", "addon"):
                return repository_kind(row) == kind
            return fork != "original" or not row["fork"]

        rows = [row for row in rows if (row["id"] in excluded_ids) == excluded]
        stars_threshold = (
            int(min_stars)
            if min_stars.isascii() and min_stars.isdecimal() and len(min_stars) <= 9
            else 0
        )
        view = view if view in VIEWS else "catalog"
        if view == "catalog" or (group_view and group_view != view):
            group = ""
        combined_catalog = view == "catalog" and not kind and fork != "fork"
        flat_search = combined_catalog and bool(terms)
        overview_preview = combined_catalog and not terms
        browsing = not (terms or excluded)
        status = status if status in ("active", "archived", "any") else ""
        health = (
            health if health in health_checks.HEALTH_FILTERS or health == "any" else ""
        )
        if custom_activity.isascii() and custom_activity.isdecimal():
            try:
                custom_days = int(custom_activity)
            except ValueError:
                pass
            else:
                if custom_days > 0:
                    activity = custom_days
        activity = max(-1, activity)
        use_activity_defaults = browsing and status != "archived" and health != "dead"
        default_status = "active" if use_activity_defaults else ""
        default_health = "alive" if use_activity_defaults else ""
        default_activity = 90 if use_activity_defaults else 0
        activity_days = default_activity if activity == -1 else activity
        min_health = (
            str(int(min_health))
            if min_health.isascii() and min_health.isdecimal()
            and len(min_health) <= 3 and int(min_health) <= 100
            else ""
        )
        health_threshold = int(min_health or 0)
        filters = dict(
            q=q,
            language=language,
            kind=kind,
            fork=fork,
            status="" if status == "any" else status or default_status,
            license=license,
            feature=feature,
            resources=resources,
            activity=activity_days,
            min_stars=stars_threshold,
            parent=parent,
            dependency=dependency,
            upstream=upstream,
            health="" if health == "any" else health or default_health,
            min_health=min_health,
        )
        now = datetime.now(UTC)
        cutoff = (
            date.fromordinal(max(1, now.date().toordinal() - activity_days)).isoformat()
            if filters["activity"]
            else ""
        )
        sort_choice = sort if sort in SORTS else ""
        sort = sort_choice or (
            "relevance" if terms else "recommended" if browsing else "stars"
        )
        direction = direction if direction in SORT_DIRECTIONS else ""
        descending = direction == "desc" if direction else sort != "name"
        size = size if size in PAGE_SIZES else PAGE_SIZES[0]
        preview = preview if preview in PREVIEW_SIZES else PREVIEW_SIZES[0]

        def group_name(row: dict[str, Any]) -> str:
            if view == "fork":
                if not row["fork"]:
                    return "Original repositories"
                return fork_upstream(row) or "Upstream unavailable"
            if view == "push":
                return row["pushed"][:7] or "Unknown"
            if view == "owner":
                return row["repository"].split("/", 1)[0]
            if view == "maintainer":
                return (
                    ", ".join(sorted(set(row["maintainers"]), key=str.casefold))
                    or "No listed maintainers"
                )
            return row["language"]

        def group_label(name: str) -> str:
            if view == "push" and name != "Unknown":
                return datetime.strptime(name, "%Y-%m").strftime("%B %Y")
            return name

        def matches_filters(row: dict[str, Any]) -> bool:
            return (
                (not language or row["language"] == language)
                and matches_repository_type(row)
                and (not overview_preview or not (row["fork"] and row["parents"]))
                and (
                    filters["status"] not in ("active", "archived")
                    or row["archived"] == (filters["status"] == "archived")
                )
                and (not license or row["license"] == license)
                and (not feature or feature in row["features"])
                and (
                    resources not in ("documentation", "changelog", "release")
                    or bool(row[resources])
                )
                and (not cutoff or row["pushed"][:10] >= cutoff)
                and row["stars"] >= filters["min_stars"]
                and row["health"]["score"] >= health_threshold
                and (
                    not filters["health"]
                    or health_checks.matches(row["health"], filters["health"])
                )
                and (
                    not parent
                    or parent.casefold() in (item.casefold() for item in row["parents"])
                )
                and (
                    not upstream or fork_upstream(row).casefold() == upstream.casefold()
                )
                and (
                    not dependency
                    or any(
                        dependency.casefold() in item.casefold()
                        for package in row["packages"]
                        for item in (*package["dependencies"], *package["development"])
                    )
                )
                and (not group or group_name(row).casefold() == group.casefold())
            )

        scoped_rows = [row for row in rows if matches_filters(row)]
        if terms:
            scores = {
                row["id"]: row["search_entry"].score(query, terms, compact)
                for row in scoped_rows
            }
            visible = [row for row in scoped_rows if scores[row["id"]]]
        else:
            scores = {}
            visible = scoped_rows

        if autocomplete:
            matches = nlargest(
                7, visible, key=lambda row: (scores[row["id"]], row["stars"])
            )
            return Response(
                [
                    {
                        "name": row["name"],
                        "repo": row["repository"],
                        "lang": row["language"],
                        "href": library_url(request.app, row["id"]),
                        "avatar": safe_url(row["avatar"] or ""),
                        "fork": row["fork"],
                        "addon": bool(row["parents"]),
                    }
                    for row in matches
                ],
                headers=HEADERS,
            )

        languages = sorted({row["language"] for row in rows}, key=str.casefold)
        licenses = sorted(
            {row["license"] for row in rows if row["license"]}, key=str.casefold
        )
        features = sorted(
            {item for row in rows for item in row["features"]}, key=str.casefold
        )
        first_days = await first_catalog_days() if sort == "added" else {}
        added_dates = {}
        if sort == "added":
            discoveries = {
                repository.casefold(): run.finished
                for run in reversed(catalog.history)
                if run.finished
                for repository in run.added
            }
            added_dates = {
                row["id"]: row["manually_added"]
                or row["discovered_at"]
                or discoveries.get(row["repository"].casefold())
                or first_days.get(row["id"], "")
                for row in rows
            }

        visible.sort(
            key=lambda row: row["name"].casefold(),
            reverse=sort == "name" and descending,
        )
        if sort == "relevance":
            visible.sort(
                key=lambda row: (scores.get(row["id"], 0), row["stars"]),
                reverse=descending,
            )
        elif sort == "recommended":

            def recommendation(row: dict[str, Any]) -> tuple[bool, float, str, int]:
                push_age = health_checks.days_since(row["pushed"], now)
                recency = 90 / (90 + push_age) if push_age is not None else 0
                # Health already accounts for adoption. Cap the extra lifetime-star bonus.
                popularity = min(log10(1 + row["stars"]) / 3, 1)
                score = 0.5 * row["health"]["score"] + 30 * recency + 20 * popularity
                maintained = row["health"]["status"] in ("active", "maintained")
                return maintained, score, row["pushed"], row["stars"]

            visible.sort(key=recommendation, reverse=descending)
        elif sort == "health":
            visible.sort(
                key=lambda row: (row["health"]["score"], row["stars"]),
                reverse=descending,
            )
        elif sort in ("stars", "forks"):
            key = "stars" if sort == "stars" else "fork_count"
            visible.sort(key=lambda row: row["pushed"], reverse=True)
            visible.sort(
                key=lambda row: row[key] if row[key] is not None else -1,
                reverse=descending,
            )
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
            visible.sort(
                key=lambda row: row["pushed"][:7],
                reverse=sort != "updated" or descending,
            )
            visible.sort(key=lambda row: not row["pushed"])
        elif view != "catalog":
            group_sizes = (
                Counter(group_name(row) for row in visible)
                if view == "language"
                else Counter()
            )
            visible.sort(
                key=lambda row: (
                    group_name(row)
                    in (
                        "No listed maintainers",
                        "Upstream unavailable",
                        "Original repositories",
                    ),
                    -group_sizes[group_name(row)],
                    group_name(row).casefold(),
                )
            )

        page_count = max(1, (len(visible) + size - 1) // size)
        p = min(max(p, 1), page_count)
        start = (p - 1) * size

        home_path = request.app.route_reverse("catalog-home")

        def url_params(**updates: str | int) -> dict[str, str | int]:
            query = {
                **filters,
                "status": status,
                "health": health,
                "activity": activity,
                "sort": sort_choice,
                "direction": direction,
                "size": size if size != PAGE_SIZES[0] else 0,
                "preview": preview if preview != PREVIEW_SIZES[0] else 0,
            }
            query.update(
                excluded="true" if excluded else "",
                p=p if p > 1 else 0,
                view=view if view != "catalog" else "",
                group=group,
            )
            query.update(updates)
            # Zero explicitly disables the overview's push window.
            return {
                key: value
                for key, value in query.items()
                if (value not in ("", -1) if key == "activity" else value)
            }

        def url(**updates: str | int) -> str:
            encoded = urlencode(url_params(**updates))
            return f"{home_path}?{encoded}" if encoded else home_path

        if surprise:
            if visible:
                picked = choice(visible)["id"]
                surprise_pool = (
                    "fork"
                    if fork == "fork"
                    else "add-on"
                    if kind == "addon"
                    else "library"
                    if kind == "wrapper"
                    else "result"
                )
                destination = library_url(
                    request.app,
                    picked,
                    surprise="true",
                    surprise_count=len(visible),
                    surprise_pool=surprise_pool,
                )
            else:
                destination = url()
            return Redirect(destination, status_code=303, headers=HEADERS)

        addons: dict[str, list[dict[str, Any]]] = {}
        fork_groups: dict[str, list[dict[str, Any]]] = {}
        grouped: dict[str, list[dict[str, Any]]] = {}
        wrappers = []
        mixed_sections: dict[str, list[dict[str, Any]]] = {}
        section_names = {"wrapper": "Libraries", "addon": "Add-ons", "fork": "Forks"}
        if overview_preview:
            mixed_sections = {heading: [] for heading in section_names.values()}
        for row in visible if mixed_sections else visible[start : start + size]:
            if view != "catalog":
                grouped.setdefault(group_name(row), []).append(row)
            elif fork == "fork":
                fork_groups.setdefault(fork_upstream(row), []).append(row)
            elif mixed_sections:
                section_name = section_names[repository_kind(row)]
                if len(mixed_sections[section_name]) < preview:
                    mixed_sections[section_name].append(row)
            elif row["parents"] and not flat_search:
                for repository in row["parents"]:
                    if not parent or repository.casefold() == parent.casefold():
                        addons.setdefault(repository.casefold(), []).append(row)
            else:
                wrappers.append(row)

        def pagination_url(_field: str, number: int) -> str:
            return url(p=number)

        kind_counts = Counter(map(repository_kind, rows))
        strip_kind = (
            "addon"
            if kind == "addon"
            else "fork"
            if fork == "fork"
            else "language"
            if view == "language"
            else ""
        )
        strip_counts: Counter[str] = Counter()
        for row in active_rows if strip_kind else []:
            if strip_kind == "addon" and matches_repository_type(row):
                strip_counts.update(dict.fromkeys(row["parents"], 1))
            elif (
                strip_kind == "fork"
                and row["fork"]
                and (upstream_name := fork_upstream(row))
            ):
                strip_counts[upstream_name] += 1
            elif strip_kind == "language" and row["language"]:
                strip_counts[row["language"]] += 1
        strip_options = strip_counts.most_common()
        forks_tab = fork == "fork" and not kind
        tab_languages = sorted(
            {
                row["language"]
                for row in rows
                if row["language"]
                and matches_repository_type(row)
            }
            | ({language} if language else set())
        )
        reset_filters = {
            "kind": kind,
            "fork": "fork" if forks_tab else "",
            "view": "fork" if forks_tab else "language" if view == "language" else "",
            "excluded": "true" if excluded else "",
        }
        reset_query = urlencode(
            {k: value for k, value in reset_filters.items() if value}
        )

        return Template(
            template_name="pages/catalog.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="catalog",
                    catalog=catalog,
                    owner=owner,
                    busy=busy,
                ),
                "url": url,
                "favorite_ids": await favorite_ids(request) if not excluded else set(),
                "health_score_params": url_params(min_health="", p=0),
                "custom_activity_params": url_params(activity="", p=0),
                "push_windows": PUSH_WINDOWS,
                "rows": wrappers,
                "matches": len(visible),
                "mixed_sections": mixed_sections,
                "preview": preview,
                "preview_sizes": sorted(PREVIEW_SIZES),
                "default_preview_size": PREVIEW_SIZES[0],
                "preview_params": url_params(preview=0, p=0),
                "surprise_count": len(visible),
                "total": len(rows),
                "result_start": start + 1 if visible else 0,
                "result_end": min(start + size, len(visible)),
                "page_number": p,
                "page_count": page_count,
                "page_sizes": PAGE_SIZES,
                "size": size,
                "languages": languages,
                "licenses": licenses,
                "features": features,
                "filters": filters,
                "filter_choices": {
                    "status": status,
                    "health": health,
                    "activity": activity,
                },
                "filter_defaults": {
                    "status": default_status,
                    "health": default_health,
                    "activity": default_activity,
                },
                "sort": sort,
                "sort_choice": sort_choice,
                "flat_search": flat_search,
                "sorts": SORTS,
                "direction": direction,
                "sort_directions": SORT_DIRECTIONS,
                "sort_label": SORT_LABELS[sort][descending],
                "added_dates": added_dates,
                "view": view,
                "views": VIEWS,
                "group": group,
                "group_label": group_label,
                "grouped": grouped,
                "zip_languages": [(value, value) for value in languages],
                "tab_languages": tab_languages,
                "forks_tab": forks_tab,
                "filter_reset_url": f"{home_path}?{reset_query}"
                if reset_query
                else home_path,
                "zip_licenses": [(value, value) for value in licenses],
                "zip_features": [(value, value) for value in features],
                "wrapper_count": kind_counts["wrapper"],
                "addon_count": kind_counts["addon"],
                "fork_count": kind_counts["fork"],
                "health_filters": health_checks.HEALTH_FILTERS,
                "excluded": excluded,
                "addons": dict(
                    sorted(
                        addons.items(),
                        key=lambda item: (-max(r["stars"] for r in item[1]), item[0]),
                    )
                ) if sort != "recommended" else addons,
                "strip_kind": strip_kind,
                "strip_options": strip_options,
                "recent_releases": recent_releases(rows),
                "fork_groups": dict(
                    sorted(
                        fork_groups.items(),
                        key=lambda item: (
                            not item[0],
                            -max(r["stars"] for r in item[1]),
                            item[0].casefold(),
                        ),
                    )
                ) if sort != "recommended" else fork_groups,
                "pagination_url": pagination_url,
                "by_repository": by_repository,
            },
        )
