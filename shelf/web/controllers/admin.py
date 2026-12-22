"""Owner administration pages and catalog management actions."""

from __future__ import annotations

import asyncio
import os
import re
import shutil
import sqlite3
from datetime import UTC, datetime
from typing import Annotated, Any, Literal

import msgspec

from litestar import Controller, Request, get, post
from litestar.background_tasks import BackgroundTask
from litestar.params import Parameter
from litestar.enums import RequestEncodingType
from litestar.exceptions import ClientException, HTTPException, NotFoundException, ValidationException
from litestar.params import Body, FromPath
from litestar.response import Redirect, Template

from shelf import config
from shelf.catalog import suggestions
from shelf.catalog.store import acquire, load, now, run_log, running_scan, save, snapshot
from shelf.catalog.detection import display
from shelf.refresh.scan import is_dev_mode, run_scan
from shelf.db.database import database
from shelf.refresh.discovery import describe_state
from shelf.models import Catalog, Library
from shelf.web import assessment, feedback, maintainers, oauth
from shelf.web.controllers.common import (
    DISCOVER_INTERVALS,
    EDITABLE,
    FIELD_NAMES,
    HEADERS,
    QUERIES,
    REFRESH_INTERVALS,
    REPOSITORY_NAME,
    base_context,
    detection_check,
    edit_value,
    fetch_library,
    next_runs,
    page_redirect,
    require_owner,
    route_url,
    scan_busy,
)


DOWNLOAD_LOCK = asyncio.Lock()
# Today's salted visitor hashes only exist to count unique visitors; they don't leave the server.
PRIVATE_TABLES = ("visitor_days", "visit_term_hashes")


def strip_private(path: str) -> None:
    with sqlite3.connect(path) as conn:
        for table in PRIVATE_TABLES:
            conn.execute(f"DELETE FROM {table}")
    with sqlite3.connect(path) as conn:
        conn.execute("VACUUM")


RUN_NAMES = {
    "health": "Health assessment",
    "auto": "Automatic update",
    "refresh-all": "Refresh all",
    "refresh-features": "Discord feature refresh",
    "refresh": "Refresh",
    "discover": "Discovery",
    "discover-popular": "Popular discovery",
    "refresh-due:library": "Library refresh",
    "refresh-due:addon": "Add-on refresh",
    "refresh-due:fork": "Fork refresh",
    "stars": "Daily stars update",
}



async def save_and_show(catalog: Catalog) -> None:
    """Save an owner edit and wait for fresh rows, so the next page shows the change."""
    await save(catalog)
    await assessment.fresh()

