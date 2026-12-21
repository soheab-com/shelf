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


async def test_preferences_require_consent_and_follow_the_verified_account(monkeypatch):
    from shelf.web.app import application
    from shelf.web import edge
    from shelf.web.oauth import Identity

    monkeypatch.setattr(edge, "_window", edge._Window())

    resolve = AsyncMock(return_value=None)
    monkeypatch.setattr(account.oauth, "current_identity", resolve)
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    url = "/settings/account/preferences"
    headers = {"Origin": "http://testserver.local", "X-Shelf-Preferences": "1"}
    github = Identity("github", "981234", "test", "", "")
    discord = Identity("discord", "981234", "test", "", "")

    async with AsyncTestClient(application) as client:
        async def change(action, version, values):
            return (await client.post(url, headers=headers, json={
                "action": action, "version": version, "values": values,
            })).status_code

        async def version():
            page = await client.get("/settings/account")
            assert page.status_code == 200
            assert "no-store" in page.headers["cache-control"]
            return page.text.split('data-sync-version="', 1)[1].split('"', 1)[0]

        async def exported():
            return (await client.get("/settings/account/export")).json()["preferences"]

        assert await change("enable", "", {}) == 401
        resolve.return_value = github
        off = await version()
        assert await exported() is None
        assert await change("update", off, {}) == 409
        assert await change("enable", off, {"catalog-health-views": "off"}) == 400
        assert await exported() is None
        values = {"catalog-start-tab": "libraries", "catalog-card-compact": "on"}
        assert await change("enable", off, values) == 200
        active = await version()
        assert active != off
        assert await change("enable", off, {}) == 409
        assert await exported() == values

        resolve.return_value = discord
        assert await exported() is None
        assert await change("update", active, {"catalog-start-tab": "addons"}) == 409
        resolve.return_value = github
        for invalid in (
            {"catalog-start-tab": "//external.example"},
            {"catalog-reviews": "off"},
            {"catalog-health-reviews": "off"},
            {"catalog-activity-tab": "owner/repository"},
            {"catalog-shadow": "hidden"},
            {"catalog-navbar-order-catalog-links": '["library-news", "library-news"]'},
        ):
            assert await change("update", active, invalid) == 400
        assert await change("update", active, {"catalog-start-tab": None}) == 200
        assert await change("update", active, {"catalog-navbar-position": "left"}) == 200
        assert await exported() == {"catalog-card-compact": "on", "catalog-navbar-position": "left"}
        display = {"catalog-health-history": "off", "catalog-health-sorting": "off",
                   "catalog-shadow": "soft", "catalog-activity-tab": "commits"}
        assert await change("update", active, display) == 200
        assert display.items() <= (await exported()).items()
        assert await change("disable", active, {}) == 200
        assert await exported() is None
        assert await change("update", active, values) == 409
        assert await change("enable", await version(), {}) == 200
        assert await change("update", active, values) == 409
        assert await exported() == {}
        assert await change("disable", await version(), {}) == 200


async def test_repository_lists_are_private_bounded_and_independently_optional(monkeypatch):
    from conftest import make_catalog, make_library
    from shelf.web import preferences
    from shelf.web.oauth import Identity

    catalog = make_catalog([make_library(i, f"owner/repo{i}") for i in range(1, 13)])
    catalog.excluded = [12]
    await database.save_catalog(catalog)
    resolve = AsyncMock(return_value=None)
    monkeypatch.setattr(account.oauth, "current_identity", resolve)
    github = Identity("github", "812345", "test", "", "")
    off = preferences.disabled_version(github.author_id)
    app = Litestar([account.AccountController])
    async with AsyncTestClient(app) as client:
        async def change(kind, action, version, names=()):
            response = await client.post(
                "/settings/account/repositories",
                headers={"X-Shelf-Preferences": "1", "Origin": "http://testserver.local"},
                json={"kind": kind, "action": action, "version": version, "repositories": list(names)},
            )
            return response.status_code

        async def lists():
            data = (await client.get("/settings/account/export")).json()
            assert data["preferences"] is None
            return data["synced_repositories"]

        async def version(kind):
            async with database.suggestions_connection() as conn:
                row = await conn.fetchone(
                    "SELECT version FROM account_repositories WHERE account = ? AND kind = ?",
                    (github.author_id, kind),
                )
            return row["version"]

        assert await change("recent", "enable", off) == 401
        resolve.return_value = github
        assert await lists() == {}
        assert await change("recent", "update", off, ["owner/repo1"]) == 409
        assert await change("comparison", "enable", off, ["OWNER/repo1", "owner/repo12"]) == 200
        comparison = await version("comparison")
        assert await lists() == {"comparison": ["owner/repo1"]}
        assert await change("comparison", "update", comparison, ["owner/repo12"]) == 400
        assert await change("comparison", "update", comparison, [f"owner/repo{i}" for i in range(1, 6)]) == 400
        assert await change("recent", "enable", off) == 200
        recent = await version("recent")
        for i in [*range(1, 12), 5]:
            assert await change("recent", "update", recent, [f"owner/repo{i}"]) == 200
        assert (await lists())["recent"] == [f"owner/repo{i}" for i in (5, 11, 10, 9, 8, 7, 6, 4, 3, 2)]
        resolve.return_value = Identity("discord", github.subject, "test", "", "")
        assert await lists() == {}
        assert await change("recent", "clear", recent) == 409
        resolve.return_value = github
        assert await change("recent", "clear", recent) == 200
        assert await change("recent", "update", recent, ["owner/repo2"]) == 409
        assert await lists() == {"recent": [], "comparison": ["owner/repo1"]}
        assert await change("recent", "disable", await version("recent")) == 200
        assert await change("comparison", "disable", comparison) == 200
        assert await lists() == {}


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


def test_account_accepts_display_choices() -> None:
    """The browser's table of settings and the server's list of valid values are written by hand, in two languages."""
    import re
    from pathlib import Path

    from shelf.web import preferences, visits

    source = (Path(__file__).parents[1] / "frontend/ts/appearance/root-choices.ts").read_text(encoding="utf-8")
    choices: dict[str, list[str]] = {}
    for key, values in re.findall(r"\['([\w-]+)', \[(.*?)\]\]", source, re.S):
        choices[key] = re.findall(r"'([\w-]+)'", values)[2:]  # After the attribute and the default, which is saved as no value.
    for names in re.findall(r"switches\('[\w-]*',(.*?)'(?:on|off)'\)", source, re.S):
        for name in " ".join(re.findall(r"'([\w -]+)'", names)).split():
            choices[f"catalog-{name}"] = ["on", "off"]
    del choices["catalog-reviews"]  # Stays in the browser.
    assert len(choices) > 40
    for key, values in choices.items():
        for value in values:
            assert preferences.valid(key, value), (key, value)
    assert set(visits.THEMES) - {"default"} <= set(choices["catalog-style"])
