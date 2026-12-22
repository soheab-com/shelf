"""Library detail page controller (overview, health, Discord features, packages, add-ons, forks, activity, edit)."""

from __future__ import annotations

import asyncio
import re
import time
from calendar import Calendar
from collections import Counter
from collections.abc import Sequence
from datetime import UTC, date, datetime, timedelta
import logging
from typing import Any
from urllib.parse import quote, urlencode

from shelf import config
from shelf.web import feedback, maintainers, oauth
from shelf.models import Catalog, SupportServer

from litestar import Controller, Request, Response, get
from litestar.exceptions import NotFoundException
from litestar.params import FromPath, FromQuery
from litestar.response import Redirect, Template
from markdown_it import MarkdownIt
from markdown_it.renderer import RendererHTML
from markdown_it.token import Token
from markdown_it.utils import EnvType, OptionsDict
from markupsafe import Markup
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

from shelf.catalog import health as health_checks
from shelf.catalog import health_history as health_events
from shelf.catalog.caution import caution
from shelf.catalog.detection import REPOSITORY_NAME
from shelf.refresh.github import GitHub
from shelf.db.database import database
from shelf.refresh.http import HTTPClient, HTTPError
from shelf.refresh.feature_tracking import tracking
from shelf.catalog.package_view import package_views
from shelf.refresh.support_server import support_servers
from shelf.web.controllers.favorites import favorite_ids
from shelf.web import assessment
from shelf.web.share import meta
from shelf.web.controllers.common import (
    ACTIVITY_LIMIT,
    DETAIL_TABS,
    EDITABLE,
    FIELD_NAMES,
    HEADERS,
    HEALTH_TOPICS,
    LIST_FIELDS,
    PAGE_SIZES,
    assessed_catalog,
    base_context,
    feature_url,
    is_owner,
    library_url,
    repository_slug,
    scan_busy,
    star_weeks_view,
)

FEATURE_CODE_FORMATTER = HtmlFormatter(nowrap=True, classprefix="syntax-")


def highlight_feature_code(code: str, language: str, _attributes: str) -> str:
    try:
        lexer = get_lexer_by_name(language or "python")
    except ClassNotFound:
        return ""  # MarkdownIt escapes the original text for unknown languages.
    return highlight(code, lexer, FEATURE_CODE_FORMATTER)


def render_collapsed_feature_code(
    renderer: RendererHTML,
    tokens: Sequence[Token],
    index: int,
    options: OptionsDict,
    env: EnvType,
) -> str:
    render_code = renderer.fence if tokens[index].type == "fence" else renderer.code_block
    code = render_code(tokens, index, options, env)
    return (
        '<details class="feature-code"><summary>Code sample</summary>\n'
        f'{code}</details>\n'
    )


FEATURE_MARKDOWN = MarkdownIt(
    "commonmark", {"html": False, "highlight": highlight_feature_code}
).enable("table")
FEATURE_MARKDOWN.add_render_rule("fence", render_collapsed_feature_code)
FEATURE_MARKDOWN.add_render_rule("code_block", render_collapsed_feature_code)

FORK_COUNT_CHANGE = re.compile(r"([+-][0-9][0-9,]*) forks?")