class AdminController(Controller):
    path = "/admin"
    guards = [require_owner]

    @staticmethod
    async def page(request: Request, tab: str, template: str, **context: Any) -> Template:
        catalog = context.pop("catalog", None) or await snapshot()
        return Template(
            template_name=f"pages/admin/{template}.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="admin",
                    catalog=catalog,
                    owner=True,
                    busy=context.pop("busy", scan_busy(True)),
                    admin=tab,
                ),
                **context,
            },
        )

    @get("/", name="admin-root")
    async def overview(self, request: Request) -> Template:
        from shelf.web import admin_data

        catalog = await snapshot()
        return await self.page(
            request,
            "overview",
            "overview",
            catalog=catalog,
            data=await admin_data.overview(catalog),
            next_runs=next_runs(catalog),
            run_names=RUN_NAMES,
        )

    @get("/refresh", name="admin-refresh")
    async def refresh(
        self,
        request: Request,
        kind: Literal["", "library", "addon", "fork"] = "",
        state_filter: Annotated[
            Literal["", "due", "overdue", "slim", "archived", "pinned"], Parameter(query="state")
        ] = "",
        q: Annotated[str, Parameter(max_length=100)] = "",
        sort: Literal["score", "next", "last", "name"] = "score",
        p: Annotated[int, Parameter(ge=0, le=1000)] = 0,
    ) -> Template:
        from shelf.web import admin_data
        from shelf.catalog.priority import KINDS, kind_of

        catalog = await snapshot()
        state = state_filter
        page_number = p
        rows, total = await admin_data.refresh_rows(
            catalog, kind=kind, state=state, q=q, sort=sort, offset=page_number * 50
        )
        return await self.page(
            request,
            "refresh",
            "refresh",
            catalog=catalog,
            rows=rows,
            total=total,
            filters={"kind": kind, "state": state, "q": q, "sort": sort, "p": page_number},
            kinds={
                key: sum(1 for lib in catalog.libraries.values() if kind_of(lib) == key)
                for key in KINDS
            },
            signal_labels=admin_data.SIGNAL_LABELS,
            states=admin_data.STATES,
        )

    @get("/stats", name="admin-stats")
    async def stats(self, request: Request) -> Template:
        from shelf.web import admin_data

        catalog = await snapshot()
        return await self.page(
            request, "stats", "stats", catalog=catalog, data=await admin_data.stats(catalog)
        )

    @get("/stats/download", name="admin-stats-download")
    async def download(self, request: Request) -> Any:
        import tempfile

        from litestar.response import File

        folder = tempfile.mkdtemp(prefix="catalog-download-")
        path = os.path.join(folder, "catalog.sqlite3")

        def cleanup() -> None:
            shutil.rmtree(folder, ignore_errors=True)

        if DOWNLOAD_LOCK.locked():
            cleanup()
            raise ClientException("A download is already being prepared.", status_code=429)
        try:
            async with DOWNLOAD_LOCK:
                async with database.catalog_connection() as conn:
                    await conn.execute("VACUUM INTO ?", (path,))
                await asyncio.to_thread(strip_private, path)
        except Exception:
            cleanup()
            raise

        return File(
            path,
            filename=f"catalog-{datetime.now(UTC).date().isoformat()}.sqlite3",
            media_type="application/vnd.sqlite3",
            headers=HEADERS,
            background=BackgroundTask(cleanup),
        )

    @get("/stats/table/{name:str}", name="admin-stats-table")
    async def table(
        self,
        request: Request,
        name: str,
        offset: Annotated[int, Parameter(ge=0, le=10_000_000)] = 0,
        q: Annotated[str, Parameter(max_length=100)] = "",
    ) -> Template:
        from shelf.web import browse

        names = await browse.tables()
        if name not in names:
            raise NotFoundException("No such table.")
        data = await browse.rows(name, offset=offset, q=q, known=names)
        return await self.page(
            request, "stats", "browse", name=name, data=data, offset=offset, q=q,
            table_names=names,
        )

    @get("/visitors", name="admin-visitors")
    async def visitors(
        self,
        request: Request,
        window: Annotated[Literal["today", "30", "90", "365"], Parameter(query="range")] = "30",
    ) -> Template:
        from shelf.web import favorite_stats, visits

        days = {"today": 1, "30": 30, "90": 90, "365": 365}[window]
        return await self.page(
            request, "visitors", "visitors", data=await visits.report(days),
            favorites=await favorite_stats.report(days), range=window,
        )

    @get("/requests", name="admin-review")
    async def review(self, request: Request) -> Template:
        from shelf.refresh import user_requests as refresh_requests

        busy = scan_busy(True)
        catalog = await snapshot()
        pending = await suggestions.pending()
        waiting, decided = await refresh_requests.listing()
        return Template(
            template_name="pages/admin/review.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="admin",
                    catalog=catalog,
                    owner=True,
                    busy=busy,
                    admin="review",
                ),
                "suggestions": pending,
                "handled": (handled := await database.handled_suggestions()),
                "senders": await database.suggestion_senders(
                    [item.id for item in pending] + [int(row["id"]) for row in handled]
                ),
                "field_names": FIELD_NAMES,
                "maintainer_actions": await maintainers.recent_actions(),
                "refresh_waiting": waiting,
                "refresh_decided": decided,
                "refresh_counts": await refresh_requests.counts_today("", datetime.now(UTC)),
            },
        )

    @get("/updates")
    async def legacy_updates(self, request: Request, log: str = "") -> Redirect:
        return Redirect(
            route_url(request.app, "admin-updates", query={"log": log}), headers=HEADERS
        )

    @get("/runs", name="admin-updates")
    async def updates(self, request: Request, log: str = "") -> Template:
        lock = acquire()
        busy = lock is None
        if lock:
            lock.close()
        catalog = await snapshot()
        current_scan = await running_scan() if (busy or log) else None
        log_lines = await run_log(log) if log else []
        discovery_cursors = await describe_state()
        log_run = (
            (
                next((run for run in catalog.history if run.started == log), None)
                or (
                    current_scan
                    and current_scan["started"] == log
                    and {**current_scan, "finished": ""}
                )
                or None
            )
            if log
            else None
        )
        return Template(
            template_name="pages/admin/updates.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="admin",
                    catalog=catalog,
                    owner=True,
                    busy=busy,
                    admin="updates",
                ),
                "next_runs": next_runs(catalog),
                "run_names": RUN_NAMES,
                "log_run": log_run,
                "running_scan": current_scan if busy else None,
                "log_lines": log_lines,
                "discovery_cursors": discovery_cursors,
                "refresh_intervals": REFRESH_INTERVALS,
                "discover_intervals": DISCOVER_INTERVALS,
            },
        )

    @post("/tools/oauth/{provider:str}", name="admin-oauth-save", status_code=303,
          request_max_body_size=4096)
    async def save_oauth(self, request: Request, provider: FromPath[str]) -> Redirect:
        if provider not in oauth.PROVIDERS or oauth.configuration_directory() is None:
            raise NotFoundException()
        if oauth.environment_credentials(provider):
            raise ValidationException("This provider is managed through the runtime environment.")
        form = await request.form()
        client_id = str(form.get("client_id", "")).strip()
        secret = str(form.get("client_secret", "")).strip()
        if not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", client_id) or not re.fullmatch(
            r"[A-Za-z0-9_.-]{1,512}", secret
        ):
            raise ValidationException("Enter a valid client ID and client secret.")
        await asyncio.to_thread(oauth.save_credentials, provider, client_id, secret)
        return Redirect(
            route_url(request.app, "admin-tools") + "?oauth_saved=1#oauth-settings",
            status_code=303, headers=HEADERS,
        )

    @get("/tools", name="admin-tools")
    async def tools(self, request: Request, check: str = "") -> Template:
        busy = scan_busy(True)
        catalog = await snapshot()
        check_query = check[:200]
        excluded_rows = [
            display(catalog.libraries[key], catalog.edits.get(key, {}))
            for key in catalog.excluded
            if key in catalog.libraries
        ]
        return Template(
            template_name="pages/admin/tools.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="admin",
                    catalog=catalog,
                    owner=True,
                    busy=busy,
                    admin="tools",
                ),
                "oauth_settings": [
                    {
                        "label": settings.label,
                        "name": provider,
                        "configured": bool(oauth.credentials(provider)),
                        "environment_managed": bool(oauth.environment_credentials(provider)),
                        "callback": oauth.origin() + oauth.callback_path(provider),
                    }
                    for provider, settings in oauth.PROVIDERS.items()
                ] if oauth.configuration_directory() is not None else [],
                "oauth_saved": request.query_params.get("oauth_saved") == "1",
                "excluded_rows": excluded_rows,
                "switches": await feedback.switches(request),
                "github_sign_in": bool(oauth.credentials("github")),
                "can_refresh": bool(catalog.libraries),
                "check_query": check_query,
                "check": await detection_check(check_query, catalog)
                if check_query.strip()
                else None,
                "discovery_query_count": len(QUERIES),
            },
        )


