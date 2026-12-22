"""The owner's pages. What their forms do is in `manage.py`."""

from __future__ import annotations

import asyncio
import os
import re
import shutil
import sqlite3
from datetime import UTC, datetime
from typing import Annotated, Any, Literal
from urllib.parse import urlencode

from litestar import Controller, Request, get, post
from litestar.background_tasks import BackgroundTask
from litestar.exceptions import ClientException, NotFoundException, ValidationException
from litestar.params import FromPath, Parameter
from litestar.response import Redirect, Template

from shelf.catalog import suggestions
from shelf.catalog.detection import display
from shelf.catalog.store import run_log, running_scan, snapshot
from shelf.db.database import database
from shelf.models import Catalog
from shelf.refresh import user_requests
from shelf.refresh.discovery import describe_state
from shelf.web import admin_data, browse, favorite_stats, feedback, maintainers, oauth, visits
from shelf.web.controllers.common import (
    DISCOVER_INTERVALS,
    FIELD_NAMES,
    HEADERS,
    QUERIES,
    REFRESH_INTERVALS,
    base_context,
    detection_check,
    require_owner,
    route_url,
    scan_busy,
)
from shelf.web.controllers.manage import DONE, FAILED

DOWNLOAD_LOCK = asyncio.Lock()
# Today's salted visitor hashes only exist to count unique visitors; they don't leave the server.
PRIVATE_TABLES = ("visitor_days", "visit_term_hashes")


def strip_private(path: str) -> None:
    with sqlite3.connect(path) as conn:
        for table in PRIVATE_TABLES:
            conn.execute(f"DELETE FROM {table}")
    with sqlite3.connect(path) as conn:
        conn.execute("VACUUM")


async def admin_page(request: Request, page: str, template: str = "", *, catalog: Catalog, **context: Any) -> Template:
    """One of the owner's pages, with the outcome of the form that led to it."""
    busy = context.pop("busy", None)
    return Template(
        template_name=f"pages/admin/{template or page}.html.jinja2",
        headers=HEADERS,
        context={
            **await base_context(
                request,
                nav_section="admin",
                catalog=catalog,
                owner=True,
                busy=scan_busy(True) if busy is None else busy,
                admin=page,
            ),
            "done": DONE.get(request.query_params.get("done", "")),
            "failed": FAILED.get(request.query_params.get("failed", "")),
            "here": request.url.path + (f"?{request.url.query}" if request.url.query else ""),
            **context,
        },
    )


