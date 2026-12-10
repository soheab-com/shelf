from __future__ import annotations

import asyncio
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
import logging
import os
import re
from datetime import datetime, timedelta
from pathlib import Path

from litestar import Litestar, Request, Response, Router, get
from litestar.config.compression import CompressionConfig
from litestar.contrib.jinja import JinjaTemplateEngine
from litestar.exceptions import NotFoundException
from litestar.response import File
from litestar.template.config import TemplateConfig

from . import feedback, visits
from .catalog import is_dev_mode, scheduler
from .controllers import CONTROLLERS
from .database import database

PROJECT = Path(__file__).resolve().parents[1]
TAG_PREFIX = re.compile(r"(?<![\w@/.-])@?[\w.-]+(?:/[\w.-]+)?@(?=v?\d)")
ASSET_ROUTES = {
    "/css/base.css": "base-style",
    "/css/site-review.css": "site-review-style",
    "/css/catalog.css": "catalog-style",
    "/css/library.css": "library-style",
    "/css/settings.css": "settings-style",
    "/css/news.css": "news-style",
    "/css/features.css": "features-style",
    "/css/about.css": "about-style",
    "/css/tour.css": "tour-style",
    "/css/bottom-sheet.css": "sheet-style",
    "/js/discord-library-catalog.js": "script",
    "/favicon.svg": "favicon",
    "/shelf-banner.png": "shelf-banner",
}
ASSET_FILES = {
    name: PROJECT / "static" / path.lstrip("/") for path, name in ASSET_ROUTES.items()
}


@get("/assets/{asset:str}", name="catalog-asset", sync_to_thread=False)
def serve_asset(asset: str, request: Request) -> File:
    if asset not in ASSET_FILES:
        raise NotFoundException()
    file = ASSET_FILES[asset]
    if not file.is_file():
        raise NotFoundException()
    versioned = request.query_params.get("v") == str(file.stat().st_mtime_ns)
    media_type = {
        "script": "text/javascript",
        "favicon": "image/svg+xml",
        "shelf-banner": "image/png",
    }.get(asset, "text/css")
    return File(
        file,
        media_type=media_type,
        content_disposition_type="inline",
        headers={
            "Cache-Control": "public, max-age=31536000, immutable" if versioned else "no-cache",
        },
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
            "Dev mode enabled (CATALOG_DEV_MODE): GitHub refresh and discovery are disabled."
        )
        return
    task = asyncio.get_running_loop().create_task(
        scheduler(os.environ.get("GITHUB_TOKEN", ""))
    )
    tasks.add(task)
    task.add_done_callback(tasks.discard)


@asynccontextmanager
async def lifespan(_: Litestar) -> AsyncGenerator[None]:
    """Open the database and start the scheduler; stop both on shutdown. Listed first, so it is
    exited last and later lifespans (visitor counts) can still write on the way out."""
    await database.open()
    if not feedback.enabled() or feedback.PRODUCTION:
        start_scheduler()
    try:
        yield
    finally:
        for task in list(tasks):
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        await database.close()


application = Litestar(
    route_handlers=[catalog_router, *([feedback.login, feedback.login_form, feedback.bridge, feedback.authorize_bridge,
        feedback.callback, feedback.submit, feedback.record_view] if feedback.enabled() else [])],
    openapi_config=None,
    compression_config=CompressionConfig(backend="gzip", gzip_compress_level=3),
    template_config=TemplateConfig(
        directory=PROJECT / "templates",
        engine=JinjaTemplateEngine,
        engine_callback=configure_templates,
    ),
    debug=False,
    middleware=[visits.VisitMiddleware()],
    lifespan=[lifespan, visits.lifespan],
    exception_handlers={500: internal_server_error},
)
