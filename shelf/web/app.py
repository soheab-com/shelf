from __future__ import annotations

import asyncio
import gzip
import logging
import os
import re
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

import brotli
from litestar import Litestar, Request, Response, Router, route
from litestar.config.compression import CompressionConfig
from litestar.exceptions import NotFoundException
from litestar.params import FromPath
from litestar.plugins.jinja import JinjaTemplateEngine
from litestar.template.config import TemplateConfig

from shelf.db.database import database
from shelf.paths import PROJECT
from shelf.refresh.scan import is_dev_mode
from shelf.refresh.scheduler import scheduler
from shelf.web import feedback, visits
from shelf.web.controllers import CONTROLLERS
from shelf.web.controllers.common import assessed_catalog

TAG_PREFIX = re.compile(r"(?<![\w@/.-])@?[\w.-]+(?:/[\w.-]+)?@(?=v?\d)")
GITHUB_AVATAR = re.compile(r"https://avatars[.]githubusercontent[.]com/u/[0-9]+(?:[?]v=[0-9]+)?")


def card_avatar(url: str) -> str:
    if not GITHUB_AVATAR.fullmatch(url):
        return url
    separator = "&" if "?" in url else "?"
    return f"{url}{separator}s=96"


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
    "/shelf-banner.webp": "shelf-banner-webp",
}
ASSET_FILES = {
    name: PROJECT / "static" / path.lstrip("/") for path, name in ASSET_ROUTES.items()
}


@lru_cache(maxsize=len(ASSET_FILES) * 2)
def asset_source(file: Path, _modified: int) -> tuple[bytes, str]:
    body = file.read_bytes()
    return body, sha256(body).hexdigest()


@lru_cache(maxsize=len(ASSET_FILES) * 4)
def asset_representation(file: Path, modified: int, encoding: str) -> tuple[bytes, str, str]:
    body, digest = asset_source(file, modified)
    if encoding == "br":
        body = brotli.compress(body, mode=brotli.MODE_TEXT, quality=8)
    elif encoding == "gzip":
        body = gzip.compress(body, compresslevel=6, mtime=0)
    return body, digest, f'"{sha256(body).hexdigest()}"'


def asset_encoding(header: str) -> str | None:
    preferences: dict[str, float] = {}
    for value in header.lower().split(","):
        name, *params = value.split(";")
        quality = 1.0
        for param in params:
            key, _, weight = param.strip().partition("=")
            if key == "q":
                try:
                    quality = float(weight)
                except ValueError:
                    quality = 0.0
        preferences[name.strip()] = quality if 0 <= quality <= 1 else 0.0
    wildcard = preferences.get("*", 0.0)
    weights = {
        "br": preferences.get("br", wildcard),
        "gzip": preferences.get("gzip", wildcard),
        "identity": preferences.get("identity", 0.0),
    }
    best = max(weights, key=weights.__getitem__)
    if weights[best] > 0:
        return best
    return None if preferences.get("identity", preferences.get("*", 1)) == 0 else "identity"


def asset_cache_control(versioned: bool) -> str:
    return "public, max-age=31536000, immutable" if versioned else "no-cache"


@route("/assets/{asset:str}", http_method=["GET", "HEAD"], name="catalog-asset",
       sync_to_thread=True, opt={"asset": True})
def serve_asset(asset: FromPath[str], request: Request) -> Response[bytes]:
    file = ASSET_FILES.get(asset)
    if file is None:
        raise NotFoundException()
    media_type = {
        "script": "text/javascript",
        "favicon": "image/svg+xml",
        "shelf-banner": "image/png",
        "shelf-banner-webp": "image/webp",
    }.get(asset, "text/css")
    encoding = "identity" if media_type.startswith("image/") and media_type != "image/svg+xml" else asset_encoding(
        request.headers.get("accept-encoding", "")
    )
    if encoding is None:
        return Response(b"", status_code=406, headers={"Vary": "Accept-Encoding"})
    try:
        body, digest, etag = asset_representation(file, file.stat().st_mtime_ns, encoding)
    except FileNotFoundError as exc:
        raise NotFoundException() from exc
    headers = {
        "Cache-Control": asset_cache_control(request.query_params.get("v") == digest),
        "ETag": etag,
        "Vary": "Accept-Encoding",
    }
    if encoding != "identity":
        headers["Content-Encoding"] = encoding
    validators = request.headers.get("if-none-match", "").split(",")
    if any(value.strip().removeprefix("W/") in ("*", etag) for value in validators):
        return Response(b"", status_code=304, headers=headers)
    if request.method == "HEAD":
        headers["Content-Length"] = str(len(body))
        body = b""
    return Response(body, media_type=media_type, headers=headers)


catalog_router = Router(
    path=os.environ.get("CATALOG_PATH", "/discord/libraries").rstrip("/") or "/",
    route_handlers=[*CONTROLLERS, serve_asset],
)


def configure_templates(engine: JinjaTemplateEngine) -> None:
    def static_url(path: str) -> str:
        file = PROJECT / "static" / path.lstrip("/")
        url = application.route_reverse("catalog-asset", asset=ASSET_ROUTES[path])
        try:
            _, digest = asset_source(file, file.stat().st_mtime_ns)
        except FileNotFoundError:
            return url
        return f"{url}?v={digest}"

    engine.engine.globals["static_url"] = static_url
    engine.engine.filters["card_avatar"] = card_avatar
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


async def warm_catalog() -> None:
    try:
        await assessed_catalog()
    except Exception:
        log.exception("Could not warm the catalog cache")


@asynccontextmanager
async def lifespan(_: Litestar) -> AsyncGenerator[None]:
    """Open the database and start the scheduler; stop both on shutdown. Listed first, so it is
    exited last and later lifespans (visitor counts) can still write on the way out."""
    await database.open()
    task = asyncio.create_task(warm_catalog())
    tasks.add(task)
    task.add_done_callback(tasks.discard)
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
    compression_config=CompressionConfig(
        backend="brotli", brotli_quality=5, gzip_compress_level=3, exclude_opt_key="asset",
    ),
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
