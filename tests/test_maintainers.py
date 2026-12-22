"""GitHub-verified maintainers managing their own listing."""

from urllib.parse import parse_qs, urlsplit

import pytest
from litestar.testing import AsyncTestClient

from conftest import FakeResponse, FakeSession, make_catalog, make_library
from shelf.catalog import store
from shelf.db.database import database
from shelf.web import feedback, maintainers, oauth
from shelf.web.app import application

ORIGIN = "https://testserver.local"
POST = {"headers": {"Origin": ORIGIN}, "follow_redirects": False}
OWNER = {"headers": {"Origin": ORIGIN, "X-Shelf-Owner": "1"}, "follow_redirects": False}
FIELDS = {"name": "New name", "description": "", "documentation": "", "changelog": "", "maintainers": "", "features": ""}


@pytest.fixture
async def client(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_ORIGIN", ORIGIN)
    monkeypatch.setenv("SHELF_FEEDBACK_PREVIEW", "1")
    monkeypatch.setenv("SHELF_GITHUB_OAUTH_CLIENT_ID", "client-id")
    monkeypatch.setenv("SHELF_GITHUB_OAUTH_CLIENT_SECRET", "client-secret")
    await store.save(make_catalog([make_library(1), make_library(2)]))
    async with database.suggestions_transaction(immediate=True) as conn:
        for table in ("maintainer_access", "maintainer_hidden", "maintainer_actions", "oauth_sessions", "oauth_claims"):
            await conn.execute(f"DELETE FROM {table}")
    async with feedback.reviews_transaction(immediate=True, reviews=True) as conn:
        await conn.execute("DELETE FROM posts")
        await conn.execute("DELETE FROM review_hidden")
        await conn.execute("INSERT INTO posts VALUES (1, 'review', '42', 'someone', 'Someone', '', 'Not for me', 1.0, '2026-01-01T00:00:00+00:00')")
    for key in database.SITE_SWITCHES:
        await database.set_site_switch(key, True)
    async with AsyncTestClient(application, base_url=ORIGIN) as client:
        yield client


async def sign_in(client, monkeypatch, repository, library=1, status=200):
    session = FakeSession([
        FakeResponse(payload={"access_token": "mock-token"}),
        FakeResponse(payload={"id": 789, "login": "member"}),
        FakeResponse(status=status, payload=repository),
    ])
    monkeypatch.setattr(oauth, "transport", lambda: session)
    start = await client.get("/auth/github/start", params={"maintains": str(library)}, follow_redirects=False)
    assert start.status_code == 303
    query = parse_qs(urlsplit(start.headers["location"]).query)
    assert "scope" not in query
    done = await client.get(oauth.callback_path("github"), params={"state": query["state"][0], "code": "code"},
                            follow_redirects=False)
    assert not session.responses
    return done.headers["location"]


def role(name, library=1):
    return {"id": library, "permissions": {"admin": name == "admin", "maintain": name in ("admin", "maintain"), "push": True}}


@pytest.mark.parametrize("name", ["admin", "maintain"])
async def test_maintainer_edits_only_their_own_listing(client, monkeypatch, name):
    before = await store.load()
    before.edits[1] = {"parents": "owner2/repo2"}
    await store.save(before)
    assert await sign_in(client, monkeypatch, role(name)) == "/library/owner1/repo1/manage"
    assert "Save edits" in (await client.get("/library/owner1/repo1/manage")).text
    assert (await client.post("/maintain/1", data={"action": "edit", **FIELDS, "parents": "evil/parent"}, **POST)).status_code == 303
    assert (await client.post("/maintain/2", data={"action": "edit", **FIELDS}, **POST)).status_code == 403
    edits = (await store.load()).edits
    assert edits[1]["name"] == "New name" and edits[1]["parents"] == "owner2/repo2"
    assert 2 not in edits
    [action] = await maintainers.recent_actions()
    assert action["username"] == "member" and action["detail"]["Display name"] == "New name"
    await client.post("/maintain/1", data={"action": "reset"}, **POST)
    assert (await store.load()).edits[1] == {"parents": "owner2/repo2"}


@pytest.mark.parametrize(("repository", "status", "problem"), [
    (role("push"), 200, "denied"), ({"id": 1}, 200, "denied"), (role("admin", library=9), 200, "denied"),
    ({}, 404, "denied"), ({}, 500, "unknown"),
])
async def test_other_people_get_no_access(client, monkeypatch, repository, status, problem):
    assert await sign_in(client, monkeypatch, repository, status=status) == f"/library/owner1/repo1/manage?access={problem}"
    page = (await client.get("/library/owner1/repo1/manage")).text
    assert "Confirm with GitHub" in page and "Save edits" not in page
    for action in ("edit", "reset", "hide", "show", "hide-review"):
        assert (await client.post("/maintain/1", data={"action": action, "author": "42", **FIELDS}, **POST)).status_code == 403


async def test_losing_the_role_or_a_week_ends_access(client, monkeypatch):
    await sign_in(client, monkeypatch, role("admin"))
    async with database.suggestions_transaction() as conn:
        await conn.execute("UPDATE maintainer_access SET expires = 1")
    assert (await client.post("/maintain/1", data={"action": "hide"}, **POST)).status_code == 403
    await sign_in(client, monkeypatch, role("admin"))
    assert await maintainers.libraries_of("789") == [1]
    await sign_in(client, monkeypatch, role("push"))
    assert await maintainers.libraries_of("789") == []


async def test_maintainer_cannot_undo_the_owner_hiding_a_listing(client, monkeypatch):
    await sign_in(client, monkeypatch, role("admin"))
    path = "/library/owner1/repo1"
    await client.post("/maintain/1", data={"action": "hide"}, **POST)
    assert (await client.get(path)).status_code == 404
    assert "Show on Shelf" in (await client.get(path + "/manage")).text
    await client.post("/maintain/1", data={"action": "show"}, **POST)
    assert (await client.get(path)).status_code == 200
    await client.post("/maintain/1", data={"action": "hide"}, **POST)
    for action in ("restore", "exclude"):
        assert (await client.post("/manage", data={"action": action, "library": "1"}, **OWNER)).status_code == 303
    assert (await client.get(path + "/manage")).status_code == 404
    assert (await client.post("/maintain/1", data={"action": "show"}, **POST)).status_code == 403
    assert (await store.load()).excluded == [1]


async def test_hidden_review_leaves_the_rating_but_is_counted(client, monkeypatch):
    await sign_in(client, monkeypatch, role("maintain"))
    if not feedback.enabled() or not await database.reviews_enabled():
        await database.set_reviews_enabled(True)
    assert (await feedback.health_inputs(False, True))[1] == {1: (1, 1.0)}
    assert (await client.post("/maintain/1", data={"action": "hide-review", "author": "42"}, **POST)).status_code == 303
    assert (await feedback.health_inputs(False, True))[1] == {}
    page = (await client.get("/library/owner1/repo1/reviews")).text
    assert "Not for me" not in page and "1 review is hidden" in page
    assert (await client.post("/maintain/1", data={"action": "hide-review", "author": "nobody"}, **POST)).status_code == 404
    await client.post("/maintain/1", data={"action": "show-review", "author": "42"}, **POST)
    assert "Not for me" in (await client.get("/library/owner1/repo1/reviews")).text


async def test_owner_decides_what_maintainers_may_do(client, monkeypatch):
    await sign_in(client, monkeypatch, role("admin"))
    await client.post("/manage", data={"action": "set-switches", "group": "maintainers", "maintainer_edits": "on"}, **OWNER)
    switches = await database.site_switches()
    assert switches["maintainer_edits"] and not switches["maintainer_hiding"] and switches["favorites_enabled"]
    assert (await client.post("/maintain/1", data={"action": "hide"}, **POST)).status_code == 403
    assert (await client.post("/maintain/1", data={"action": "edit", **FIELDS}, **POST)).status_code == 303
    await client.post("/manage", data={"action": "set-switches", "group": "maintainers"}, **OWNER)
    assert "Manage this listing" not in (await client.get("/library/owner1/repo1")).text
    assert (await client.get("/auth/github/start", params={"maintains": "1"}, follow_redirects=False)).status_code == 404


async def test_changes_must_come_from_shelf(client, monkeypatch):
    await sign_in(client, monkeypatch, role("admin"))
    reply = await client.post("/maintain/1", data={"action": "hide"}, headers={"Origin": "https://example.com"})
    assert reply.status_code == 403
    assert (await store.load()).excluded == []


async def test_owner_page_and_logs_still_render(client, monkeypatch):
    await sign_in(client, monkeypatch, role("admin"))
    await client.post("/maintain/1", data={"action": "edit", **FIELDS}, **POST)
    assert "Listings you maintain" in (await client.get("/settings/account")).text
    owner = {"X-Shelf-Owner": "1"}
    assert "Parent libraries" in (await client.get("/library/owner1/repo1/manage", headers=owner)).text
    assert "Changes by maintainers" in (await client.get("/admin/requests", headers=owner)).text
    assert "Repository maintainers" in (await client.get("/admin/tools", headers=owner)).text
