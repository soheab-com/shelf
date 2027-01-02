"""What the owner's forms do. Every answer goes back to the page it came from and says what happened there."""

from __future__ import annotations

from typing import Annotated, Any, Literal
from urllib.parse import parse_qsl, urlencode, urlsplit

import msgspec
from litestar import Controller, Litestar, Request, post
from litestar.background_tasks import BackgroundTask
from litestar.enums import RequestEncodingType
from litestar.exceptions import NotFoundException, ValidationException
from litestar.params import Body
from litestar.response import Redirect

from shelf import config
from shelf.catalog import suggestions, understanding
from shelf.catalog.detection import display
from shelf.catalog.priority import KINDS
from shelf.catalog.store import acquire, load, now, save, save_settings
from shelf.db.database import database
from shelf.models import Catalog
from shelf.ops.shrink import shrink as shrink_database
from shelf.refresh import refresher, user_requests
from shelf.refresh.http import HTTPError, HTTPStatusError
from shelf.refresh.scan import is_dev_mode, run_scan
from shelf.web import assessment, maintainers, support
from shelf.web.controllers.common import (
    DISCOVER_INTERVALS,
    EDITABLE,
    HEADERS,
    REFRESH_INTERVALS,
    REPOSITORY_NAME,
    edit_value,
    fetch_library,
    page_redirect,
    require_owner,
    route_url,
)

# The address carries one of these keys, never a text.
DONE = {
    "saved": "Saved.",
    "support-reset": "The answers are deleted, and everyone is asked again.",
    "ai-key": "The key works and is saved. Descriptions are read by AI from now on.",
    "ai-off": "The key is removed. Descriptions are ranked by their words again.",
    "paused": "Scheduled runs are paused.",
    "resumed": "Scheduled runs are on again.",
    "restarted": "Every wait starts again from now.",
    "started": "The run has started.",
    "compacting": "Compacting the database. This can take a minute.",
    "approve": "Approved.",
    "deny": "Request denied.",
    "reject": "Suggestion rejected.",
    "handled": "Marked as handled.",
    "dismissed": "Dismissed.",
    "added": "Added to Shelf.",
    "keep-out": "It will stay off Shelf.",
    "exclude": "Hidden from Shelf.",
    "restore": "Visible on Shelf again.",
    "credentials": "Sign-in details saved.",
}
FAILED = {
    "ai-shape": "That doesn’t look like a key. Copy it again, without spaces.",
    "ai-refused": "TypeSafe refused this key, so it isn’t saved.",
    "ai-unreachable": "TypeSafe didn’t answer, so the key couldn’t be checked and isn’t saved. Try again in a minute.",
    "busy": "Shelf is updating from GitHub, so nothing was changed. Try again when it’s done.",
    "dev": "This copy of Shelf runs in dev mode and doesn’t start GitHub runs.",
}

SCANS = ("discover", "discover-popular", "refresh-all", "refresh-features", "refresh")
LISTING = ("edit", "reset", "exclude", "restore")


async def save_and_show(catalog: Catalog) -> None:
    """Save an owner edit and wait for fresh rows, so the next page shows the change."""
    await save(catalog)
    await assessment.fresh()


def parse_hours(raw: str, default: float) -> float:
    """Hours from a form: "6", "6 h", "36 hours" or "3 days"."""
    text = raw.strip().lower()
    factor = 24 if text.endswith(("d", "day", "days")) else 1
    number = text.rstrip("daysourh ").strip()
    try:
        return min(24 * 365, max(1, float(number) * factor))
    except ValueError:
        return default


def back_url(app: Litestar, back: str, default: str) -> str:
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


def answer(
    app: Litestar, back: str, default: str, *, done: str = "", failed: str = "",
    background: BackgroundTask | None = None,
) -> Redirect:
    """Back to the page the form is on. The owner's pages also learn what happened, from the address."""
    target = urlsplit(back_url(app, back, default))
    if not target.path.startswith(app.route_reverse("admin-root").rstrip("/")):
        return Redirect(target.geturl(), status_code=303, headers=HEADERS, background=background)
    query = [(key, value) for key, value in parse_qsl(target.query) if key not in ("done", "failed")]
    query.append(("failed", failed) if failed else ("done", done))
    return Redirect(
        target._replace(query=urlencode(query)).geturl(), status_code=303, headers=HEADERS, background=background
    )


