"""Private catalog feedback and discovery for community repository reviews."""

from __future__ import annotations

import logging
import hashlib
import uuid
from typing import Annotated, Literal

import msgspec
from litestar import Controller, Request, get, post
from litestar.enums import RequestEncodingType
from litestar.exceptions import PermissionDeniedException, ValidationException
from litestar.params import Body
from litestar.datastructures import Cookie
from litestar.response import Redirect, Response, Template

from ..catalog import load
from ..database import database
from .common import HEADERS, base_context, is_owner, require_owner

NO_STORE = HEADERS
log = logging.getLogger("uvicorn.error").getChild("site_reviews")

# soheab.com proxies the catalog and sends the visitor key its request logs
# use: a hash of the visit_browser id, or of IP, user agent, language and
# timezone when the browser has no id yet.
VISITOR_HEADER = "x-catalog-visitor"
# Readable by the popup script so it stops inviting visitors who already reviewed.
REVIEWED_COOKIE = "catalog-site-reviewed"
YEAR = 365 * 86400


def visitor_id(request: Request) -> str | None:
    value = request.headers.get(VISITOR_HEADER, "")
    if len(value) == 64 and all(c in "0123456789abcdef" for c in value):
        return value
    # Direct access (development): fall back to the analytics cookie.
    try:
        browser = str(uuid.UUID(request.cookies.get("visit_browser", "")))
    except ValueError:
        return None
    return hashlib.sha256(f"id:{browser}".encode()).hexdigest()


def visitor_cookies(request: Request, reviewed: bool) -> list[Cookie]:
    if not reviewed:
        return []
    path = request.app.route_reverse("catalog-site-review").rsplit("/", 1)[0] or "/"
    return [Cookie(REVIEWED_COOKIE, value="1", path=path, max_age=YEAR, secure=True, samesite="lax")]


async def has_reviewed(visitor: str | None) -> bool:
    if not visitor:
        return False
    async with database.suggestions_transaction() as conn:
        row = await (await conn.execute("SELECT 1 FROM site_review_visitors WHERE visitor = ?", (visitor,))).fetchone()
    return row is not None


class ReviewEvent(msgspec.Struct):
    event: Literal[
        "shown",
        "opened",
        "dismissed",
        "opted_out",
        "closed",
        "repository_clicked",
        "embeds_clicked",
    ]
    kind: Literal["site", "repository"]
    library: str = ""


def require_same_origin(request: Request) -> None:
    if request.headers.get("sec-fetch-site") in {"cross-site", "same-site"}:
        raise PermissionDeniedException()


class SiteRating(msgspec.Struct):
    rating: Annotated[int, msgspec.Meta(ge=1, le=5)]
    message: Annotated[str, msgspec.Meta(max_length=2000)] = ""
    recommendation: str = ""
    source: Literal["page", "popup"] = "page"


class ReviewsController(Controller):
    @get("/review", name="catalog-site-review")
    async def page(self, request: Request) -> Template:
        context = await base_context(
            request,
            nav_section="review",
            catalog=await load(),
            owner=is_owner(request),
            busy=False,
        )
        visitor = visitor_id(request)
        reviewed = await has_reviewed(visitor)
        return Template(
            "pages/site-review.html.jinja2",
            headers=NO_STORE,
            cookies=visitor_cookies(request, reviewed),
            context={
                **context,
                "review_design": "split"
                if context["preview_tools"]
                and request.query_params.get("design") == "split"
                else "card",
                "review_sent": request.query_params.get("sent") == "1",
                "already_reviewed": reviewed and request.query_params.get("sent") != "1",
            },
        )

    @post("/review", status_code=303, request_max_body_size=32768)
    async def submit(
        self,
        request: Request,
        data: Annotated[SiteRating, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Redirect:
        require_same_origin(request)
        scores = {str(score): score for score in range(11)}
        if data.recommendation and data.recommendation not in scores:
            raise ValidationException("Choose a recommendation score from 0 to 10.")
        if "\x00" in data.message:
            raise ValidationException("The message contains an invalid character.")
        visitor = visitor_id(request)
        path = request.app.route_reverse("catalog-site-review")
        async with database.suggestions_transaction(immediate=True) as conn:
            taken = visitor and await (await conn.execute(
                "SELECT 1 FROM site_review_visitors WHERE visitor = ?", (visitor,)
            )).fetchone()
            if taken:
                return Redirect(path, status_code=303, headers=NO_STORE, cookies=visitor_cookies(request, True))
            review = await (await conn.execute(
                "INSERT INTO site_reviews (rating, recommendation, message) VALUES (?, ?, ?) RETURNING id",
                (data.rating, scores.get(data.recommendation), data.message.strip()),
            )).fetchone()
            if visitor:
                await conn.execute(
                    "INSERT INTO site_review_visitors (visitor, review_id) VALUES (?, ?)",
                    (visitor, review[0]),
                )
        log.info(
            "review_event=submitted kind=site source=%s has_message=%s has_recommendation=%s",
            data.source,
            bool(data.message.strip()),
            bool(data.recommendation),
        )
        return Redirect(
            f"{path}?sent=1", status_code=303, headers=NO_STORE, cookies=visitor_cookies(request, True)
        )

    @post("/review/events", status_code=204, request_max_body_size=1024)
    async def event(
        self,
        request: Request,
        data: Annotated[ReviewEvent, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response[None]:
        require_same_origin(request)
        if data.library and (
            data.kind != "repository"
            or not data.library.isascii()
            or not data.library.isdecimal()
            or len(data.library) > 19
        ):
            raise ValidationException("Invalid repository.")
        log.info(
            "review_event=%s kind=%s repository=%s",
            data.event,
            data.kind,
            data.library or "-",
        )
        return Response(None, status_code=204, headers=NO_STORE)

    @get("/repository-reviews", name="catalog-repository-reviews")
    async def repository_reviews(self, request: Request) -> Template:
        return Template(
            "pages/repository-reviews.html.jinja2",
            headers=NO_STORE,
            context=await base_context(
                request,
                nav_section="repository-reviews",
                catalog=await load(),
                owner=is_owner(request),
                busy=False,
            ),
        )

    @get("/admin/site-reviews", name="admin-site-reviews", guards=[require_owner])
    async def inbox(self, request: Request, offset: int = 0) -> Template:
        if not 0 <= offset <= 1_000_000:
            raise ValidationException("Invalid offset.")
        async with database.suggestions_connection() as conn:
            rows = await conn.fetchall(
                "SELECT rating, recommendation, message, created_at FROM site_reviews "
                "ORDER BY id DESC LIMIT 26 OFFSET ?",
                (offset,),
            )
        return Template(
            "pages/admin/site-reviews.html.jinja2",
            headers=NO_STORE,
            context={
                **await base_context(
                    request,
                    nav_section="admin",
                    catalog=await load(),
                    owner=True,
                    busy=False,
                    admin="site-reviews",
                ),
                "reviews": rows[:25],
                "offset": offset,
                "more": len(rows) > 25,
            },
        )