def parse_hours(raw: str, default: float) -> float:
    """Hours from what the owner typed: "6", "6 h", "36 hours" or "3 days"."""
    text = raw.strip().lower()
    factor = 24 if text.endswith(("d", "day", "days")) else 1
    number = text.rstrip("daysourh ").strip()
    try:
        return min(24 * 365, max(1, float(number) * factor))
    except ValueError:
        return default


class RefreshSettingsForm(msgspec.Struct):
    refresh_mode: Literal["score", "groups", "on_demand"] = "score"
    public_refresh: Literal["off", "basic", "full"] = "off"
    library_min: str = ""
    library_max: str = ""
    addon_min: str = ""
    addon_max: str = ""
    fork_min: str = ""
    fork_max: str = ""
    archived: Literal["manual", "60d"] = "manual"
    slim_below: Annotated[float, msgspec.Meta(ge=0, le=100)] = 35
    reserve: Annotated[float, msgspec.Meta(ge=0, le=50)] = 10
    weight_views: Annotated[float, msgspec.Meta(ge=0, le=100)] = 25
    weight_position: Annotated[float, msgspec.Meta(ge=0, le=100)] = 15
    weight_stars: Annotated[float, msgspec.Meta(ge=0, le=100)] = 10
    weight_health: Annotated[float, msgspec.Meta(ge=0, le=100)] = 10
    weight_reviews: Annotated[float, msgspec.Meta(ge=0, le=100)] = 8
    weight_push: Annotated[float, msgspec.Meta(ge=0, le=100)] = 12
    weight_release: Annotated[float, msgspec.Meta(ge=0, le=100)] = 8
    weight_changes: Annotated[float, msgspec.Meta(ge=0, le=100)] = 6
    weight_open_items: Annotated[float, msgspec.Meta(ge=0, le=100)] = 6


