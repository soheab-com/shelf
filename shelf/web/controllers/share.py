"""Share images, copy events and the share settings panels."""

from __future__ import annotations

import asyncio
from typing import Any
from urllib.parse import urlencode

from litestar import Controller, Request, Response, get
from litestar.exceptions import NotFoundException
from litestar.params import FromQuery

from shelf.web.share import meta
from shelf.web.share.artwork import DESIGNS, artwork
from shelf.web.share.components import FORMATS, count, make_embed, render
from shelf.web.share.rows import all_rows, one


def settings_link(app: Any, tab: str, library: int | None, design: str | None) -> str:
    base = app.route_reverse("settings-embeds" if tab == "embeds" else "settings-images")
    query = {key: value for key, value in (("share_library", library), ("format", design)) if value}
    return base + ("?" + urlencode(query) if query else "")


def image_path(library: int, design: str) -> str:
    return meta.PNG + "?" + urlencode({"library": library, "format": design})


async def panel(request: Request, tab: str) -> dict[str, Any]:
    """Context for the share settings panel (Discord embeds or share images)."""
    images = tab == "images"
    formats = DESIGNS if images else FORMATS
    design = request.query_params.get("format", "logo" if images else "full")
    if design not in formats:
        raise NotFoundException()
    rows = await all_rows()
    key = request.query_params.get("share_library", "")
    row = next((entry for entry in rows if str(entry["id"]) == key), None) if key else (rows[0] if rows else None)
    if row is None:
        raise NotFoundException()
    origin = meta.origin()
    share_url = origin + (settings_link(request.app, tab, row["id"], design) if images else meta.library_path(row, design))
    image_url = origin + image_path(row["id"], design) if images else ""
    payload = None if images else make_embed(row, design)
    fields = meta.fields(row["name"] + " · Shelf", row["description"] or row["repo"], share_url, image_url)
    return {
        "images": images, "rows": rows, "row": row, "format": design, "formats": formats,
        "settings_url": settings_link(request.app, tab, None, None),
        "share_url": share_url, "image_url": image_url,
        "image_preview_url": image_url + "&preview=1" if images else "",
        "metadata": fields,
        "preview": render(payload["component"]) if payload else "",
        "component_count": count(payload["component"]) if payload else None,
        "share_head": meta.tags(fields, payload),
    }


class ShareController(Controller):
    @get(meta.PNG, name="share-image", cache=False)
    async def image(
        self, request: Request, library: FromQuery[int], format: FromQuery[str] = "logo",
    ) -> Response[bytes]:
        if format not in DESIGNS:
            raise NotFoundException()
        row = await one(library)
        if row is None:
            raise NotFoundException()
        png = await asyncio.to_thread(artwork, row, format)
        return Response(png, media_type="image/png", headers={"Cache-Control": "public, max-age=300"})
