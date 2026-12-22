"""Shelf account settings and private data export."""

import asyncio
from typing import Annotated, Literal

import msgspec
from litestar import Controller, Request, get, post
from litestar.enums import RequestEncodingType
from litestar.exceptions import NotAuthorizedException, PermissionDeniedException
from litestar.params import Body, JSONBody
from litestar.response import Redirect, Response, Template

from shelf import config
from shelf.web import account_repositories, feedback, maintainers, oauth, preferences
from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web.controllers.common import HEADERS, base_context, is_owner


async def repository_reviews(discord_id: str) -> list[dict]:
    async with feedback.reviews_connection() as db:
        rows = await db.fetchall(
            "SELECT library, body, rating, posted FROM posts WHERE kind = 'review' AND author_id = ? ORDER BY posted DESC",
            (discord_id,),
        )
    return [dict(row) for row in rows]


async def account_activity(discord_id: str) -> dict:
    async with database.suggestions_connection() as conn:
        favorites = await conn.fetchall(
            "SELECT repository_id FROM favorites WHERE discord_id = ? ORDER BY id DESC", (discord_id,)
        )
        suggestions = await conn.fetchall(
            "SELECT s.repository, s.field, s.value, s.note, s.created, s.status "
            "FROM suggestions AS s JOIN suggestion_details AS d ON d.suggestion_id = s.id "
            "WHERE d.discord_id = ? ORDER BY s.id DESC", (discord_id,)
        )
        site_reviews = await conn.fetchall(
            "SELECT r.rating, r.recommendation, r.message, r.created_at "
            "FROM site_reviews AS r JOIN site_review_details AS d ON d.review_id = r.id "
            "WHERE d.discord_id = ? ORDER BY r.id DESC", (discord_id,)
        )
    async with database.catalog_connection() as conn:
        requests = await conn.fetchall(
            "SELECT repository, created, status FROM refresh_requests WHERE discord_id = ? ORDER BY id DESC",
            (discord_id,),
        )
    return {
        "favorites": [row["repository_id"] for row in favorites],
        "suggestions": [dict(row) for row in suggestions],
        "site_reviews": [dict(row) for row in site_reviews],
        "repository_reviews": await repository_reviews(discord_id),
        "refresh_requests": [dict(row) for row in requests],
    }


class ClearFavoritesForm(msgspec.Struct):
    confirm: Literal["yes"]


class AccountController(Controller):
    path = "/settings/account"

    @get("/", name="settings-account")
    async def page(self, request: Request) -> Template:
        owner = is_owner(request)
        allow_demo = owner and config.flag("DEV_MODE")
        demo = allow_demo and request.query_params.get("demo") == "1"
        identity, sign_in_unavailable = (
            (None, False) if demo else await feedback.page_identity(request)
        )
        catalog = await snapshot()
        native = None if demo else await oauth.current_identity(request)
        activity = await account_activity(identity[0]) if identity else {}
        if native and native.provider == "github":
            activity["repository_reviews"] = await repository_reviews(native.author_id)
            maintained = await maintainers.libraries_of(native.subject) if await maintainers.offered(request) else []
        else:
            maintained = []
        return Template(
            "pages/settings/account.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request, nav_section="settings", catalog=catalog,
                    owner=owner, busy=False, settings="account",
                ),
                "account_demo": demo,
                "allow_account_demo": allow_demo,
                "account": identity,
                "shelf_account": native,
                "account_sign_in_unavailable": sign_in_unavailable,
                "activity": activity,
                "review_repositories": {
                    row["library"]: catalog.libraries[row["library"]].repository
                    for row in activity.get("repository_reviews", [])
                    if row["library"] in catalog.libraries
                },
                "maintained_repositories": {
                    key: catalog.libraries[key].repository for key in maintained if key in catalog.libraries
                },
                "favorites_cleared": not demo and request.query_params.get("cleared") == "1",
            },
        )

    @post("/preferences", name="settings-account-preferences", status_code=200, request_max_body_size=16384)
    async def save_preferences(self, request: Request, data: JSONBody[preferences.Change]) -> Response:
        if request.headers.get("x-shelf-preferences") != "1" or (
            oauth.origin() and request.headers.get("origin") != oauth.origin()
        ):
            raise PermissionDeniedException()
        await preferences.change(request, data)
        return Response({"saved": True}, headers=HEADERS)

    @post("/repositories", name="settings-account-repositories", status_code=200, request_max_body_size=4096)
    async def save_repositories(self, request: Request, data: JSONBody[account_repositories.Change]) -> Response:
        if request.headers.get("x-shelf-preferences") != "1" or (
            oauth.origin() and request.headers.get("origin") != oauth.origin()
        ):
            raise PermissionDeniedException()
        await account_repositories.change(request, data)
        return Response({"saved": True}, headers=HEADERS)

    @get("/export", name="settings-account-export")
    async def export(self, request: Request) -> Response:
        identity = await feedback.discord_identity(request)
        if identity:
            data = {"discord_id": identity[0], **await account_activity(identity[0])}
        elif (native := await oauth.current_identity(request)) and native.provider == "github":
            data = {"github_id": native.subject, "repository_reviews": await repository_reviews(native.author_id)}
        else:
            raise NotAuthorizedException()
        state = await preferences.context(request, include_recent=True)
        data["synced_repositories"] = {
            kind: entry["items"] for kind, entry in state["activity"].items()
        } if state else {}
        data["preferences"] = state["values"] if state else None
        return Response(
            data,
            headers={**HEADERS, "Content-Disposition": 'attachment; filename="shelf-account.json"'},
        )

    @post("/clear-favorites", name="settings-account-clear-favorites", status_code=303, request_max_body_size=1024)
    async def clear_favorites(
        self, request: Request,
        data: Annotated[ClearFavoritesForm, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Redirect:
        identity = await feedback.discord_identity(request)
        if identity is None:
            raise NotAuthorizedException()
        async with database.suggestions_transaction(immediate=True) as conn:
            await conn.execute("DELETE FROM favorites WHERE discord_id = ?", (identity[0],))
        return Redirect(request.app.route_reverse("settings-account") + "?cleared=1", status_code=303, headers=HEADERS)
