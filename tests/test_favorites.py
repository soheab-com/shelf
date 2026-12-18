from unittest.mock import AsyncMock

from litestar import Litestar, get
from litestar.testing import AsyncTestClient

from shelf.web.controllers import favorites

from conftest import make_catalog, make_library


async def test_favorite_writes_are_account_scoped_and_idempotent(monkeypatch):
    repo = make_library(101, "owner/original")
    catalog = make_catalog([repo, make_library(102)])
    monkeypatch.setattr(favorites, "snapshot", AsyncMock(return_value=catalog))

    async def identity(request):
        session = request.cookies.get("session_id")
        return (session, "member", "", "") if session else None

    monkeypatch.setattr(favorites, "discord_identity", identity)

    @get("/", name="catalog-home")
    async def home() -> str:
        return "Shelf"

    app = Litestar([home, favorites.FavoritesController])
    async with AsyncTestClient(app) as client:
        async def submit(session, repository, action, response="page"):
            client.cookies.set("session_id", session)
            return await client.post(
                f"/favorites/{repository}",
                data={"action": action, "return_to": "favorites", "response": response},
                follow_redirects=False,
            )

        assert (await submit("first", 101, "save")).status_code == 303
        assert (await submit("first", 102, "save")).status_code == 303
        assert (await submit("first", 101, "save")).status_code == 303
        repo.repository = "owner/renamed"
        assert await favorites.saved_repositories("first") == [102, 101]
        assert await favorites.saved_repositories("second") == []
        assert (await submit("second", 101, "remove")).status_code == 303
        assert await favorites.saved_repositories("first") == [102, 101]
        assert (await submit("first", 101, "remove")).status_code == 303
        assert await favorites.saved_repositories("first") == [102]
        assert (await submit("first", 101, "save", "json")).json() == {"saved": True}
        assert (await submit("first", 101, "remove", "json")).json() == {"saved": False}
        guest = await submit("", 101, "save", "json")
        assert guest.status_code == 401
        assert "/discord/oauth2/login?" in guest.json()["sign_in"]
