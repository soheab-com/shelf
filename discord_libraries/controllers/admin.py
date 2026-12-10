"""Owner administration pages and catalog management actions."""

from __future__ import annotations

import os

from litestar import Controller, Request, get, post
from litestar.background_tasks import BackgroundTask
from litestar.exceptions import HTTPException, NotFoundException, ValidationException
from litestar.response import Redirect, Template

from .. import suggestions
from ..catalog import (
    acquire,
    display,
    is_dev_mode,
    load,
    now,
    run_log,
    run_scan,
    running_scan,
    save,
)
from ..database import database
from ..discovery import describe_state
from ..models import Library
from .common import (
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


class AdminController(Controller):
    path = "/admin"
    guards = [require_owner]

    @get("/", name="admin-root")
    async def admin_root(self, request: Request) -> Redirect:
        return Redirect(
            request.app.route_reverse("admin-review"), status_code=302, headers=HEADERS
        )

    @get("/review", name="admin-review")
    async def review(self, request: Request) -> Template:
        busy = scan_busy(True)
        catalog = await load()
        pending = await suggestions.pending()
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
            },
        )

    @get("/updates", name="admin-updates")
    async def updates(self, request: Request, log: str = "") -> Template:
        lock = acquire()
        busy = lock is None
        if lock:
            lock.close()
        catalog = await load()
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
                "log_run": log_run,
                "running_scan": current_scan if busy else None,
                "log_lines": log_lines,
                "discovery_cursors": discovery_cursors,
                "refresh_intervals": REFRESH_INTERVALS,
                "discover_intervals": DISCOVER_INTERVALS,
            },
        )

    @get("/tools", name="admin-tools")
    async def tools(self, request: Request, check: str = "") -> Template:
        busy = scan_busy(True)
        catalog = await load()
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
                "excluded_rows": excluded_rows,
                "can_refresh": bool(catalog.libraries),
                "check_query": check_query,
                "check": await detection_check(check_query, catalog)
                if check_query.strip()
                else None,
                "discovery_query_count": len(QUERIES),
            },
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
                await save(catalog)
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
            raise ValidationException("Unknown catalog action.")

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
                catalog.message = (
                    f"Kept {library.repository} out of the catalog."
                    if action == "keep-out"
                    else f"Added {library.repository}."
                )
                await save(catalog)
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
                if action == "approve" and item.field == "health":
                    pass  # A health report changes nothing by itself; approving marks it as handled.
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
                    await save(catalog)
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
                    await save(catalog)
                    if back_to_check and action == "refresh":
                        return back_to_check()
                    return page_redirect(app, library_id)
                task = BackgroundTask(
                    run_scan,
                    os.environ.get("GITHUB_TOKEN", ""),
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
            await save(catalog)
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
