"""Private repository favorites backed by the main site's Discord session."""

from datetime import UTC, datetime
from typing import Annotated, Literal

import msgspec
from litestar import Controller, Request, get, post
from litestar.enums import RequestEncodingType
from litestar.exceptions import NotFoundException
from litestar.params import Body, FromPath
from litestar.response import Redirect, Response, Template

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web.feedback import discord_identity, page_identity, require_favorites, sign_in_url
from shelf.web.visitors import signed_in
from shelf.web.controllers.common import (
    HEADERS,
    assessed_catalog,
    base_context,
    is_owner,
    library_url,
    recent_releases,
)


async def saved_repositories(discord_id: str) -> list[int]:
    async with database.suggestions_connection() as conn:
        rows = await conn.fetchall(
            "SELECT repository_id FROM favorites WHERE discord_id = ? ORDER BY id DESC",
            (discord_id,),
        )
    return [row["repository_id"] for row in rows]


async def favorite_ids(request: Request) -> set[int]:
    from shelf.web.feedback import switches

    if not (await switches(request))["favorites_enabled"]:
        return set()
    identity = await signed_in(request)
    return set(await saved_repositories(identity[0])) if identity else set()


class FavoriteForm(msgspec.Struct):
    action: Literal["save", "remove"]
    return_to: Literal["home", "repository", "favorites"]
    response: Literal["page", "json"] = "page"


class FavoritesController(Controller):
    path = "/favorites"
    guards = [require_favorites]

    @get("/", name="catalog-favorites")
    async def page(self, request: Request) -> Template:
        identity, sign_in_unavailable = await page_identity(request)
        saved = await saved_repositories(identity[0]) if identity else []
        catalog = await snapshot()
        rows = []
        if saved:
            catalog, rows = await assessed_catalog()
        excluded = set(catalog.excluded)
        by_id = {row["id"]: row for row in rows if row["id"] not in excluded}
        favorite_rows = [by_id[repo] for repo in saved if repo in by_id]
        return Template(
            "pages/favorites.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request, nav_section="favorites", catalog=catalog,
                    owner=is_owner(request), busy=False,
                ),
                "favorites_signed_in": identity is not None,
                "favorites_sign_in_unavailable": sign_in_unavailable,
                "favorites_rows": favorite_rows,
                "favorite_releases": recent_releases(favorite_rows)["rows"],
                "favorite_ids": set(saved),
                "by_repository": {row["repository"].casefold(): row for row in by_id.values()},
            },
        )

    @post("/{repository:int}", name="catalog-favorite-update", status_code=303, request_max_body_size=1024)
    async def update(
        self, request: Request, repository: FromPath[int],
        data: Annotated[FavoriteForm, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response:
        catalog = await snapshot()
        if not 0 < repository <= 2**63 - 1 or (
            data.action == "save" and (repository not in catalog.libraries or repository in catalog.excluded)
        ):
            raise NotFoundException()
        identity = await discord_identity(request)
        if identity is None:
            destination = (
                request.app.route_reverse("catalog-favorites")
                if data.return_to == "favorites" else library_url(request.app, repository)
            )
            login = sign_in_url(destination)
            if data.response == "json":
                return Response({"sign_in": login}, status_code=401, headers=HEADERS)
            return Redirect(login, status_code=303, headers=HEADERS)

        async with database.suggestions_transaction(immediate=True) as conn:
            if data.action == "save":
                await conn.execute(
                    "INSERT INTO favorites (discord_id, repository_id) VALUES (?, ?) "
                    "ON CONFLICT (discord_id, repository_id) DO NOTHING",
                    (identity[0], repository),
                )
            else:
                await conn.execute(
                    "DELETE FROM favorites WHERE discord_id = ? AND repository_id = ?",
                    (identity[0], repository),
                )
            if (await conn.fetchone("SELECT changes()"))[0]:
                await conn.execute(
                    "INSERT INTO favorite_events (at, discord_id, repository_id, action) VALUES (?, ?, ?, ?)",
                    (datetime.now(UTC).isoformat(timespec="seconds"), identity[0], repository, data.action),
                )
        if data.response == "json":
            return Response({"saved": data.action == "save"}, status_code=200, headers=HEADERS)
        if data.return_to == "repository":
            destination = library_url(request.app, repository)
        else:
            route = "catalog-favorites" if data.return_to == "favorites" else "catalog-home"
            destination = request.app.route_reverse(route)
        return Redirect(destination, status_code=303, headers=HEADERS)