class AdminController(Controller):
    path = "/admin"
    guards = [require_owner]

    @get("/", name="admin-root")
    async def overview(self, request: Request) -> Template:
        busy = scan_busy(True)
        catalog = await snapshot()
        requests, _ = await user_requests.listing(1)
        return await admin_page(
            request,
            "overview",
            catalog=catalog,
            busy=busy,
            data=await admin_data.overview(catalog),
            status=await admin_data.status(catalog, busy),
            requests=requests,
            suggestions=await suggestions.pending(),
            field_names=FIELD_NAMES,
            run_names=admin_data.RUN_NAMES,
        )

    @get("/requests", name="admin-review")
    async def review(self, request: Request) -> Template:
        catalog = await snapshot()
        pending = await suggestions.pending()
        requests, _ = await user_requests.listing(1)
        return await admin_page(
            request,
            "review",
            catalog=catalog,
            requests=requests,
            suggestions=pending,
            current={
                item.id: ", ".join(value) if isinstance(value, list) else value
                for item in pending
                if item.library in catalog.libraries
                and (value := display(catalog.libraries[item.library], catalog.edits.get(item.library, {})).get(item.field))
            },
            senders=await database.suggestion_senders([item.id for item in pending]),
            field_names=FIELD_NAMES,
        )

    @get("/requests/handled", name="admin-handled")
    async def handled(self, request: Request) -> Template:
        handled = await database.handled_suggestions()
        _, decided = await user_requests.listing()
        return await admin_page(
            request,
            "handled",
            catalog=await snapshot(),
            requests=decided,
            suggestions=handled,
            senders=await database.suggestion_senders([int(row["id"]) for row in handled]),
            field_names=FIELD_NAMES,
            maintainer_actions=await maintainers.recent_actions(),
        )

    @get("/updates")
    async def legacy_updates(self, request: Request, log: str = "") -> Redirect:
        return Redirect(route_url(request.app, "admin-updates", query={"log": log}), headers=HEADERS)

    @get("/runs", name="admin-updates")
    async def updates(self, request: Request, log: str = "") -> Template:
        busy = scan_busy(True)
        catalog = await snapshot()
        if log:
            run: Any = next((run for run in catalog.history if run.started == log), None)
            if run is None and (current := await running_scan()) and current["started"] == log:
                run = {**current, "finished": ""}
            return await admin_page(
                request, "updates", "run", catalog=catalog, busy=busy, run=run,
                lines=await run_log(log), run_names=admin_data.RUN_NAMES,
            )
        return await admin_page(
            request,
            "updates",
            catalog=catalog,
            busy=busy,
            status=await admin_data.status(catalog, busy),
            run_names=admin_data.RUN_NAMES,
            discovery_cursors=await describe_state(),
        )

    @get("/refresh", name="admin-refresh")
    async def schedule(self, request: Request) -> Template | Redirect:
        # The list of repositories used to be on this page.
        moved = {key: value for key, value in request.query_params.items() if key in ("kind", "state", "q", "sort", "p") and value}
        if moved:
            return Redirect(route_url(request.app, "admin-repositories") + "?" + urlencode(moved), headers=HEADERS)
        catalog = await snapshot()
        return await admin_page(
            request,
            "refresh",
            "schedule",
            catalog=catalog,
            kinds=admin_data.kind_counts(catalog),
            hours=admin_data.HOUR_CHOICES,
            hours_name=admin_data.hours_name,
            signal_labels=admin_data.SIGNAL_LABELS,
            refresh_intervals=REFRESH_INTERVALS,
            discover_intervals=DISCOVER_INTERVALS,
        )

    @get("/repositories", name="admin-repositories")
    async def repositories(
        self,
        request: Request,
        kind: Literal["", "library", "addon", "fork"] = "",
        state_filter: Annotated[
            Literal["", "due", "overdue", "slim", "archived", "pinned"], Parameter(query="state")
        ] = "",
        q: Annotated[str, Parameter(max_length=100)] = "",
        sort: Literal["score", "next", "last", "name"] = "score",
        p: Annotated[int, Parameter(ge=0, le=1000)] = 0,
        check: Annotated[str, Parameter(max_length=200)] = "",
    ) -> Template:
        catalog = await snapshot()
        rows, total = await admin_data.refresh_rows(
            catalog, kind=kind, state=state_filter, q=q, sort=sort, offset=p * 50
        )
        return await admin_page(
            request,
            "repositories",
            catalog=catalog,
            rows=rows,
            total=total,
            filters={"q": q, "kind": kind, "state": state_filter, "sort": sort, "p": p},
            kinds=admin_data.kind_counts(catalog),
            hidden=[
                display(catalog.libraries[key], catalog.edits.get(key, {}))
                for key in catalog.excluded
                if key in catalog.libraries
            ],
            check_query=check,
            check=await detection_check(check, catalog) if check.strip() else None,
            discovery_query_count=len(QUERIES),
        )

    @get("/visitors", name="admin-visitors")
    async def visitors(
        self,
        request: Request,
        window: Annotated[Literal["today", "30", "90", "365"], Parameter(query="range")] = "30",
    ) -> Template:
        days = {"today": 1, "30": 30, "90": 90, "365": 365}[window]
        data = await visits.report(days)
        favorites = await favorite_stats.report(days)
        return await admin_page(
            request, "visitors", catalog=await snapshot(), data=data, favorites=favorites, range=window,
            period="hour" if days == 1 else "week" if days > 90 else "day",
            visitors_chart=admin_data.by_week(data.per_day) if days > 90 else data.per_day,
            favorites_chart=admin_data.by_week(favorites.per_day) if days > 90 else favorites.per_day,
        )

    @get("/stats", name="admin-stats")
    async def stats(self, request: Request) -> Template:
        catalog = await snapshot()
        return await admin_page(request, "stats", catalog=catalog, data=await admin_data.stats(catalog))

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
        names = await browse.tables()
        if name not in names:
            raise NotFoundException("No such table.")
        data = await browse.rows(name, offset=offset, q=q, known=names)
        return await admin_page(
            request, "stats", "browse", catalog=await snapshot(), name=name, data=data, offset=offset, q=q,
            table_names=names,
        )

    @get("/tools", name="admin-tools")
    async def tools(self, request: Request, check: str = "") -> Template | Redirect:
        if check:
            return Redirect(
                route_url(request.app, "admin-repositories", query={"check": check[:200]}, fragment="check"),
                headers=HEADERS,
            )
        catalog = await snapshot()
        return await admin_page(
            request,
            "tools",
            "settings",
            catalog=catalog,
            providers=[
                {
                    "label": settings.label,
                    "name": provider,
                    "configured": bool(oauth.credentials(provider)),
                    "environment_managed": bool(oauth.environment_credentials(provider)),
                    "callback": oauth.origin() + oauth.callback_path(provider),
                }
                for provider, settings in oauth.PROVIDERS.items()
            ] if oauth.configuration_directory() is not None else [],
            switches=await feedback.switches(request),
            github_sign_in=bool(oauth.credentials("github")),
            requests_today=(await user_requests.counts_today("", datetime.now(UTC)))[1],
            hours=admin_data.HOUR_CHOICES,
            hours_name=admin_data.hours_name,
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
            route_url(request.app, "admin-tools", query={"done": "credentials"}),
            status_code=303, headers=HEADERS,
        )
