from __future__ import annotations

import asyncio
import os
import re
from datetime import datetime, timedelta
from pathlib import Path

from litestar import Litestar, Router, get
from litestar.contrib.jinja import JinjaTemplateEngine
from litestar.exceptions import NotFoundException
from litestar.response import File
from litestar.template.config import TemplateConfig

from .catalog import scheduler
from .controllers import CONTROLLERS
from .database import database

PROJECT = Path(__file__).resolve().parents[1]
TAG_PREFIX = re.compile(r"(?<![\w@/.-])@?[\w.-]+(?:/[\w.-]+)?@(?=v?\d)")
ASSET_ROUTES = {
    "/css/base.css": "base-style",
    "/css/catalog.css": "catalog-style",
    "/css/library.css": "library-style",
    "/css/settings.css": "settings-style",
    "/css/news.css": "news-style",
    "/css/about.css": "about-style",
    "/css/tour.css": "tour-style",
    "/css/bottom-sheet.css": "sheet-style",
    "/js/discord-library-catalog.js": "script",
    "/favicon.svg": "favicon",
}
ASSET_FILES = {
    name: PROJECT / "static" / path.lstrip("/") for path, name in ASSET_ROUTES.items()
}


@get("/assets/{asset:str}", name="catalog-asset", sync_to_thread=False)
def serve_asset(asset: str) -> File:
    if asset not in ASSET_FILES:
        raise NotFoundException()
    media_type = (
        "text/javascript"
        if asset == "script"
        else "image/svg+xml"
        if asset == "favicon"
        else "text/css"
    )
    return File(
        ASSET_FILES[asset], media_type=media_type, content_disposition_type="inline"
    )


catalog_router = Router(
    path=os.environ.get("CATALOG_PATH", "/discord/libraries").rstrip("/") or "/",
    route_handlers=[*CONTROLLERS, serve_asset],
)


def configure_templates(engine: JinjaTemplateEngine) -> None:
    def static_url(path: str) -> str:
        file = PROJECT / "static" / path.lstrip("/")
        url = application.route_reverse("catalog-asset", asset=ASSET_ROUTES[path])
        return f"{url}?v={file.stat().st_mtime_ns}" if file.is_file() else url

    engine.engine.globals["static_url"] = static_url
    engine.engine.filters["as_datetime"] = datetime.fromisoformat
    # Monorepo tags read "package@1.2.0"; the library's own name already says which package it is.
    engine.engine.filters["bare_version"] = lambda text: TAG_PREFIX.sub("", str(text))
    # `selectattr('roles', 'contains', 'member')`: Jinja's own `in` test only works the other way round.
    engine.engine.tests["contains"] = lambda values, item: item in (values or ())
    engine.engine.filters["add_minutes"] = lambda value, minutes: (
        value + timedelta(minutes=minutes)
    )


tasks: set[asyncio.Task[None]] = set()


def start_scheduler() -> None:
    task = asyncio.get_running_loop().create_task(
        scheduler(os.environ.get("GITHUB_TOKEN", ""))
    )
    tasks.add(task)
    task.add_done_callback(tasks.discard)


async def on_startup() -> None:
    await database.open()
    start_scheduler()


async def on_shutdown() -> None:
    for task in list(tasks):
        task.cancel()
    if tasks:
        await asyncio.gather(*tasks, return_exceptions=True)
    await database.close()


application = Litestar(
    on_startup=[on_startup],
    on_shutdown=[on_shutdown],
    route_handlers=[catalog_router],
    openapi_config=None,
    template_config=TemplateConfig(
        directory=PROJECT / "templates",
        engine=JinjaTemplateEngine,
        engine_callback=configure_templates,
    ),
)
