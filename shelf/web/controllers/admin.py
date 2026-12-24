"""The owner's pages. What their forms do is in `manage.py`."""

from __future__ import annotations

import asyncio
import re
from datetime import UTC, datetime
from typing import Annotated, Any
from urllib.parse import urlencode

from litestar import Controller, Request, get, post
from litestar.exceptions import NotFoundException, ValidationException
from litestar.params import FromPath, Parameter
from litestar.response import Redirect, Template

from shelf.catalog import suggestions, understanding
from shelf.catalog.detection import display
from shelf.catalog.intent_search import rank_intent
from shelf.catalog.store import run_log, running_scan, snapshot
from shelf.db.database import database
from shelf.models import Catalog
from shelf.refresh import user_requests
from shelf.refresh.discovery import describe_state
from shelf.refresh.http import HTTPError
from shelf.web import admin_data, feedback, maintainers, oauth
from shelf.web.assessment import assessed_catalog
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
from shelf.web.insights import visitors
from shelf.web.insights.base import Filters, Item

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
            week=await visitors.report(Filters({"range": "7"}, visitors.FIELDS)),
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
        filters = Filters(
            request.query_params, {"type": "", "outcome": "", "q": ""},
            choices={"type": ("maintainers", "suggestions", "requests"), "outcome": ("yes", "no")},
        )
        wanted, outcome, words = filters["type"], filters["outcome"], filters["q"].casefold()
        # A search looks further back than the page shows by itself.
        limit = 500 if words or outcome else 100 if wanted else 25

        def shown(kind: str, said_yes: bool | None, *texts: object) -> bool:
            return (
                wanted in ("", kind)
                and (not outcome or said_yes is (outcome == "yes"))
                and any(words in str(text or "").casefold() for text in texts)
            )

        handled = await database.handled_suggestions(limit)
        senders = await database.suggestion_senders([int(row["id"]) for row in handled])
        _, decided = await user_requests.listing(limit)
        return await admin_page(
            request,
            "handled",
            catalog=await snapshot(),
            requests=[
                item for item in decided
                if shown("requests", item.status != "denied", item.repository, item.name, item.username)
            ],
            suggestions=[
                row for row in handled
                if shown("suggestions", row["status"] == "approved", row["repository"], row["value"], row["note"],
                         (senders.get(row["id"]) or {}).get("discord_username"))
            ],
            senders=senders,
            field_names=FIELD_NAMES,
            maintainer_actions=[
                item for item in await maintainers.recent_actions(limit)
                if shown("maintainers", None, item["repository"], item["username"])
            ],
            filters=filters,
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
        filters = Filters(request.query_params, {"kind": "", "result": ""}, choices={"result": admin_data.RESULTS})
        return await admin_page(
            request,
            "updates",
            catalog=catalog,
            busy=busy,
            status=await admin_data.status(catalog, busy),
            run_names=admin_data.RUN_NAMES,
            runs=[
                run for run in catalog.history
                if filters["kind"] in ("", run.action)
                and (not filters["result"] or admin_data.RESULTS[filters["result"]][1](run))
            ],
            run_kinds=sorted({run.action for run in catalog.history}),
            results=admin_data.RESULTS,
            filters=filters,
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
        p: Annotated[int, Parameter(ge=0, le=1000)] = 0,
        check: Annotated[str, Parameter(max_length=200)] = "",
    ) -> Template:
        catalog = await snapshot()
        filters = Filters(
            request.query_params,
            {"q": "", "kind": "", "language": "", "stars": "", "state": "", "sort": ""},
            {"sort": "score"},
            {"kind": admin_data.KIND_LABELS, "stars": admin_data.STARS, "state": admin_data.STATES, "sort": admin_data.SORTS},
        )
        rows, total = await admin_data.refresh_rows(catalog, filters.values, offset=p * 50)
        return await admin_page(
            request,
            "repositories",
            catalog=catalog,
            rows=rows,
            total=total,
            filters=filters,
            at=p,
            languages=admin_data.languages(catalog),
            stars=admin_data.STARS,
            states=admin_data.STATES,
            sorts=admin_data.SORTS,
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

    @get("/ai", name="admin-ai")
    async def ai(self, request: Request) -> Template:
        """The key for Jev, and a way to see what it makes of a description."""
        tried = request.query_params.get("try", "").strip()[:300]
        sure: list[Item] = []
        results, problem = None, ""
        if tried and understanding.available():
            try:
                answers = await understanding.ask(tried)
            except HTTPError as error:
                problem = str(error)
            else:
                _, rows = await assessed_catalog(request)
                found = understanding.read(answers)
                scores = [rank_intent(tried, rows), rank_intent(tried, rows, found.words, found.languages)]
                results = [
                    [Item(name=row["repository"], count=round(found[row["id"]] * 100), key=str(row["id"]))
                     for row in sorted((row for row in rows if row["id"] in found), key=lambda row: (-found[row["id"]], -row["stars"]))[:10]]
                    for found in scores
                ]
                language = answers.get("language")
                sure = [Item(name=label, count=round(answers[key].noul * 100), shown=f"{answers[key].noul:.0%}")
                        for key, (label, _, _) in understanding.TOPICS.items() if key in answers]
                if language and "names_language" in answers:
                    named = answers["names_language"].noul
                    sure.append(Item(name="Names a language", count=round(named * 100), shown=f"{named:.0%}"))
                    chance = language.probabilities.get(language.choice, 0)
                    sure.append(Item(name=language.choice, count=round(chance * 100), shown=f"{chance:.0%}"))
                sure = sorted((item for item in sure if item.count), key=lambda item: -item.count)
        return await admin_page(
            request, "ai", catalog=await snapshot(), tried=tried, problem=problem, sure=sure, results=results,
            asked=understanding.asked_today(), per_day=understanding.PER_DAY, failure=understanding.last_failure,
            from_environment=understanding.key_from_environment(), needed=round(understanding.SURE * 100),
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