Percentage = Annotated[float, msgspec.Meta(ge=0, le=100)]


class ScheduleForm(msgspec.Struct):
    refresh_mode: Literal["score", "groups", "on_demand"] = "score"
    public_refresh: Literal["off", "basic", "full"] = "off"
    library_min: str = ""
    library_max: str = ""
    addon_min: str = ""
    addon_max: str = ""
    fork_min: str = ""
    fork_max: str = ""
    archived: Literal["manual", "60d"] = "manual"
    discover_days: int = 0
    feature_refresh_hours: int = 0
    slim_below: Percentage = 35
    reserve: Annotated[float, msgspec.Meta(ge=0, le=50)] = 10
    weight_views: Percentage = 25
    weight_position: Percentage = 15
    weight_stars: Percentage = 10
    weight_health: Percentage = 10
    weight_reviews: Percentage = 8
    weight_push: Percentage = 12
    weight_release: Percentage = 8
    weight_changes: Percentage = 6
    weight_open_items: Percentage = 6


class RequestRulesForm(msgspec.Struct):
    auto_approve: Literal["on", ""] = ""
    request_floor_hours: str = "6"
    requests_per_person: Annotated[int, msgspec.Meta(ge=1, le=100)] = 5
    requests_per_day: Annotated[int, msgspec.Meta(ge=1, le=10_000)] = 50


class PinForm(msgspec.Struct):
    library: int
    pin: str = "score"
    back: str = ""


class SwitchForm(msgspec.Struct):
    key: str
    on: Literal["on", ""] = ""


Form = Body(media_type=RequestEncodingType.URL_ENCODED)


