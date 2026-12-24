"""What people describe and which settings they use: what is counted, and what never is."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.catalog import store
from shelf.db.database import database
from shelf.web import usage, visits
from shelf.web.app import application
from shelf.web.insights import choices, searches
from shelf.web.insights.base import Filters

BROWSER = {"User-Agent": "Mozilla/5.0 Chrome/120"}
TODAY = datetime.now(UTC).date().isoformat()


@pytest.fixture
async def client(monkeypatch):
    monkeypatch.setattr(visits, "state", visits.Counter_())
    monkeypatch.setenv("SHELF_ORIGIN", "https://testserver.local")
    await store.save(make_catalog([make_library(1), make_library(2)]))
    async with AsyncTestClient(application, base_url="https://testserver.local") as client:
        client.headers.update(BROWSER)
        yield client


async def kept(table: str) -> list[tuple]:
    async with database.catalog_connection() as conn:
        return [tuple(row) for row in await conn.fetchall(f"SELECT * FROM {table} ORDER BY 1, 2, 3")]


async def test_a_description_is_counted_once_even_when_it_is_sorted_again(client):
    address = {"intent": "1", "q": "a python  library for bots"}
    assert (await client.get("/", params=address)).status_code == 200
    await client.get("/", params=address, headers={"X-Shelf-Sorted": "1"})
    [(day, text, count, *_)] = await kept("descriptions_daily")
    assert (day, text, count) == (TODAY, "a python library for bots", 1)
    await usage.record_description(text, 7, ("Python",), again=True)
    [row] = await kept("descriptions_daily")
    assert row[2] == 1 and row[4:] == (7, "Python")


@pytest.mark.parametrize("headers", [
    {"X-Shelf-Typing": "1"}, {"X-Shelf-Owner": "1"}, {"User-Agent": "Googlebot/2.1"}, {"Cookie": "catalog-health-views=off"},
    {"X-Catalog-Background": "scan-poll"},
])
async def test_what_is_never_kept(client, headers):
    await client.get("/", params={"intent": "1", "q": "a python library for bots"}, headers=headers)
    assert await kept("descriptions_daily") == []


async def test_a_plain_search_is_not_a_description(client):
    await client.get("/", params={"q": "python"})
    assert await kept("descriptions_daily") == []


async def test_settings_become_totals(client):
    sent = {"catalog-style": "glass", "catalog-custom": "#123456", "catalog-health-ai": "off", "catalog-style-x": "glass", "catalog-font": "mine"}
    for _ in range(2):
        assert (await client.post("/settings/used", json=sent, headers={"Origin": "https://testserver.local"})).status_code == 204
    assert await kept("settings_daily") == [
        (TODAY, "", "", 2), (TODAY, "catalog-custom", "changed", 2), (TODAY, "catalog-health-ai", "off", 2), (TODAY, "catalog-style", "glass", 2)]
    report = await choices.report(Filters({}, {}))
    assert (report.browsers, report.changed) == (2, 3)
    assert ("Search", ["Let AI read descriptions: Off"]) in [(name, [item.name for item in found]) for name, found in report.sections]


async def test_settings_of_someone_who_opted_out_are_left_alone(client):
    await client.post("/settings/used", json={"catalog-style": "glass"}, headers={"Origin": "https://testserver.local", "Cookie": "catalog-health-views=off"})
    assert await kept("settings_daily") == []


def typed(term: str, at: float, who: str = "a", typing: bool = True) -> visits.Visit:
    return visits.Visit(
        day=TODAY, ts=at, page="Catalog", referrer="Direct", country="NL", browser="Chrome", device="Desktop",
        returning=False, bot=False, hash=who, term=term, typing=typing)


def test_only_the_last_of_what_someone_types_counts(monkeypatch):
    monkeypatch.setattr(visits, "state", visits.Counter_())
    visits.record(typed("disc", 1, "b", typing=False))
    for at, term in enumerate(("dis", "disc", "discord")):
        visits.record(typed(term, 100 + at))
    visits.record(typed("music", 110))
    assert visits.state.terms == {(TODAY, "disc"): 1, (TODAY, "discord"): 1, (TODAY, "music"): 1}
    assert (TODAY, "disc", "a") not in visits.state.term_hashes
    assert sum(visits.state.views.values()) == 1


async def test_the_search_page_hides_what_one_person_searched(client):
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.executemany("INSERT INTO visit_terms(day, term, searches, visitors, clicks) VALUES (?, ?, ?, ?, ?)", [
            (TODAY, "repo1", 4, 3, 1), (TODAY, "zzqx", 5, 2, 0), (TODAY, "only me", 2, 1, 0)])
    await usage.record_description("something for music", 0, (), again=False)
    report = await searches.report(Filters({}, searches.FIELDS, {"show": "terms"}))
    assert [(row.term, row.opened) for row in report.terms] == [("zzqx", 0), ("repo1", 25)]
    assert [item.name for item in report.missing] == ["zzqx"]
    assert (report.rare, report.empty, report.counts) == (2, 1, {"terms": 11, "described": 1})


async def test_descriptions_go_after_ninety_days(client):
    old = (datetime.now(UTC).date() - timedelta(days=91)).isoformat()
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("INSERT INTO descriptions_daily(day, text, searches) VALUES (?, 'old', 1)", (old,))
    visits.record(typed("music", 1, typing=False))
    await visits.flush()
    assert await kept("descriptions_daily") == []
