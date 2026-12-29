"""Catalog home listing and public JSON summary controller."""

from __future__ import annotations

from collections import Counter, defaultdict
from datetime import UTC, date, datetime
from heapq import nlargest
from math import log10
from random import choice
from typing import Any
from urllib.parse import urlencode

from litestar import Controller, Request, Response, get
from litestar.enums import MediaType
from litestar.exceptions import PermissionDeniedException
from litestar.params import FromQuery
from litestar.response import Redirect, Template

from shelf.catalog import health as health_checks
from shelf.catalog.store import first_catalog_days
from shelf.catalog.detection import safe_url
from shelf.catalog.search import normalize
from shelf.catalog.intent_search import rank_intent
from shelf.catalog.understanding import NOTHING, known, understand
from shelf.web.controllers.favorites import favorite_ids
from shelf.refresh.feature_tracking import tracking
from shelf.web import summary, usage
from shelf.web.assessment import catalog_search_rows
from shelf.web.compare_hints import feature_hint, hints
from shelf.web.icons import language_color, language_icon
from shelf.web.controllers.common import (
    card_avatar,
    alphabetical,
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
    repository_kind,
    scan_busy,
    tour_library_for,
    tour_examples,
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


RESOURCE_FILTERS = {
    "documentation": "Documentation",
    "homepage": "Project website",
    "changelog": "Changelog",
    "release": "GitHub release",
    "packages": "Package manifest",
}


def autocomplete_response(
    request: Request,
    rows: list[dict[str, Any]],
    scores: dict[int, int | float],
) -> Response[list[dict[str, Any]]]:
    matches = nlargest(
        7, (row for row in rows if scores.get(row["id"])),
        key=lambda row: (scores[row["id"]], row["stars"]),
    )
    return Response(
        [
            {
                "id": row["id"],
                "name": row["name"],
                "repo": row["repository"],
                "lang": row["language"],
                "lang_icon": language_icon(row["language"]),
                "lang_color": language_color(row["language"]),
                "href": library_url(request.app, row["id"]),
                "avatar": safe_url(row["avatar"] or ""),
                "fork": row["fork"],
                "addon": bool(row["parents"]),
            }
            for row in matches
        ],
        headers=HEADERS,
    )


COMPARE_FIELDS = (
    ("Repository details", (("Type", "kind"), ("Language", "language"), ("License", "license"),
                 ("Works with", "parents"), ("Stars", "stars"), ("Forks", "fork_count"))),
    ("Maintenance and activity", (("Status", "status"), ("Health score", "score"),
                                  ("Last push", "pushed"), ("Latest release", "release"),
                                  ("Releases in the past year", "release_count"),
                                  ("Contributors in the past year", "contributor_count"),
                                  ("Open issues and PRs", "open_items"))),
    ("Links", (("Documentation", "documentation"),
                                ("Website", "homepage"), ("Changelog", "changelog"))),
)


def comparison_value(row: dict[str, Any], key: str) -> Any:
    if key == "kind":
        return repository_kind(row["fork"], row["parents"])
    if key == "status":
        return row["health"]["status"]
    if key in {"score", "release_count", "contributor_count"}:
        return row["health"].get(key)
    if key == "parents":
        return frozenset(value.strip().casefold() for value in row.get(key, ()))
    if key in {"documentation", "homepage", "changelog"}:
        return bool(safe_url(row.get(key) or ""))
    if key == "release":
        return row["release"], row["released"][:10] if row["release"] else ""
    if key == "pushed":
        return (row.get("pushed") or "")[:10]
    value = row.get(key)
    return value.strip().casefold() if isinstance(value, str) else value


def comparison_ideas(rows: list[dict[str, Any]], excluded: set[int]) -> list[list[dict[str, Any]]]:
    """Up to six languages with their three most starred active libraries. The closest contests come first."""
    languages = defaultdict(list)
    for row in sorted(rows, key=lambda row: row["stars"] or 0, reverse=True):
        if row["language"] and row["id"] not in excluded and not (row["parents"] or row["fork"] or row["archived"]):
            languages[row["language"]].append(row)
    contests = [libraries[:3] for libraries in languages.values() if len(libraries) > 1]
    return sorted(contests, key=lambda libraries: libraries[1]["stars"] or 0, reverse=True)[:6]


def reads_descriptions(request: Request) -> bool:
    return request.cookies.get("catalog-health-ai") != "off"


class CatalogController(Controller):
    path = "/"

    @get("/summary.json", name="catalog-summary", cache=False)
    async def summary(self, request: Request) -> Response[bytes]:
        """A small public summary for soheab.com's home page spotlight."""
        return Response(await summary.encoded(request.app), media_type=MediaType.JSON, headers={"Cache-Control": "no-cache"})

    @get("/understand", name="catalog-understand", cache=False)
    async def understand(self, request: Request) -> Response[dict[str, list[str]]]:
        """What the AI makes of a description. Only Shelf's own pages can ask, and not for who turned it off."""
        found = NOTHING
        if request.headers.get("x-shelf-ask") == "1" and reads_descriptions(request):
            found = await understand(request.query_params.get("q", "")[:300].strip())
        return Response({"understood": list(found.labels)}, headers={**HEADERS, "Cache-Control": "no-store"})

    @get("/whats-new/tour", name="catalog-whats-new-tour")
    async def whats_new_tour(self, request: Request) -> Template:
        catalog, rows = await assessed_catalog()
        excluded = set(catalog.excluded)
        active = [row for row in rows if row["id"] not in excluded]
        return Template(
            "components/whats-new-tour.html.jinja2",
            headers={**HEADERS, "Cache-Control": "no-store"},
            context={
                **await base_context(request, nav_section="catalog", owner=False, busy=False),
                "tour_library": tour_library_for(active),
                **tour_examples(active),
                "tour_people_library": tour_people_library_for(active),
            },
        )

    @get("/compare", name="catalog-compare", cache=False)
    async def compare(self, request: Request) -> Template:
        repositories = request.query_params.get("repos", "")[:4096]
        fields = [repo.strip()[:200] for repo in repositories.split(",") if repo.strip()][:4]
        catalog, rows = await assessed_catalog(request)
        excluded = set(catalog.excluded)
        by_name = {row["repository"].casefold(): row for row in rows if row["id"] not in excluded}
        selected = []
        missing = []
        for name in dict.fromkeys(name.casefold() for name in fields if name):
            row = by_name.get(name)
            if row:
                selected.append(row)
            else:
                missing.append(name)
        tracked_features = []
        if len(selected) > 1:
            features, _ = await tracking.all_features()
            names = [row["repository"].casefold() for row in selected]
            compared_names = set(names)
            for feature in features:
                if feature.adoption is None:
                    continue
                peers = {
                    peer.repository: peer
                    for group in feature.adoption.peers_by_language.values()
                    for peer in group
                    if peer.repository in compared_names
                }
                if peers:
                    statuses = [peers.get(name) for name in names]
                    matches = len({
                        (peer.status, peer.version) if peer else None
                        for peer in statuses
                    }) == 1
                    tracked_features.append((feature, statuses, matches, feature_hint(feature)))
        return Template(
            "pages/compare.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request, nav_section="compare", catalog=catalog,
                    owner=is_owner(request), busy=False,
                ),
                "compare_repositories": ",".join(fields),
                "compare_rows": selected,
                "compare_missing": missing,
                "compare_ideas": comparison_ideas(rows, excluded) if not selected else [],
                "compare_groups": COMPARE_FIELDS,
                "compare_hints": hints(selected) if len(selected) > 1 else {},
                "compare_tracked_features": tracked_features,
                "compare_same": {
                    key for _, fields_in_group in COMPARE_FIELDS for _, key in fields_in_group
                    if selected and all(
                        comparison_value(row, key) == comparison_value(selected[0], key)
                        for row in selected[1:]
                    )
                },
                "compare_safe_url": safe_url,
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
    ) -> Template | Redirect | Response[list[dict[str, Any]]]:
        owner = is_owner(request)
        if not owner and excluded:
            raise PermissionDeniedException()
        if tabsearch and within != "tab":
            kind = fork = parent = upstream = ""
            view = "catalog"
        else:
            upstream = request.query_params.get("upstream", "")
        kind = kind if kind in ("wrapper", "addon") else ""
        fork = fork if fork in ("original", "fork") else ""

        intent = request.query_params.get("intent") == "1"
        if intent:
            q = q[:300].strip()
        query = normalize(q)
        terms = query.split()
        compact = query.replace(" ", "")
        autocomplete = request.query_params.get("autocomplete") == "1"
        if autocomplete and len(query) < 2:
            return Response([], headers=HEADERS)

        if autocomplete and set(request.query_params) <= {"q", "autocomplete"}:
            catalog, search_rows = await catalog_search_rows()
            excluded_ids = set(catalog.excluded)
            scores = {
                row["id"]: row["search_entry"].score(query, terms, compact)
                for row in search_rows if row["id"] not in excluded_ids
            }
            return autocomplete_response(request, search_rows, scores)

        busy = scan_busy(owner)
        catalog, all_rows = await assessed_catalog(request, card_reviews=not autocomplete)
        rows = list(all_rows)
        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in rows if row["id"] not in excluded_ids]
        by_repository = {row["repository"].casefold(): row for row in active_rows}

        def fork_upstream(row: dict[str, Any]) -> str:
            return row["fork_source"] or row["fork_parent"] or ""

        def matches_repository_type(row: dict[str, Any]) -> bool:
            if fork == "fork":
                return row["fork"] and (
                    kind not in ("wrapper", "addon")
                    or bool(row["parents"]) == (kind == "addon")
                )
            if kind in ("wrapper", "addon"):
                return repository_kind(row["fork"], row["parents"]) == kind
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
        resources = resources if resources in RESOURCE_FILTERS else ""
        filters = dict(
            q=q,
            intent="1" if intent and q else "",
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
                    ", ".join(sorted(set(row["maintainers"]), key=alphabetical))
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
                and (not resources or bool(row.get(resources)))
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
        # `?theme=` only picks the design (frontend/ts/appearance/linked-style.ts).
        if set(request.query_params) <= {"theme"}:
            # Use the same candidate set as the default Overview, before ranking or preview limits.
            home_repositories = [
                {
                    "repo": row["repository"],
                    "href": library_url(request.app, row["id"]),
                    "packages": bool(row.get("packages")),
                    "name": row["name"],
                    "language": row["language"] or "",
                    "stars": row["stars"],
                    "avatar": card_avatar(row["avatar"]) if row["avatar"] else "",
                }
                for row in scoped_rows
            ]
            return Template(
                "pages/home.html.jinja2",
                headers=HEADERS,
                context={
                    **await base_context(
                        request, nav_section="home", catalog=catalog, owner=owner, busy=busy,
                    ),
                    "recent_releases": recent_releases(active_rows),
                    "home_repositories": home_repositories,
                    "home_fallback": choice(home_repositories) if home_repositories else None,
                },
            )
        unfiltered_matches = 0
        understood, ask_ai = NOTHING, False
        if terms and intent:
            # The words come first. The page asks for the rest itself (pages/understood.ts) and then gets this list again.
            if reads_descriptions(request):
                meaning = known(q)
                understood = meaning or NOTHING
                ask_ai = meaning is None and request.headers.get("x-shelf-typing") != "1"
            scores = rank_intent(q, scoped_rows, understood.words, understood.languages)
            visible = [row for row in scoped_rows if row["id"] in scores]
            if (request.headers.get("x-shelf-typing") != "1" and request.headers.get("x-catalog-background") != "scan-poll"
                    and not autocomplete and usage.counts(request)):
                await usage.record_description(
                    q, len(visible), understood.labels, again=request.headers.get("x-shelf-sorted") == "1")
        elif terms:
            scores = {
                row["id"]: row["search_entry"].score(query, terms, compact)
                for row in scoped_rows
            }
            visible = [row for row in scoped_rows if scores[row["id"]]]
            if not visible and not autocomplete:
                unfiltered_matches = sum(
                    1 for row in rows if row["search_entry"].score(query, terms, compact)
                )
        else:
            scores = {}
            visible = scoped_rows

        if autocomplete:
            return autocomplete_response(request, visible, scores)

        languages = sorted({row["language"] for row in rows}, key=alphabetical)
        licenses = sorted(
            {row["license"] for row in rows if row["license"]}, key=alphabetical
        )
        features = sorted(
            {item for row in rows for item in row["features"]}, key=alphabetical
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
            return f"{home_path}?{encoded}" if encoded else f"{home_path}?browse=1"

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
                section_name = section_names[repository_kind(row["fork"], row["parents"])]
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
        clear_query = urlencode(
            {"health": "any", "status": "any", "activity": 0}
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
                "catalog_is_overview": overview_preview and not excluded,
                "favorite_ids": await favorite_ids(request) if not excluded else set(),
                "search_params": url_params(q="", p=0),
                "sort_params": url_params(q="", sort="", direction="", p=0),
                "resource_filters": RESOURCE_FILTERS,
                "push_windows": PUSH_WINDOWS,
                "rows": wrappers,
                "matches": len(visible),
                "unfiltered_matches": unfiltered_matches,
                "mixed_sections": mixed_sections,
                "preview": preview,
                "preview_sizes": sorted(PREVIEW_SIZES),
                "default_preview_size": PREVIEW_SIZES[0],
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
                "understood": understood.labels,
                "ask_ai": ask_ai,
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
                "filter_clear_url": f"{home_path}?{clear_query}",
                "zip_licenses": [(value, value) for value in licenses],
                "zip_features": [(value, value) for value in features],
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
