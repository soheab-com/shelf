"""Visitors asking for a repo to be refreshed (the "Request refresh" button on library pages)."""

from __future__ import annotations

from urllib.parse import urlencode

from litestar import Controller, Request, post
from litestar.response import Redirect

from shelf.refresh import user_requests as refresh_requests
from shelf.catalog.store import snapshot
from shelf.web.visitors import review_context, signed_in
from shelf.web.controllers.common import HEADERS, library_url
from shelf.web import events


class RefreshRequestController(Controller):
    path = "/request-refresh"

    @post("/{library:int}", name="request-refresh", status_code=303)
    async def request_refresh(self, request: Request, library: int) -> Redirect:
        catalog = await snapshot()
        try:
            status = await refresh_requests.submit(
                catalog, library, await signed_in(request), review_context(request)
            )
        except refresh_requests.RequestError as error:
            status = "error"
            message = error.code
        else:
            message = ""
        target = (
            library_url(request.app, library) if library in catalog.libraries
            else request.app.route_reverse("catalog-home")
        )
        query = "?" + urlencode({"refresh": status, **({"refresh_error": message} if message else {})})
        if library in catalog.libraries:
            events.log(
                "Refresh requested", request=request, emoji="🔄",
                colour=events.RED if status == "error" else events.BLURPLE,
                repository=f"`{catalog.libraries[library].repository}`", outcome=status, reason=message or None,
                links=[("Library", library_url(request.app, library)),
                       ("GitHub", f"https://github.com/{catalog.libraries[library].repository}")],
            )
        return Redirect(target + query, status_code=303, headers=HEADERS)
