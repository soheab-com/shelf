from unittest.mock import AsyncMock

from litestar import Litestar
from litestar.testing import AsyncTestClient

from shelf.web.controllers import account
from shelf.db.database import database


async def test_account_export_and_clear_use_the_verified_session(monkeypatch):
    resolve = AsyncMock(return_value=None)
    monkeypatch.setattr(account.feedback, "main_site_identity", resolve)
    app = Litestar([account.AccountController])
    async with AsyncTestClient(app) as client:
        assert (await client.get("/settings/account/export")).status_code == 401
        assert (await client.post(
            "/settings/account/clear-favorites", data={"confirm": "yes"}
        )).status_code == 401

        async with database.suggestions_transaction(immediate=True) as conn:
            await conn.executemany(
                "INSERT INTO favorites (discord_id, repository_id) VALUES (?, ?)",
                [("account-test-first", 801), ("account-test-second", 802)],
            )
        resolve.return_value = ("account-test-first", "member", "", "")
        export = await client.get("/settings/account/export?discord_id=account-test-second")
        assert export.status_code == 200
        assert export.json()["favorites"] == [801]
        assert "no-store" in export.headers["cache-control"]
        assert (await client.post("/settings/account/clear-favorites", data={})).status_code == 400
        assert (await client.get("/settings/account/export")).json()["favorites"] == [801]

        cleared = await client.post(
            "/settings/account/clear-favorites", data={"confirm": "yes"}, follow_redirects=False
        )
        assert cleared.status_code == 303
        assert (await client.get("/settings/account/export")).json()["favorites"] == []
        resolve.return_value = ("account-test-second", "member", "", "")
        assert (await client.get("/settings/account/export")).json()["favorites"] == [802]


async def test_account_demo_requires_preview_owner(monkeypatch):
    from litestar.testing import RequestFactory

    monkeypatch.setattr(account, "snapshot", AsyncMock(return_value=None))
    monkeypatch.setattr(account, "base_context", AsyncMock(return_value={}))
    monkeypatch.setattr(account.feedback, "page_identity", AsyncMock(return_value=(None, False)))
    monkeypatch.setattr(account.oauth, "current_identity", AsyncMock(return_value=None))
    request = RequestFactory().get("/settings/account", query_params={"demo": "1"})
    for preview, owner in ((False, False), (False, True), (True, False), (True, True)):
        monkeypatch.setenv("SHELF_DEV_MODE", "1" if preview else "0")
        monkeypatch.setattr(account, "is_owner", lambda request: owner)
        response = await account.AccountController.page.fn(None, request)
        assert response.context["account_demo"] is (preview and owner)
        assert response.context["allow_account_demo"] is (preview and owner)
