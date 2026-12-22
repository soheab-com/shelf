"""The page behind an address that leads nowhere. Scripts, forms and bots get a short JSON answer instead."""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import unquote

from litestar import Request, Response
from litestar.enums import MediaType
from litestar.types import Receive, Scope, Send

from shelf.web.scope import is_owner

LIBRARY = re.compile(r"/library/[^/]+/([\w.-]{1,100})")


class NotFoundPage(Response[dict[str, Any]]):
    """An exception handler can't await, and the page needs the catalog, so it's rendered while answering."""

    def to_asgi_response(self, *, request: Request, **_: Any) -> Any:  # type: ignore[override]
        async def answer(scope: Scope, receive: Receive, send: Send) -> None:
            from shelf.web.controllers.common import base_context

            library = LIBRARY.search(unquote(request.url.path))
            context = await base_context(request, nav_section="", owner=is_owner(request.scope), busy=False)
            page = request.app.template_engine.get_template("pages/not-found.html.jinja2")
            html = Response(
                page.render(**context, request=request, library=library[1] if library else ""),
                status_code=404, media_type=MediaType.HTML, headers={"Cache-Control": "no-store"},
            )
            await html.to_asgi_response(app=None, request=request)(scope, receive, send)

        return answer


def not_found(request: Request, exc: Exception) -> Response[dict[str, Any]]:
    body = {"status_code": 404, "detail": getattr(exc, "detail", "") or "Not Found"}
    opened_by_someone = request.method == "GET" and request.headers.get("sec-fetch-mode") == "navigate"
    return (NotFoundPage if opened_by_someone else Response)(body, status_code=404)