class RequestRulesForm(msgspec.Struct):
    auto_approve: Literal["on", ""] = ""
    request_floor_hours: str = "6"
    requests_per_person: Annotated[int, msgspec.Meta(ge=1, le=100)] = 5
    requests_per_day: Annotated[int, msgspec.Meta(ge=1, le=10_000)] = 50


class PinForm(msgspec.Struct):
    library: int
    pin: str = "score"
    back: str = ""


Form = Body(media_type=RequestEncodingType.URL_ENCODED)


def back_url(app: Any, back: str, default: str) -> str:
    """Where to go after a form: the page it came from when that's one of ours."""
    page = app.route_reverse("catalog-home").rstrip("/")
    if (
        back.startswith(page + "/")
        and "//" not in back
        and "\\" not in back
        and "/.." not in back
        and len(back) < 500
    ):
        return back
    return route_url(app, default)


class RefreshManageController(Controller):
    """The owner's refresh settings, pins, refresh-request decisions and database shrinking."""

    path = "/manage"
    guards = [require_owner]

    @post("/refresh-settings", name="manage-refresh-settings", status_code=303)
    async def refresh_settings(
        self, request: Request, data: Annotated[RefreshSettingsForm, Form]
    ) -> Redirect:
        from shelf.refresh import refresher
        from shelf.catalog.priority import KINDS

        handle = acquire()
        if handle is None:
            raise ClientException("Shelf is already running a refresh or discovery job. Try again in a minute.", status_code=409)
        with handle:
            catalog = await load()
            catalog.refresh_mode = data.refresh_mode
            catalog.public_refresh = data.public_refresh
            for kind in KINDS:
                lo = parse_hours(getattr(data, f"{kind}_min"), catalog.intervals[kind][0])
                hi = parse_hours(getattr(data, f"{kind}_max"), catalog.intervals[kind][1])
                catalog.intervals[kind] = [min(lo, hi), max(lo, hi)]
            catalog.archived_hours = -1 if data.archived == "manual" else 1440
            catalog.slim_below = data.slim_below
            catalog.reserve_share = data.reserve / 100
            catalog.weights = {name: getattr(data, f"weight_{name}") for name in catalog.weights}
            await save_and_show(catalog)
            await refresher.rescore(catalog)
        return Redirect(route_url(request.app, "admin-refresh"), status_code=303, headers=HEADERS)

    @post("/pin", name="manage-pin", status_code=303)
    async def pin(self, request: Request, data: Annotated[PinForm, Form]) -> Redirect:
        from shelf.refresh import refresher

        state = await refresher.get(data.library)
        if state is None:
            raise NotFoundException("Library not found.")
        pinned = (
            None if data.pin in ("", "score")
            else -1.0 if data.pin == "manual"
            else parse_hours(data.pin, 24)
        )
        await refresher.update(state.repository_id, pinned_hours=pinned)
        await refresher.rescore(await load())
        return Redirect(back_url(request.app, data.back, "admin-refresh"), status_code=303, headers=HEADERS)

    @post("/requests/{request_id:int}/{decision:str}", name="manage-request", status_code=303)
    async def decide(
        self, request: Request, request_id: int, decision: Literal["approve", "deny"]
    ) -> Redirect:
        from shelf.refresh import user_requests as refresh_requests

        await refresh_requests.decide(request_id, decision == "approve")
        return Redirect(route_url(request.app, "admin-review"), status_code=303, headers=HEADERS)

    @post("/request-rules", name="manage-request-rules", status_code=303)
    async def request_rules(
        self, request: Request, data: Annotated[RequestRulesForm, Form]
    ) -> Redirect:
        handle = acquire()
        if handle is None:
            raise ClientException("Shelf is already running a refresh or discovery job. Try again in a minute.", status_code=409)
        with handle:
            catalog = await load()
            catalog.auto_approve = data.auto_approve == "on"
            catalog.request_floor_hours = parse_hours(data.request_floor_hours, 6)
            catalog.requests_per_person = data.requests_per_person
            catalog.requests_per_day = data.requests_per_day
            await save_and_show(catalog)
        return Redirect(route_url(request.app, "admin-review"), status_code=303, headers=HEADERS)

    @post("/shrink", name="manage-shrink", status_code=303)
    async def shrink(self, request: Request) -> Redirect:
        from shelf.ops.shrink import shrink

        handle = acquire()
        if handle is None:
            raise ClientException("Shelf is already running a refresh or discovery job. Try again in a minute.", status_code=409)

        async def run() -> None:
            with handle:
                await shrink()

        return Redirect(
            route_url(request.app, "admin-stats"), status_code=303, headers=HEADERS,
            background=BackgroundTask(run),
        )


