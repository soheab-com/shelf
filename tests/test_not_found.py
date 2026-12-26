"""An address that leads nowhere: a page for people, JSON for everything else. And a search that finds nothing."""

import pytest
from litestar.testing import AsyncTestClient

from shelf.catalog import store
from shelf.web.app import application
from conftest import make_catalog, make_library

PERSON = {"sec-fetch-mode": "navigate"}


@pytest.fixture
async def client(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    await store.save(make_catalog([make_library(1), make_library(2, "acme/rocket")]))
    async with AsyncTestClient(application) as client:
        yield client


async def test_a_person_gets_a_page_with_a_way_on(client) -> None:
    lost = await client.get("/library/someone/gone-lib", headers=PERSON)
    assert lost.status_code == 404
    assert lost.headers["cache-control"] == "no-store"
    assert "gone-lib isn’t on Shelf" in lost.text
    assert "?q=gone-lib" in lost.text
    assert "There’s no page here" in (await client.get("/nowhere", headers=PERSON)).text


async def test_the_address_is_escaped(client) -> None:
    page = await client.get("/library/a/%3Cscript%3Ealert(1)", headers=PERSON)
    assert page.status_code == 404
    assert "<script>alert(1)" not in page.text


async def test_scripts_and_bots_get_json(client) -> None:
    answer = await client.get("/library/someone/gone-lib")
    assert answer.status_code == 404
    assert answer.json() == {"status_code": 404, "detail": "Library not found."}


async def test_an_empty_search_says_when_filters_are_the_reason(client) -> None:
    hidden = (await client.get("/?q=rocket&min_stars=99999999")).text
    assert "Your filters hide 1 repository that matches." in hidden
    assert "Search without filters" in hidden
    unknown = (await client.get("/?q=zzzqqq")).text
    assert "No results for “zzzqqq”" in unknown
    assert "Search without filters" not in unknown
    assert 'id="catalog-result-view"' not in unknown
    assert 'Browse all repositories' in unknown
    assert 'id="catalog-result-view"' in (await client.get("/?q=rocket")).text
