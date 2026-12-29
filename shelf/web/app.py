from __future__ import annotations

import asyncio
import logging
import re
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta

from litestar import Litestar, Request, Response, Router, get
from litestar.response import Redirect
from litestar.static_files import create_static_files_router
from litestar.plugins.jinja import JinjaTemplateEngine
from litestar.template.config import TemplateConfig

from shelf import config
from shelf.db.database import database
from shelf.paths import PROJECT
from shelf.refresh.scan import is_dev_mode
from shelf.refresh.scheduler import scheduler
from shelf.web import assets, edge, error_alerts, feedback, icons, licenses, members, not_found, pages, visits
from shelf.web.controllers import CONTROLLERS
from shelf.web.controllers.common import assessed_catalog, card_avatar

TAG_PREFIX = re.compile(r"(?<![\w@/.-])@?[\w.-]+(?:/[\w.-]+)?@(?=v?\d)")


assets.publish()


@get("/favicon.ico", opt={"asset": True})
async def favicon() -> Redirect:
    return Redirect(assets.url("/favicon.svg"))


catalog_router = Router(
    path=config.url_prefix() or "/",
    route_handlers=[
        *CONTROLLERS,
        favicon,
        # Caddy serves these in production; this is for running Shelf on its own.
        create_static_files_router(path="/assets", directories=[assets.FOLDER], name="catalog-asset"),
    ],
)


def configure_templates(engine: JinjaTemplateEngine) -> None:
    engine.engine.trim_blocks = True
    engine.engine.lstrip_blocks = True
    engine.engine.add_extension(icons.IconExtension)
    engine.engine.globals["static_url"] = assets.url
    engine.engine.globals["inline_script"] = assets.inline_script
    engine.engine.globals["build_id"] = assets.build_id
    engine.engine.globals["icon_sets"] = assets.icon_sets
    engine.engine.globals["catalog_styles"] = visits.THEMES
    engine.engine.filters["card_avatar"] = card_avatar
    # The first 42 bits of a Discord ID are when it was made, in milliseconds since 2015.
    attribute = engine.engine.getitem  # a preview shows a made-up account, as a dictionary
    engine.engine.filters["discord_joined"] = joined = lambda subject: (
        datetime.fromtimestamp(((int(subject) >> 22) + 1_420_070_400_000) / 1000, UTC).strftime("%b %-d, %Y")
    )
    # Who is signed in, as the member list and the profile want it.
    engine.engine.filters["as_member"] = lambda me: {
        "name": attribute(me, "name") or attribute(me, "username"), "handle": attribute(me, "username"), "avatar": attribute(me, "avatar") or "",
        "since": joined(subject) if attribute(me, "provider") == "discord" and (subject := attribute(me, "subject") or "").isdecimal() else "",
        "roles": [], "facts": [],
    }
    engine.engine.filters["library_bot"] = members.library_bot
    engine.engine.filters["license_meaning"] = licenses.meaning
    engine.engine.filters["as_datetime"] = datetime.fromisoformat
    # Monorepo tags read "package@1.2.0"; the library's own name already says which package it is.
    engine.engine.filters["bare_version"] = lambda text: TAG_PREFIX.sub("", str(text))
    # `selectattr('roles', 'contains', 'member')`: Jinja's own `in` test only works the other way round.
    engine.engine.tests["contains"] = lambda values, item: item in (values or ())
    engine.engine.filters["add_minutes"] = lambda value, minutes: (
        value + timedelta(minutes=minutes)
    )


log = logging.getLogger(__name__)
tasks: set[asyncio.Task[None]] = set()


def internal_server_error(_request: Request, exc: Exception) -> Response[dict[str, str | int]]:
    log.error("Unhandled catalog request error", exc_info=exc)
    return Response(
        {"status_code": 500, "detail": "Something went wrong. Please try again later."},
        status_code=500,
        headers={"Cache-Control": "no-store"},
    )


def start_scheduler() -> None:
    if is_dev_mode():
        log.info(
            "Dev mode (SHELF_DEV_MODE): GitHub refresh and discovery are off."
        )
        return
    task = asyncio.get_running_loop().create_task(
        scheduler(config.github_token(), on_change=pages.epochs.ensure)
    )
    tasks.add(task)
    task.add_done_callback(tasks.discard)


async def watch_epochs() -> None:
    """Keep the static page tree aligned with catalog edits, reviews, and the scoring hour."""
    while True:
        await asyncio.sleep(30)
        try:
            await pages.epochs.ensure()
        except Exception:
            log.exception("Could not refresh the static site epoch")


async def warm_catalog() -> None:
    try:
        await assessed_catalog()
        # Starts the first epoch of page files and renders the most visited pages into it.
        await pages.epochs.ensure()
    except Exception:
        log.exception("Could not warm the catalog cache")


@asynccontextmanager
async def lifespan(_: Litestar) -> AsyncGenerator[None]:
    """Keep the database open until the visitor lifespan finishes writing."""
    await database.open()
    if feedback.enabled():
        await feedback.open_pool()
    task = asyncio.create_task(warm_catalog())
    tasks.add(task)
    task.add_done_callback(tasks.discard)
    watcher = asyncio.create_task(watch_epochs())
    tasks.add(watcher)
    watcher.add_done_callback(tasks.discard)
    if config.background() and (not feedback.enabled() or feedback.PRODUCTION):
        start_scheduler()
    try:
        yield
    finally:
        for task in list(tasks):
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        await pages.epochs.close()
        await feedback.close_pool()
        await database.close()


application = Litestar(
    route_handlers=[catalog_router, *([feedback.login, feedback.login_form, feedback.bridge, feedback.authorize_bridge,
        feedback.callback, feedback.submit, feedback.record_view] if feedback.enabled() else [])],
    openapi_config=None,
    # Caddy compresses responses on their way out, and page files are stored compressed already.
    middleware=[edge.EdgeMiddleware(), pages.PageMiddleware()],
    template_config=TemplateConfig(
        directory=PROJECT / "templates",
        engine=JinjaTemplateEngine,
        engine_callback=configure_templates,
    ),
    debug=False,
    lifespan=[error_alerts.lifespan, lifespan, visits.lifespan],
    exception_handlers={404: not_found.not_found, 500: internal_server_error},
)
