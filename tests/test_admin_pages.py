"""The owner's pages: where they are, and what their forms answer."""

from __future__ import annotations

from urllib.parse import parse_qs, urlsplit

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.catalog import store, suggestions
from shelf.db.database import database
from shelf.web.app import application

ORIGIN = "https://testserver.local"
HEADERS = {"Origin": ORIGIN, "X-Shelf-Owner": "1"}
PAGES = (
    "/admin", "/admin/requests", "/admin/requests/handled", "/admin/reviews", "/admin/runs", "/admin/refresh",
    "/admin/repositories", "/admin/visitors", "/admin/visitors?range=today", "/admin/visitors?range=365",
    "/admin/visitors?who=new&country=NL&page=Catalog&library=1", "/admin/visitors?who=junk&range=junk&from=junk&library=junk&by=junk",
    "/admin/comparisons", "/admin/comparisons?library=1&size=2&by=views&range=today",
    "/admin/searches", "/admin/searches?show=described&range=today", "/admin/searches?range=365", "/admin/choices", "/admin/choices?range=7",
    "/admin/community", "/admin/community?show=reviews&range=yesterday", "/admin/community?show=junk",
    "/admin/libraries", "/admin/libraries?show=health&language=Python&range=365", "/admin/libraries?kind=junk&show=junk&range=today",
    "/admin/stats", "/admin/stats?range=today&caller=stars&bucket=core", "/admin/database", "/admin/database?sort=growth",
    "/admin/requests/handled?type=suggestions&outcome=no&q=repo", "/admin/reviews?rating=5&message=yes",
    "/admin/runs?kind=stars&result=failed", "/admin/repositories?language=Python&stars=100&sort=calls&state=hidden&p=0",
    "/admin/stats/table/repositories", "/admin/ai", "/admin/tools", "/admin/runs?log=2020-01-01",
)


@pytest.fixture
async def client(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_ORIGIN", ORIGIN)
    await store.save(make_catalog([make_library(1), make_library(2)]))
    async with database.suggestions_transaction(immediate=True) as conn:
        for table in ("suggestion_details", "suggestion_handled", "suggestions"):
            await conn.execute(f"DELETE FROM {table}")
    async with AsyncTestClient(application, base_url=ORIGIN) as client:
        client.headers.update(HEADERS)
        yield client


def outcome(response) -> tuple[str, dict[str, list[str]]]:
    assert response.status_code == 303, response.text
    target = urlsplit(response.headers["location"])
    return target.path, parse_qs(target.query)


async def send(client, path, **data):
    return outcome(await client.post(path, data=data, follow_redirects=False))


@pytest.mark.parametrize("path", PAGES)
async def test_pages_open_for_the_owner_only(client, path):
    page = await client.get(path)
    assert page.status_code == 200
    assert page.text.count('class="bar-tab"') == 6
    assert (await client.get(path, headers={"X-Shelf-Owner": ""})).status_code == 403


async def test_old_addresses_lead_to_the_new_pages(client):
    for old, new, query in (
        ("/admin/refresh?q=repo&state=due", "/admin/repositories", {"q": ["repo"], "state": ["due"]}),
        ("/admin/tools?check=owner1/repo1", "/admin/repositories", {"check": ["owner1/repo1"]}),
    ):
        response = await client.get(old, follow_redirects=False)
        assert response.is_redirect
        target = urlsplit(response.headers["location"])
        assert (target.path, parse_qs(target.query)) == (new, query)


async def test_a_switch_changes_only_itself(client):
    before = await database.site_switches()
    assert await send(client, "/manage/switch", key="favorites_enabled") == ("/admin/tools", {"done": ["saved"]})
    assert await database.site_switches() == {**before, "favorites_enabled": False}
    await send(client, "/manage/switch", key="favorites_enabled", on="on")
    assert await database.site_switches() == {**before, "favorites_enabled": True}
    assert (await client.post("/manage/switch", data={"key": "something"})).status_code == 400


async def test_schedule_is_one_form(client):
    assert await send(
        client, "/manage/refresh-settings", library_min="72", library_max="12", discover_days="14",
        feature_refresh_hours="24", reserve="20", weight_stars="12.5",
    ) == ("/admin/refresh", {"done": ["saved"]})
    catalog = await store.load()
    assert catalog.intervals["library"] == [12, 72]
    assert (catalog.discover_days, catalog.feature_refresh_hours, catalog.reserve_share) == (14, 24, .2)
    assert catalog.weights["stars"] == 12.5


async def test_nothing_changes_while_a_run_is_going(client):
    await suggestions.submit(1, "owner1/repo1", "name", "Better name", "")
    item = (await suggestions.pending())[0]
    with store.acquire():
        assert await send(client, "/manage/refresh-settings", discover_days="30") == ("/admin/refresh", {"failed": ["busy"]})
        assert await send(client, "/manage", action="pause", back="/admin") == ("/admin", {"failed": ["busy"]})
        assert await send(client, "/manage", action="approve", suggestion=str(item.id)) == ("/admin/requests", {"failed": ["busy"]})
        assert "nothing was changed" in (await client.get("/admin/requests?failed=busy")).text
        # Saying no changes nothing on Shelf, so it doesn't have to wait.
        assert await send(client, "/manage", action="reject", suggestion=str(item.id)) == ("/admin/requests", {"done": ["reject"]})
    catalog = await store.load()
    assert catalog.discover_days != 30 and not catalog.paused and not catalog.edits


async def test_inbox_compares_and_approves(client):
    await suggestions.submit(1, "owner1/repo1", "name", "Better name", "It is what people call it.")
    item = (await suggestions.pending())[0]
    page = (await client.get("/admin/requests")).text
    assert "<dt>Now</dt>" in page and "Better name" in page
    assert await send(client, "/manage", action="approve", suggestion=str(item.id)) == ("/admin/requests", {"done": ["approve"]})
    assert (await store.load()).edits[1]["name"] == "Better name"
    assert "Better name" in (await client.get("/admin/requests/handled")).text


async def test_forms_go_back_where_they_were_and_nowhere_else(client):
    back = "/admin/repositories?state=pinned&done=saved"
    assert await send(client, "/manage", action="refresh", library="1", back=back) == (
        "/admin/repositories", {"state": ["pinned"], "failed": ["dev"]},
    )
    assert await send(client, "/manage", action="exclude", library="1", back="https://example.com/") == (
        "/admin/repositories", {"done": ["exclude"]},
    )
    assert (await store.load()).excluded == [1]
    # On a library's own page there is nobody to read the outcome.
    path, query = await send(client, "/manage", action="restore", library="1")
    assert path.endswith("/manage") and not query


async def test_outcomes_never_show_text_from_the_address(client):
    page = (await client.get("/admin", params={"done": "Send your password to example.com"})).text
    assert "Send your password" not in page and "data-admin-notice" not in page