def _paginate(
    items: list[dict[str, Any]], requested: int
) -> tuple[list[dict[str, Any]], int, int]:
    limit = PAGE_SIZES[0]
    pages = max(1, (len(items) + limit - 1) // limit)
    current = min(max(requested, 1), pages)
    offset = (current - 1) * limit
    return items[offset : offset + limit], current, pages


async def _readdressed(
    request: Request, library_id: int, tab: str = "", feature_key: str = ""
) -> Redirect | None:
    """Send /library/<id> aliases (and miscased or old names) to the library's owner/repo address."""
    if not repository_slug(library_id):
        return None
    target = (
        feature_url(request.app, library_id, feature_key)
        if feature_key
        else library_url(request.app, library_id, tab)
    )
    query = urlencode([(k, v) for k, v in request.query_params.multi_items() if k != "tab"])
    if query:
        target += "?" + query
    return Redirect(target, status_code=301, headers=HEADERS)


# owner/repo names GitHub had nothing for, so crawlers can't make every bad address cost an API call.
_UNKNOWN: dict[str, float] = {}
_UNKNOWN_TTL = 3600


async def _renamed_id(name: str) -> int | None:
    """The GitHub id behind an owner/repo name the catalog doesn't know, which follows renames and
    transfers to the repository's current name."""
    key = name.casefold()
    if _UNKNOWN.get(key, 0) > time.monotonic():
        return None
    try:
        async with (
            HTTPClient(config.github_token(), db=database, timeout=10.0) as http,
            asyncio.timeout(15),
        ):
            repo = await GitHub(http).get("/repos/" + name, optional=True)
    except (HTTPError, TimeoutError):
        return None
    if repo:
        return int(repo["id"])
    if len(_UNKNOWN) > 1000:
        _UNKNOWN.clear()
    _UNKNOWN[key] = time.monotonic() + _UNKNOWN_TTL
    return None


async def _library_for(
    catalog: Catalog, rows: list[dict[str, Any]], owner: str, repo: str
) -> tuple[int, bool]:
    """The library id for an owner/repo address, and whether the address is already the canonical one."""
    name = f"{owner}/{repo}"
    if not REPOSITORY_NAME.fullmatch(name):
        raise NotFoundException("Library not found.")
    library_id = await assessment.library_id(name)
    if library_id is not None and library_id not in catalog.libraries:
        # Rows were rebuilt for a newer revision while this request started; use them.
        catalog, _ = await assessed_catalog()
    if library_id is None:
        library_id = await _renamed_id(name)
    if library_id is None or library_id not in catalog.libraries:
        raise NotFoundException("Library not found.")
    return library_id, repository_slug(library_id) == (owner, repo)


from shelf.refresh import user_requests as refresh_requests  # noqa: E402

log = logging.getLogger(__name__)

async def refresh_details(catalog: Any, library_id: int, owner: bool) -> Any:
    """Refresh timing for the library page (an `admin_data.RepoBox`): for the owner always, for
    everyone else only when the public setting shows it."""
    from shelf.web import admin_data

    if not owner and catalog.public_refresh == "off":
        return None
    try:
        return await admin_data.repo_box(catalog, library_id)
    except Exception:
        log.exception("Could not read refresh details")
        return None


async def resolve_support_server(row: dict[str, Any]) -> SupportServer | None:
    return await support_servers.server_for(
        row["repository"],
        stored_invite=row.get("discord_invite"),
        homepage=row.get("homepage"),
        description=row.get("description"),
        default_branch=row.get("default_branch"),
    )


class LibraryController(Controller):
    """Library pages live at /library/<owner>/<repo>[/<tab>[/<feature>]]. /library/<id> is an alias
    that redirects there, as do wrong letter case and names from before a rename or transfer.

    Both forms have the same number of segments (/library/<id>/<tab> and /library/<owner>/<repo>),
    so every route takes plain segments and _page decides what they mean."""

    path = "/library"

    @get("/{library:str}", name="library-alias", cache=False)
    async def alias(
        self,
        request: Request,
        library: str,
        tab: FromQuery[str] = "overview",
        activity_state: FromQuery[str] = "",
        addon_page: FromQuery[int] = 1,
        catalog_fork_page: FromQuery[int] = 1,
        top_fork_page: FromQuery[int] = 1,
        submitted: FromQuery[bool] = False,
        suggestion_error: FromQuery[str] = "",
        surprise: FromQuery[bool] = False,
        surprise_count: FromQuery[int] = 0,
        surprise_pool: FromQuery[str] = "result",
    ) -> Template | Redirect:
        return await self._page(
            request, [library], tab,
            activity_state=activity_state,
            addon_page=addon_page,
            catalog_fork_page=catalog_fork_page,
            top_fork_page=top_fork_page,
            submitted=submitted,
            suggestion_error=suggestion_error,
            surprise=surprise,
            surprise_count=surprise_count,
            surprise_pool=surprise_pool,
        )

    @get("/{owner:str}/{repo:str}", name="library-overview", cache=False)
    async def overview(
        self,
        request: Request,
        owner: str,
        repo: str,
        tab: FromQuery[str] = "overview",
        activity_state: FromQuery[str] = "",
        addon_page: FromQuery[int] = 1,
        catalog_fork_page: FromQuery[int] = 1,
        top_fork_page: FromQuery[int] = 1,
        submitted: FromQuery[bool] = False,
        suggestion_error: FromQuery[str] = "",
        surprise: FromQuery[bool] = False,
        surprise_count: FromQuery[int] = 0,
        surprise_pool: FromQuery[str] = "result",
    ) -> Template | Redirect:
        return await self._page(
            request, [owner, repo], tab,
            activity_state=activity_state,
            addon_page=addon_page,
            catalog_fork_page=catalog_fork_page,
            top_fork_page=top_fork_page,
            submitted=submitted,
            suggestion_error=suggestion_error,
            surprise=surprise,
            surprise_count=surprise_count,
            surprise_pool=surprise_pool,
        )

    @get("/{owner:str}/{repo:str}/{tab:str}", name="library-section", cache=False)
    async def section(
        self,
        request: Request,
        owner: str,
        repo: str,
        tab: str,
        activity_state: FromQuery[str] = "",
        addon_page: FromQuery[int] = 1,
        catalog_fork_page: FromQuery[int] = 1,
        top_fork_page: FromQuery[int] = 1,
        submitted: FromQuery[bool] = False,
        suggestion_error: FromQuery[str] = "",
        surprise: FromQuery[bool] = False,
        surprise_count: FromQuery[int] = 0,
        surprise_pool: FromQuery[str] = "result",
    ) -> Template | Redirect:
        return await self._page(
            request, [owner, repo, tab], "overview",
            activity_state=activity_state,
            addon_page=addon_page,
            catalog_fork_page=catalog_fork_page,
            top_fork_page=top_fork_page,
            submitted=submitted,
            suggestion_error=suggestion_error,
            surprise=surprise,
            surprise_count=surprise_count,
            surprise_pool=surprise_pool,
        )

    @get(
        "/{owner:str}/{repo:str}/{tab:str}/{feature_key:str}",
        name="library-feature",
        cache=False,
    )
    async def feature(
        self, request: Request, owner: str, repo: str, tab: str, feature_key: str
    ) -> Template | Redirect:
        return await self._page(
            request, [owner, repo, tab, feature_key], "overview",
            activity_state="",
            addon_page=1,
            catalog_fork_page=1,
            top_fork_page=1,
            submitted=False,
            suggestion_error="",
            surprise=False,
            surprise_count=0,
            surprise_pool="result",
        )

    @get("/{owner:str}/{repo:str}/community-card", name="library-community-card")
    async def community_card(
        self, request: Request, owner: FromPath[str], repo: FromPath[str]
    ) -> Template | Response[None]:
        catalog, rows = await assessed_catalog()
        library_id, _ = await _library_for(catalog, rows, owner, repo)
        if library_id in catalog.excluded and not is_owner(request):
            raise NotFoundException()
        selected = next(row for row in rows if row["id"] == library_id)
        server = await resolve_support_server(selected)
        if server is None:
            return Response(None, status_code=204, headers=HEADERS)
        return Template(
            "components/support-server-card.html.jinja2",
            headers=HEADERS,
            context={
                "selected": selected,
                "support_server": server,
                "community_url": library_url(request.app, library_id, "community"),
            },
        )

    async def _page(
        self, request: Request, segments: list[str], query_tab: str, **options: Any
    ) -> Template | Redirect:
        """Render the page the path segments name, or redirect to its owner/repo address."""
        catalog, rows = await assessed_catalog(request, wait=request.headers.get("x-shelf-health") == "check")
        first = segments[0]
        if first.isdigit() and int(first) in catalog.libraries:
            library_id, rest, canonical = int(first), segments[1:], False
        elif len(segments) >= 2:
            repo = segments[1]
            clean_repo, separator, legacy_tab = repo.partition("&tab=")
            repair_tab = len(segments) == 2 and bool(separator) and legacy_tab in DETAIL_TABS
            if repair_tab:
                repo, query_tab = clean_repo, legacy_tab
            library_id, canonical = await _library_for(catalog, rows, first, repo)
            canonical = canonical and not repair_tab
            rest = segments[2:]
        else:
            raise NotFoundException("Library not found.")
        tab = rest[0] if rest else query_tab
        if tab == "reviews" and not await feedback.reviews_enabled(request):
            return Redirect(
                library_url(request.app, library_id), status_code=302, headers=HEADERS
            )
        feature_key = ""
        if len(rest) == 2 and tab == "features":
            feature_key = rest[1]
        elif len(rest) > 1:
            raise NotFoundException("Library not found.")
        if not canonical and (
            redirect := await _readdressed(request, library_id, tab, feature_key)
        ):
            return redirect
        return await self._render(
            request=request,
            library_id=library_id,
            catalog=catalog,
            rows=rows,
            tab=tab,
            feature_key=feature_key or None,
            **options,
        )

    async def _render(
        self,
        *,
        request: Request,
        library_id: int,
        catalog: Catalog,
        rows: list[dict[str, Any]],
        tab: str,
        feature_key: str | None = None,
        activity_state: str,
        addon_page: int,
        catalog_fork_page: int,
        top_fork_page: int,
        submitted: bool,
        suggestion_error: str,
        surprise: bool,
        surprise_count: int,
        surprise_pool: str,
    ) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        selected = next((row for row in rows if row["id"] == library_id), None)
        excluded = library_id in catalog.excluded
        offered = await maintainers.offered(request)
        manageable = owner or bool(offered)
        if selected is None or (excluded and not owner and not (
            # Maintainers can get back to a listing they hid themselves, not to one the owner hid.
            tab == "manage" and offered.hide and await maintainers.hidden_by_maintainer(library_id)
        )):
            raise NotFoundException("Library not found.")

        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in rows if row["id"] not in excluded_ids]
        by_repository = {row["repository"].casefold(): row for row in active_rows}

        tab = (
            "addons"
            if tab == "ecosystem"
            else tab
            if tab in DETAIL_TABS and (tab != "manage" or manageable)
            else "overview"
        )

        repository_name = selected["repository"]
        repo_owner, repo_name = repository_name.split("/", 1)
        support_server = None
        support_server_pending = False
        if tab == "community":
            (feature_tracking, tracking_initialized), support_server = await asyncio.gather(
                tracking.features_for(repository_name), resolve_support_server(selected),
            )
        else:
            feature_tracking, tracking_initialized = await tracking.features_for(repository_name)
            if tab == "overview":
                cached, support_server = support_servers.current(repository_name)
                support_server_pending = not cached
        has_feature_tracking = bool(feature_tracking) or not tracking_initialized

        selected_feature = None
        if feature_key is not None:
            selected_feature = next(
                (item for item in feature_tracking if item.key == feature_key), None
            )
            if selected_feature is None:
                raise NotFoundException("Feature not found.")

        repository = selected["repository"].casefold()
        related = sorted(
            (
                row
                for row in active_rows
                if repository in (parent.casefold() for parent in row["parents"])
            ),
            key=lambda row: (row["stars"], row["pushed"]),
            reverse=True,
        )
        related_forks = sorted(
            (
                row
                for row in active_rows
                if row["id"] != library_id
                and repository
                in (
                    (row["fork_parent"] or "").casefold(),
                    (row["fork_source"] or "").casefold(),
                )
            ),
            key=lambda row: (row["stars"], row["pushed"]),
            reverse=True,
        )
        related_page, addon_page, addon_pages = _paginate(related, addon_page)
        catalog_forks, catalog_fork_page, catalog_fork_pages = _paginate(
            related_forks, catalog_fork_page
        )
        ranked_forks = (
            sorted(
                selected["top_forks"] or [],
                key=lambda row: (row["stars"], row["pushed"]),
                reverse=True,
            )
            if tab == "forks"
            else []
        )
        top_forks, top_fork_page, top_fork_pages = _paginate(
            ranked_forks, top_fork_page
        )

        def pagination_url(field: str, number: int) -> str:
            pages = (
                {"addon_page": addon_page}
                if tab == "addons"
                else {
                    "catalog_fork_page": catalog_fork_page,
                    "top_fork_page": top_fork_page,
                }
            )
            pages[field] = number
            return library_url(
                request.app,
                library_id,
                tab,
                **{k: v for k, v in pages.items() if v > 1},
            )

        activity_calendar = None
        star_weeks = None
        if tab in ("stars", "changes"):
            star_weeks = star_weeks_view(selected)
            star_days = {
                day["date"]: day["count"]
                for week in star_weeks["weeks"]
                for day in week["days"]
                if not day["future"]
            }
            change_days: dict[str, list[tuple[list[str], str | None]]] = {}
            for run in sorted(catalog.history, key=lambda run: run.finished or "", reverse=True):
                if not run.finished:
                    continue
                day = run.finished[:10]
                for change in run.changes:
                    if change.id != library_id:
                        continue
                    items = [
                        item
                        for item in change.items
                        if not item.startswith("Open issues and PRs ")
                        and not FORK_COUNT_CHANGE.fullmatch(item)
                        and (day not in star_days or not item.endswith((" star", " stars")))
                    ]
                    if items or change.health:
                        change_days.setdefault(day, []).append((items + change.health, change.release))

            for day, items in (await tracking.change_days_for(repository)).items():
                change_days.setdefault(day, []).append((items, None))

            commit_days: dict[str, list[dict[str, Any]]] = {}
            commits = selected.get("recent_commits")
            if commits is None:
                commits = [selected["latest_commit"]] if selected.get("latest_commit") else []
            for commit in commits:
                if commit["date"]:
                    commit_days.setdefault(commit["date"][:10], []).append(commit)

            def opening_days(field: str) -> dict[str, list[dict[str, Any]]]:
                grouped: dict[str, list[dict[str, Any]]] = {}
                for item in selected.get(field) or []:
                    if created := item.get("created"):
                        grouped.setdefault(created[:10], []).append(item)
                return grouped

            pull_days = opening_days("recent_pulls")
            issue_days = opening_days("recent_issues")
            forks_by_name = {
                fork["repository"].casefold(): fork
                for fork in related_forks
                if (fork["fork_parent"] or "").casefold() == repository
            }
            forks_by_name.update({
                fork["repository"].casefold(): fork
                for fork in selected.get("recent_forks") or []
                if fork.get("created")
            })
            fork_days: dict[str, list[str]] = {}
            for fork in forks_by_name.values():
                if created := fork.get("created"):
                    fork_days.setdefault(created[:10], []).append(fork["repository"])

            days = (
                star_days.keys() | change_days.keys() | commit_days.keys()
                | pull_days.keys() | issue_days.keys() | fork_days.keys()
            )
            months = sorted({day[:7] for day in days})
            if months:
                month = request.query_params.get("month", "")
                index = months.index(month) if month in months else len(months) - 1
                stamp = date.fromisoformat(months[index] + "-01")
                activity_calendar = {
                    "month": stamp,
                    "dates": list(Calendar().itermonthdates(stamp.year, stamp.month)),
                    "previous": months[index - 1] if index else "",
                    "next": months[index + 1] if index + 1 < len(months) else "",
                    "stars": star_days,
                    "changes": change_days,
                    "commits": commit_days,
                    "pulls": pull_days,
                    "issues": issue_days,
                    "forks": fork_days,
                }

        activity_states = {"open": "Open", "closed": "Closed"}
        if tab == "pulls":
            activity_states = {
                "open": "Open",
                "merged": "Merged",
                "closed": "Closed",
                "draft": "Draft",
            }
        activity_states["all"] = "All"
        activity_state = activity_state if activity_state in activity_states else "open"
        items = (
            selected.get("recent_issues" if tab == "issues" else "recent_pulls")
            if tab in ("issues", "pulls")
            else None
        )
        activity_counts = Counter(item["state"] for item in items or [])
        activity_counts["all"] = len(items or [])
        activity_rows = [
            item
            for item in items or []
            if activity_state == "all" or item["state"] == activity_state
        ][:ACTIVITY_LIMIT]

        full_window = selected.get("people_commit_window")
        pulse_checked = (selected.get("pulse") or {}).get("checked")
        people_checked = pulse_checked or selected.get("checked")
        people_commit_window = None
        if tab == "overview" and full_window:
            people_commit_window = (
                datetime.fromisoformat(full_window["since"]),
                datetime.fromisoformat(full_window["until"]),
            )
        elif tab == "overview" and people_checked:
            end = datetime.fromisoformat(people_checked).astimezone(UTC)
            people_commit_window = (end - timedelta(days=365), end)

        headers = HEADERS

        return Template(
            template_name="pages/library.html.jinja2",
            headers=headers,
            context={
                **await base_context(
                    request,
                    nav_section="library",
                    catalog=catalog,
                    owner=owner,
                    busy=busy,
                    selected=selected,
                    detail_tab=tab,
                    has_feature_tracking=has_feature_tracking,
                    submitted=submitted,
                    suggestion_error=suggestion_error,
                ),
                "refresh_box": await refresh_details(catalog, library_id, owner)
                if tab == "overview"
                else None,
                "show_freshness": tab == "overview",
                "share_link": meta.origin() + library_url(request.app, library_id),
                "favorite_ids": await favorite_ids(request),
                "refresh_result": (
                    request.query_params.get("refresh", "")
                    if request.query_params.get("refresh", "") in ("auto", "pending", "error")
                    else ""
                ),
                "refresh_error": refresh_requests.MESSAGES.get(
                    request.query_params.get("refresh_error", ""), ""
                ),
                "refresh_sign_in": feedback.sign_in_url(library_url(request.app, library_id) + "#refresh")
                if request.query_params.get("refresh_error") == "sign-in"
                else "",
                "feedback": await feedback.view(request, library_id, "review")
                if tab in ("overview", "reviews") and await feedback.reviews_enabled(request) else None,
                "surprise_pick": surprise and tab == "overview",
                "surprise_count": surprise_count,
                "surprise_pool": surprise_pool,
                "maintain_offered": offered,
                "maintain_access": (
                    access := await maintainers.access(request, library_id) if tab == "manage" else maintainers.Access()
                ),
                "maintain_reviews": await feedback.moderation(library_id) if access.reviews else [],
                "maintain_url": oauth.login_path("github") + f"?maintains={library_id}",
                "maintain_result": request.query_params.get("result", ""),
                "maintain_problem": request.query_params.get("access", ""),
                "github_identity": identity if tab == "manage"
                and (identity := await oauth.current_identity(request)) and identity.provider == "github" else None,
                "fields": EDITABLE if owner else maintainers.EDIT_FIELDS,
                "field_names": FIELD_NAMES,
                "list_fields": LIST_FIELDS,
                "package_views": package_views(
                    selected.get("packages") or [],
                    f"https://github.com/{selected['repository']}/blob/{quote(selected.get('default_branch') or 'HEAD', safe='')}",
                )
                if tab == "packages"
                else [],
                "feature_tracking": feature_tracking,
                "tracking_initialized": tracking_initialized,
                "selected_feature": selected_feature,
                "render_feature_markdown": lambda text: (
                    Markup(FEATURE_MARKDOWN.render(text)) if text and text.strip() else None
                ),
                "support_server": support_server,
                "support_server_pending": support_server_pending,
                "community_url": library_url(request.app, library_id, "community"),
                "support_server_card_url": request.app.route_reverse(
                    "library-community-card", owner=repo_owner, repo=repo_name,
                ) if support_server_pending else "",
                "people_commit_window": people_commit_window,
                "people_commit_window_estimated": not full_window and not pulse_checked,
                "people_commits_complete": bool(full_window),
                "people_commit_branch": (full_window or {}).get("branch")
                or selected.get("default_branch"),
                "activity_state": activity_state,
                "activity_calendar": activity_calendar,
                "star_weeks": star_weeks,
                "health_history": (
                    history := await database.health_history(library_id) if tab == "health" else []
                ),
                "health_events": health_events.describe(history),
                "health_topics": HEALTH_TOPICS,
                "caution": caution(selected) if tab == "overview" else None,
                "health_alternatives": health_checks.alternatives(selected, active_rows)
                if tab in ("overview", "health")
                else [],
                "activity_available": items is not None,
                "activity_rows": activity_rows,
                "activity_states": activity_states,
                "activity_counts": activity_counts,
                "overrides": catalog.edits.get(library_id, {}),
                "is_excluded": library_id in excluded_ids,
                "related": related_page,
                "related_count": len(related),
                "related_forks": catalog_forks,
                "related_fork_count": len(related_forks),
                "top_forks": top_forks,
                "addon_page": addon_page,
                "addon_pages": addon_pages,
                "catalog_fork_page": catalog_fork_page,
                "catalog_fork_pages": catalog_fork_pages,
                "top_fork_page": top_fork_page,
                "top_fork_pages": top_fork_pages,
                "pagination_url": pagination_url,
                "by_repository": by_repository,
            },
        )
