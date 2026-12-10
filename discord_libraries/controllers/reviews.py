"""Private catalog feedback and discovery for community repository reviews."""

from __future__ import annotations

import logging
import hashlib
import json
import uuid
from typing import Annotated, Literal

import msgspec
from litestar import Controller, Request, get, post
from litestar.enums import RequestEncodingType
from litestar.exceptions import HTTPException, PermissionDeniedException, ValidationException
from litestar.params import Body
from litestar.datastructures import Cookie
from litestar.response import Redirect, Response, Template

from ..catalog import load
from ..database import database
from ..feedback import main_site_identity
from .common import HEADERS, base_context, is_owner, require_owner

NO_STORE = HEADERS
log = logging.getLogger("uvicorn.error").getChild("site_reviews")

# soheab.com proxies the catalog and sends the visitor key its request logs
# use: a hash of the visit_browser id, or of IP, user agent, language and
# timezone when the browser has no id yet.
VISITOR_HEADER = "x-catalog-visitor"
# The same visitor details soheab.com puts in its Discord logs (JSON).
CONTEXT_HEADER = "x-catalog-review-context"
CONTEXT_FIELDS = (
    "owner", "ip", "country", "browser", "platform", "device", "browser_language",
    "referrer_host", "host", "user_agent",
)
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


async def record_event(event: str, kind: str, library: str = "") -> None:
    async with database.suggestions_transaction() as conn:
        await conn.execute(
            "INSERT INTO site_review_events (event, kind, library) VALUES (?, ?, ?)", (event, kind, library)
        )


EVENT_LABELS = {
    "shown": "Popup shown",
    "opened": "Opened the form",
    "submitted": "Sent a review",
    "refused": "Tried to review again (refused)",
    "dismissed": "Closed the popup (×)",
    "closed": "Closed the form without sending",
    "opted_out": "Chose “Don’t show me this”",
    "repository_clicked": "Opened repository reviews",
    "embeds_clicked": "Clicked embed options",
}


async def signed_in(request: Request) -> tuple[str, str, str, str] | None:
    """The Discord account signed in on soheab.com, if any."""
    try:
        return await main_site_identity(request.cookies.get("session_id", ""))
    except HTTPException:
        return None


def review_keys(visitor: str | None, identity: tuple[str, str, str, str] | None) -> list[str]:
    return [key for key in (visitor, f"discord:{identity[0]}" if identity else None) if key]


def review_context(request: Request) -> dict[str, object]:
    try:
        raw = json.loads(request.headers.get(CONTEXT_HEADER, "") or "{}")
    except ValueError:
        return {}
    if not isinstance(raw, dict):
        return {}
    return {
        key: value[:2048] if isinstance(value, str) else value
        for key, value in raw.items()
        if key in CONTEXT_FIELDS and isinstance(value, (str, bool)) and value != ""
    }


async def has_reviewed(keys: list[str]) -> bool:
    if not keys:
        return False
    marks = ", ".join("?" * len(keys))
    async with database.suggestions_transaction() as conn:
        row = await (await conn.execute(
            f"SELECT 1 FROM site_review_visitors WHERE visitor IN ({marks})", tuple(keys)
        )).fetchone()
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
        identity = await signed_in(request)
        reviewed = await has_reviewed(review_keys(visitor_id(request), identity))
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
                "reviewer": identity,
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
        identity = await signed_in(request)
        keys = review_keys(visitor, identity)
        path = request.app.route_reverse("catalog-site-review")
        async with database.suggestions_transaction(immediate=True) as conn:
            marks = ", ".join("?" * len(keys))
            taken = keys and await (await conn.execute(
                f"SELECT 1 FROM site_review_visitors WHERE visitor IN ({marks})", tuple(keys)
            )).fetchone()
            if taken:
                await conn.execute(
                    "INSERT INTO site_review_events (event, kind, library) VALUES ('refused', 'site', ?)", (data.source,)
                )
                reviewer = {"X-Catalog-Reviewer": f"{identity[0]} {identity[1]}"} if identity else {}
                return Redirect(path, status_code=303, headers={**NO_STORE, **reviewer}, cookies=visitor_cookies(request, True))
            review = await (await conn.execute(
                "INSERT INTO site_reviews (rating, recommendation, message) VALUES (?, ?, ?) RETURNING id",
                (data.rating, scores.get(data.recommendation), data.message.strip()),
            )).fetchone()
            discord_id, username, name, avatar = identity or ("", "", "", "")
            await conn.execute(
                "INSERT INTO site_review_details (review_id, source, visitor, discord_id, discord_username, "
                "discord_name, discord_avatar, context) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (review[0], data.source, visitor or "", discord_id, username, name, avatar,
                 json.dumps(review_context(request))),
            )
            for key in keys:
                await conn.execute(
                    "INSERT OR IGNORE INTO site_review_visitors (visitor, review_id) VALUES (?, ?)", (key, review[0])
                )
        await record_event("submitted", "site", data.source)
        log.info(
            "review_event=submitted kind=site source=%s has_message=%s has_recommendation=%s",
            data.source,
            bool(data.message.strip()),
            bool(data.recommendation),
        )
        reviewer = {"X-Catalog-Reviewer": f"{identity[0]} {identity[1]}"} if identity else {}
        return Redirect(
            f"{path}?sent=1", status_code=303, headers={**NO_STORE, **reviewer}, cookies=visitor_cookies(request, True)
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
        await record_event(data.event, data.kind, data.library)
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
                "SELECT r.id, r.rating, r.recommendation, r.message, r.created_at, d.source, d.visitor, "
                "d.discord_id, d.discord_username, d.discord_name, d.discord_avatar, d.context "
                "FROM site_reviews r LEFT JOIN site_review_details d ON d.review_id = r.id "
                "ORDER BY r.id DESC LIMIT 26 OFFSET ?",
                (offset,),
            )
            totals = await conn.fetchall(
                "SELECT event, kind, count(*) AS total, "
                "sum(created_at >= strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-7 days')) AS week "
                "FROM site_review_events GROUP BY event, kind"
            )
            recent = await conn.fetchall(
                "SELECT event, kind, library, created_at FROM site_review_events ORDER BY id DESC LIMIT 50"
            )
            review_count = (await conn.fetchone("SELECT count(*) FROM site_reviews"))[0]
        stats = {kind: [
            {"event": event, "label": label, "total": 0, "week": 0} for event, label in EVENT_LABELS.items()
            if (kind == "site" and event != "repository_clicked") or event in {"shown", "dismissed", "opted_out", "repository_clicked"}
        ] for kind in ("site", "repository")}
        for row in totals:
            for item in stats.get(row["kind"], []):
                if item["event"] == row["event"]:
                    item.update(total=row["total"], week=row["week"] or 0)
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
                "reviews": [
                    {**dict(row), "context": json.loads(row["context"] or "{}")} for row in rows[:25]
                ],
                "stats": stats,
                "recent": recent,
                "review_count": review_count,
                "event_labels": EVENT_LABELS,
                "offset": offset,
                "more": len(rows) > 25,
            },
        )