class ManageController(Controller):
    path = "/manage"
    guards = [require_owner]

    @staticmethod
    async def approve_addition(item: suggestions.Suggestion) -> Library:
        parents = tuple(part.strip() for part in item.value.split(",") if part.strip())
        return await fetch_library(
            item.repository, parents, pending="The suggestion is still pending."
        )

    @post("/", name="admin-manage", status_code=303)
    async def manage(self, request: Request) -> Redirect:
        app = request.app
        form = await request.form()
        action = form.get("action")
        if action == "set-switches":
            maintainer = form.get("group") == "maintainers"
            for key in database.SITE_SWITCHES:
                if key.startswith("maintainer_") == maintainer:
                    await database.set_site_switch(key, form.get(key) == "on")
            return Redirect(
                route_url(app, "admin-tools", fragment="maintainer-switches" if maintainer else "site-switches"),
                status_code=303,
                headers=HEADERS,
            )
        if action == "set-reviews":
            await database.set_reviews_enabled(form.get("reviews_enabled") == "on")
            return Redirect(
                route_url(app, "admin-tools", fragment="community-reviews"),
                status_code=303,
                headers=HEADERS,
            )

        popular_min_stars = None
        if action == "discover-popular":
            stars = str(form.get("popular_min_stars", "")).strip()
            try:
                if stars.isdecimal():
                    popular_min_stars = int(stars)
            except ValueError:
                pass
            if popular_min_stars is None:
                raise ValidationException("Enter a nonnegative whole number of stars.")
        if action in ("schedule", "pause", "resume", "restart"):
            refresh, discover, features = (
                str(form.get("refresh_hours", "")),
                str(form.get("discover_days", "")),
                str(form.get("feature_refresh_hours", "")),
            )
            if action == "schedule" and not (
                refresh.isdecimal()
                and int(refresh) in REFRESH_INTERVALS
                and discover.isdecimal()
                and int(discover) in DISCOVER_INTERVALS
                and features.isdecimal()
                and int(features) in REFRESH_INTERVALS
            ):
                raise ValidationException("Choose update intervals.")
            handle = acquire()
            if handle is None:
                # A run is in progress; schedule changes wait for it rather than racing its save.
                return Redirect(
                    app.route_reverse("admin-updates"), status_code=303, headers=HEADERS
                )
            with handle:
                catalog = await load()
                if action == "schedule":
                    catalog.refresh_hours, catalog.discover_days = (
                        int(refresh),
                        int(discover),
                    )
                    catalog.feature_refresh_hours = int(features)
                elif action == "restart":
                    catalog.paused, catalog.schedule_anchor = False, now()
                else:
                    catalog.paused = action == "pause"
                await save_and_show(catalog)
            return Redirect(
                app.route_reverse("admin-updates"), status_code=303, headers=HEADERS
            )

        if action not in (
            "discover",
            "discover-popular",
            "refresh-all",
            "refresh-features",
            "refresh",
            "edit",
            "reset",
            "exclude",
            "restore",
            "approve",
            "reject",
            "add",
            "keep-out",
        ):
            raise ValidationException("Unknown Shelf action.")

        # Actions started from Tools → "Would discovery find it?" go back to that check.
        checked = str(form.get("check", ""))[:200]
        back_to_check = (
            (
                lambda: Redirect(
                    route_url(
                        app,
                        "admin-tools",
                        query={"check": checked},
                        fragment="detection-check",
                    ),
                    status_code=303,
                    headers=HEADERS,
                )
            )
            if checked
            else None
        )

        if action in ("add", "keep-out"):
            repository = str(form.get("repository", ""))
            if not REPOSITORY_NAME.fullmatch(repository):
                raise ValidationException("Choose a repository.")
            library = await fetch_library(repository)
            handle = acquire()
            if handle is None:
                raise HTTPException(
                    status_code=409,
                    detail="A GitHub scan is running. Try again when it's done.",
                )
            with handle:
                catalog = await load()
                if action == "add":
                    catalog.add_manually(library)
                else:
                    catalog.libraries.setdefault(library.id, library)
                    if library.id not in catalog.excluded:
                        catalog.excluded.append(library.id)
                await maintainers.set_hidden_by_maintainer(library.id, False)
                catalog.message = (
                    f"Kept {library.repository} off Shelf."
                    if action == "keep-out"
                    else f"Added {library.repository}."
                )
                await save_and_show(catalog)
            return back_to_check() if back_to_check else page_redirect(app, library.id)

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
            return page_redirect(
                app,
                library_id,
                tab="manage"
                if action in ("edit", "reset", "exclude", "restore")
                else "",
            )

        background = None
        try:
            catalog = await load()
            if action in ("approve", "reject"):
                identifier = str(form.get("suggestion", ""))
                item = (
                    await suggestions.get_pending(int(identifier))
                    if identifier.isdecimal() and len(identifier) <= 16
                    else None
                )
                if not item:
                    raise NotFoundException("Suggestion not found.")
                if action == "approve" and item.field in ("health", "feedback"):
                    pass  # Reports and site feedback change nothing by themselves; approving marks them handled.
                elif action == "approve":
                    if item.library:
                        if item.library not in catalog.libraries:
                            raise NotFoundException("Library not found.")
                        catalog.edits.setdefault(item.library, {})[item.field] = (
                            item.value
                        )
                    else:
                        library = await self.approve_addition(item)
                        catalog.add_manually(library)
                    await save_and_show(catalog)
                await suggestions.finish(
                    item.id, "approved" if action == "approve" else "rejected"
                )
                return Redirect(
                    app.route_reverse("admin-review"), status_code=303, headers=HEADERS
                )

            if library_id and library_id not in catalog.libraries:
                raise NotFoundException("Library not found.")

            if action in (
                "discover", "discover-popular", "refresh-all", "refresh-features", "refresh"
            ):
                if is_dev_mode() and action != "refresh-features":
                    catalog.message = (
                        "Dev mode is enabled: GitHub refresh and discovery are disabled."
                    )
                    await save_and_show(catalog)
                    if back_to_check and action == "refresh":
                        return back_to_check()
                    return page_redirect(app, library_id)
                task = BackgroundTask(
                    run_scan,
                    config.github_token(),
                    action,
                    library_id,
                    handle,
                    popular_min_stars=popular_min_stars,
                )
                response = (
                    Redirect(
                        app.route_reverse("admin-updates"), status_code=303,
                        headers=HEADERS, background=task,
                    )
                    if action == "refresh-features"
                    else page_redirect(app, library_id, background=task)
                )
                if back_to_check and action == "refresh":
                    response = back_to_check()
                    response.background = task
                background = task
                return response

            if action == "exclude":
                if library_id not in catalog.excluded:
                    catalog.excluded.append(library_id)
                catalog.message = "Hidden from Shelf."
            elif action == "restore":
                if library_id in catalog.excluded:
                    catalog.excluded.remove(library_id)
                catalog.message = "Visible on Shelf again."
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
            if action in ("exclude", "restore"):
                await maintainers.set_hidden_by_maintainer(library_id, False)  # The owner's choice counts now.
            await save_and_show(catalog)
        finally:
            if background is None:
                handle.close()

        if back_to_check and action in ("exclude", "restore"):
            return back_to_check()
        return page_redirect(
            app,
            library_id,
            tab="manage" if action in ("edit", "reset", "exclude", "restore") else "",
        )