class ManageController(Controller):
    path = "/manage"
    guards = [require_owner]

    @post("/switch", name="manage-switch", status_code=303)
    async def switch(self, request: Request, data: Annotated[SwitchForm, Form]) -> Redirect:
        if data.key == "reviews_enabled":
            await database.set_reviews_enabled(data.on == "on")
        elif data.key == "support_question":
            await support.switch(data.on == "on")
        elif data.key in database.SITE_SWITCHES:
            await database.set_site_switch(data.key, data.on == "on")
        else:
            raise ValidationException("Unknown switch.")
        return answer(request.app, "", "admin-tools", done="saved")

    @post("/support-reset", name="manage-support-reset", status_code=303)
    async def support_reset(self, request: Request) -> Redirect:
        await support.reset()
        return answer(request.app, "", "admin-community", done="support-reset")

    @post("/ai-key", name="manage-ai-key", status_code=303, request_max_body_size=4096)
    async def ai_key(self, request: Request) -> Redirect:
        """Saves the key for Jev once it has worked. It is never logged or sent back."""
        form = await request.form()
        if form.get("remove"):
            understanding.save_key("")
            return answer(request.app, "", "admin-ai", done="ai-off")
        key = str(form.get("key") or "").strip()
        if not understanding.KEY_SHAPE.fullmatch(key):
            return answer(request.app, "", "admin-ai", failed="ai-shape")
        try:
            await understanding.ask("a Python library for a music bot", key)
        except HTTPStatusError as error:
            return answer(request.app, "", "admin-ai", failed="ai-refused" if error.status in (401, 403) else "ai-unreachable")
        except HTTPError:
            return answer(request.app, "", "admin-ai", failed="ai-unreachable")
        understanding.save_key(key)
        return answer(request.app, "", "admin-ai", done="ai-key")

    @post("/refresh-settings", name="manage-refresh-settings", status_code=303)
    async def schedule(self, request: Request, data: Annotated[ScheduleForm, Form]) -> Redirect:
        handle = acquire()
        if handle is None:
            return answer(request.app, "", "admin-refresh", failed="busy")
        with handle:
            catalog = await load()
            catalog.refresh_mode = data.refresh_mode
            catalog.public_refresh = data.public_refresh
            for kind in KINDS:
                lo = parse_hours(getattr(data, f"{kind}_min"), catalog.intervals[kind][0])
                hi = parse_hours(getattr(data, f"{kind}_max"), catalog.intervals[kind][1])
                catalog.intervals[kind] = [min(lo, hi), max(lo, hi)]
            catalog.archived_hours = -1 if data.archived == "manual" else 1440
            if data.discover_days in DISCOVER_INTERVALS:
                catalog.discover_days = data.discover_days
            if data.feature_refresh_hours in REFRESH_INTERVALS:
                catalog.feature_refresh_hours = data.feature_refresh_hours
            catalog.slim_below = data.slim_below
            catalog.reserve_share = data.reserve / 100
            catalog.weights = {name: getattr(data, f"weight_{name}") for name in catalog.weights}
            await save_settings(catalog)
            await refresher.rescore(catalog)
        return answer(request.app, "", "admin-refresh", done="saved")

    @post("/request-rules", name="manage-request-rules", status_code=303)
    async def request_rules(self, request: Request, data: Annotated[RequestRulesForm, Form]) -> Redirect:
        handle = acquire()
        if handle is None:
            return answer(request.app, "", "admin-tools", failed="busy")
        with handle:
            catalog = await load()
            catalog.auto_approve = data.auto_approve == "on"
            catalog.request_floor_hours = parse_hours(data.request_floor_hours, 6)
            catalog.requests_per_person = data.requests_per_person
            catalog.requests_per_day = data.requests_per_day
            await save_settings(catalog)
        return answer(request.app, "", "admin-tools", done="saved")

    @post("/pin", name="manage-pin", status_code=303)
    async def pin(self, request: Request, data: Annotated[PinForm, Form]) -> Redirect:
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
        return answer(request.app, data.back, "admin-repositories", done="saved")

    @post("/requests/{request_id:int}/{decision:str}", name="manage-request", status_code=303)
    async def decide(
        self, request: Request, request_id: int, decision: Literal["approve", "deny"]
    ) -> Redirect:
        await user_requests.decide(request_id, decision == "approve")
        return answer(request.app, "", "admin-review", done=decision)

    @post("/shrink", name="manage-shrink", status_code=303)
    async def shrink(self, request: Request) -> Redirect:
        handle = acquire()
        if handle is None:
            return answer(request.app, "", "admin-database", failed="busy")

        async def run() -> None:
            with handle:
                await shrink_database()

        return answer(request.app, "", "admin-database", done="compacting", background=BackgroundTask(run))

    @post("/", name="admin-manage", status_code=303)
    async def manage(self, request: Request) -> Redirect:
        """The buttons that name their `action`, on the owner's pages and on a library's own."""
        form = await request.form()
        action = str(form.get("action", ""))
        if action in ("pause", "resume", "restart"):
            return await self.set_timers(request.app, action, form)
        if action in ("approve", "reject"):
            return await self.review(request.app, action, form)
        if action in ("add", "keep-out"):
            return await self.add(request.app, action, form)
        if action in SCANS:
            return await self.scan(request.app, action, form)
        if action in LISTING:
            return await self.change_listing(request.app, action, form)
        raise ValidationException("Unknown Shelf action.")

    @staticmethod
    def library_in(form: Any) -> int:
        value = str(form.get("library", ""))
        if not value.isdecimal() or len(value) > 16 or not int(value):
            raise ValidationException("Choose a library.")
        return int(value)

    async def set_timers(self, app: Litestar, action: str, form: Any) -> Redirect:
        back = str(form.get("back", ""))
        handle = acquire()
        if handle is None:
            return answer(app, back, "admin-updates", failed="busy")
        with handle:
            catalog = await load()
            catalog.paused = action == "pause"
            if action == "restart":
                catalog.schedule_anchor = now()
            await save_settings(catalog)
        return answer(app, back, "admin-updates", done={"pause": "paused", "resume": "resumed"}.get(action, "restarted"))

    async def review(self, app: Litestar, action: str, form: Any) -> Redirect:
        identifier = str(form.get("suggestion", ""))
        item = (
            await suggestions.get_pending(int(identifier))
            if identifier.isdecimal() and len(identifier) <= 16
            else None
        )
        if not item:
            raise NotFoundException("Suggestion not found.")
        report = item.field in ("health", "feedback")
        # Reports and site feedback change nothing by themselves; approving marks them handled.
        if action == "approve" and not report:
            handle = acquire()
            if handle is None:
                return answer(app, "", "admin-review", failed="busy")
            with handle:
                catalog = await load()
                if not item.library:
                    parents = tuple(part.strip() for part in item.value.split(",") if part.strip())
                    catalog.add_manually(
                        await fetch_library(item.repository, parents, pending="The suggestion is still pending.")
                    )
                elif item.library in catalog.libraries:
                    catalog.edits.setdefault(item.library, {})[item.field] = item.value
                else:
                    raise NotFoundException("Library not found.")
                await save_and_show(catalog)
        await suggestions.finish(item.id, "approved" if action == "approve" else "rejected")
        done = action if not report else "handled" if action == "approve" else "dismissed"
        return answer(app, "", "admin-review", done=done)

    async def add(self, app: Litestar, action: str, form: Any) -> Redirect:
        repository, back = str(form.get("repository", "")), str(form.get("back", ""))
        if not REPOSITORY_NAME.fullmatch(repository):
            raise ValidationException("Choose a repository.")
        library = await fetch_library(repository)
        handle = acquire()
        if handle is None:
            return answer(app, back, "admin-repositories", failed="busy")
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
                f"Kept {library.repository} off Shelf." if action == "keep-out" else f"Added {library.repository}."
            )
            await save_and_show(catalog)
        return answer(app, back, "admin-repositories", done="added" if action == "add" else action)

    async def scan(self, app: Litestar, action: str, form: Any) -> Redirect:
        """Start a run. Without `back` it was asked for on a library's page, which then shows how it goes."""
        back = str(form.get("back", ""))
        library_id = self.library_in(form) if action == "refresh" else 0
        stars = None
        if action == "discover-popular":
            typed = str(form.get("popular_min_stars", "")).strip()
            if not (typed.isascii() and typed.isdecimal() and len(typed) <= 9):
                raise ValidationException("Enter a nonnegative whole number of stars.")
            stars = int(typed)
        handle = acquire()
        if handle is None:
            return answer(app, back, "admin-updates", failed="busy") if back else page_redirect(app, library_id)
        started = False
        try:
            catalog = await load()
            if library_id and library_id not in catalog.libraries:
                raise NotFoundException("Library not found.")
            if is_dev_mode() and action != "refresh-features":
                if back:
                    return answer(app, back, "admin-updates", failed="dev")
                catalog.message = "Dev mode is enabled: GitHub refresh and discovery are disabled."
                await save_and_show(catalog)
                return page_redirect(app, library_id)
            task = BackgroundTask(
                run_scan, config.github_token(), action, library_id, handle, popular_min_stars=stars
            )
            started = True
            if back:
                return answer(app, back, "admin-updates", done="started", background=task)
            return page_redirect(app, library_id, background=task)
        finally:
            if not started:
                handle.close()

    async def change_listing(self, app: Litestar, action: str, form: Any) -> Redirect:
        back, library_id = str(form.get("back", "")), self.library_in(form)
        handle = acquire()
        if handle is None:
            return (
                answer(app, back, "admin-repositories", failed="busy") if back
                else page_redirect(app, library_id, tab="manage")
            )
        with handle:
            catalog = await load()
            if library_id not in catalog.libraries:
                raise NotFoundException("Library not found.")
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
        if back:
            return answer(app, back, "admin-repositories", done=action if action in DONE else "saved")
        return page_redirect(app, library_id, tab="manage")
