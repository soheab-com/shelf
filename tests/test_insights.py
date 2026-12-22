"""The owner's numbers: periods, filters and what they count."""

from __future__ import annotations

import csv
import io
from datetime import UTC, datetime, timedelta

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.catalog import store
from shelf.db.database import database
from shelf.web.app import application
from shelf.web import visits as counting
from shelf.web.insights import comparisons, github, libraries, visitors
from shelf.web.insights.base import Filters, period_of

TODAY = datetime.now(UTC).date()


def day(ago: int) -> str:
    return (TODAY - timedelta(days=ago)).isoformat()


@pytest.fixture
async def visited():
    await store.save(make_catalog([make_library(1, stars=50), make_library(2, stars=5000, language="Rust")]))
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM visits_daily")
        await conn.executemany("INSERT INTO visits_daily VALUES (?,?,?,?,?,?,?,?,?,?,?)", [
            # day, page, library, referrer, country, browser, device, returning, bot, views, visitors
            (day(0), "Catalog", 0, "Direct", "NL", "Firefox", "Phone", 0, 0, 10, 4),
            (day(1), "Library page", 1, "=cmd()", "NL", "Chrome", "Desktop", 1, 0, 6, 2),
            (day(1), "Library page", 2, "Direct", "US", "Chrome", "Desktop", 0, 0, 3, 1),
            (day(1), "Catalog", 0, "Direct", "US", "Other", "Desktop", 0, 1, 81, 9),
            (day(8), "Library page", 1, "Direct", "NL", "Chrome", "Desktop", 0, 0, 2, 2),
        ])


async def visits(**query: str) -> visitors.Report:
    return await visitors.report(Filters({"range": "7", **query}, visitors.FIELDS))


async def test_periods_from_an_address():
    assert period_of({}).days == 30 and period_of({"range": "nonsense"}).key == "30"
    assert period_of({"range": "yesterday"}).bounds == (day(1), day(1))
    chosen = period_of({"range": "7", "from": day(3), "to": day(12)})
    assert (chosen.key, chosen.bounds) == ("custom", (day(12), day(3)))
    assert chosen.before.bounds == (day(22), day(13))
    # Nothing older is kept, and nothing newer has happened.
    assert period_of({"from": "1999-01-01", "to": "2999-01-01"}).bounds == (day(400), day(0))
    assert period_of({"from": "1999-01-01", "to": "1999-02-01"}).days == 1


async def test_a_year_is_shown_in_weeks():
    bars = period_of({"range": "365"}).series({day(0): 3, day(6): 4, day(7): 5})
    assert [count for _, count in bars[-2:]] == [5, 7] and len(bars) == 52


async def test_visitors_are_people_unless_asked_otherwise(visited):
    everyone = await visits()
    assert (everyone.visitors, everyone.views, everyone.bots, everyone.bot_share) == (7, 19, 81, 81)
    assert (everyone.visitors_change, everyone.returning) == (250, 29)
    assert everyone.chart[-1] == (day(0), 4) and everyone.before[-2] == 2
    assert (await visits(who="bots")).views == 81
    assert (await visits(who="returning")).visitors == 2


async def test_filters_go_together_and_a_list_keeps_its_other_choices(visited):
    report = await visits(country="NL", device="Desktop")
    assert (report.visitors, report.views) == (2, 6)
    assert {item.key for item in report.lists["country"]} == {"NL", "US"}
    assert [item.key for item in report.lists["browser"]] == ["Chrome"]
    # On one page a visitor only counts when they started there, so the chart shows views.
    library = await visits(library="1")
    assert library.counting == "views" and library.views == 6
    assert [(item.name, item.count) for item in (await visits()).rising] == [("owner1/repo1", 4), ("owner2/repo2", 3)]


async def test_hours_are_only_drawn_when_they_are_known(visited):
    assert len((await visits(range="today")).chart) == 24
    assert (await visits(range="today", country="NL")).chart is None


def test_addresses_leave_out_what_is_usual():
    filters = Filters({"range": "7", "country": "NL"}, visitors.FIELDS, {"by": "visitors"})
    assert filters.address() == "?range=7&country=NL"
    assert filters.address(range="30", country="") == "?"
    assert filters.active() == [("Country", "NL", "?range=7")]
    dated = Filters({"from": day(3), "to": day(1)}, {})
    assert dated.address() == f"?from={day(3)}&to={day(1)}" and dated.address(range="7") == "?range=7"


async def test_export_has_the_same_filters_and_no_formulas(visited):
    async with AsyncTestClient(application) as client:
        path = "/admin/visitors/export?range=7&device=Desktop"
        assert (await client.get(path)).status_code == 403
        response = await client.get(path, headers={"X-Shelf-Owner": "1"})
    rows = list(csv.DictReader(io.StringIO(response.text)))
    assert response.headers["content-type"].startswith("text/csv")
    assert [(row["library"], row["referrer"]) for row in rows] == [("owner1/repo1", "'=cmd()"), ("owner2/repo2", "Direct")]


async def test_libraries_are_counted_by_filter(visited):
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM star_counts")
        await conn.executemany("INSERT INTO star_counts VALUES (?,?,?)", [
            (1, day(3), 40), (1, day(1), 45), (1, day(0), 50), (2, day(1), 5010), (2, day(0), 5000),
        ])

    async def report(**query: str) -> libraries.Report:
        return await libraries.report(Filters({"range": "7", **query}, libraries.FIELDS, {"show": "stars"}))

    everything = await report()
    assert (everything.total, everything.stars, everything.gained, everything.added) == (2, 5050, 0, 1)
    assert [(item.name, item.shown) for item in everything.lists["gained"]] == [("owner1/repo1", "+10")]
    assert [(item.name, item.shown) for item in everything.lists["lost"]] == [("owner2/repo2", "−10")]
    rust = await report(language="Rust")
    assert (rust.total, rust.gained) == (1, -10) and len(rust.lists["language"]) == 2
    assert (await report(size="1000")).total == 1 and (await report(kind="fork")).total == 0


async def test_hidden_libraries_only_count_when_asked_for(visited):
    catalog = await store.load()
    catalog.excluded = [2]
    await store.save(catalog)
    assert (await libraries.report(Filters({}, libraries.FIELDS, {"show": "stars"}))).total == 1
    hidden = await libraries.report(Filters({"state": "hidden"}, libraries.FIELDS, {"show": "stars"}))
    assert hidden.total == 1 and hidden.stars == 5000


async def test_github_calls_by_caller_and_api(visited):
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM api_calls")
        await conn.executemany("INSERT INTO api_calls VALUES (?,?,?,?)", [
            (f"{day(1)}T03", "core", "libraries", 30), (f"{day(1)}T04", "graphql", "stars", 10), (f"{day(8)}T04", "core", "libraries", 20),
        ])
    catalog = await store.load()
    report = await github.report(catalog, Filters({"range": "7"}, github.FIELDS))
    assert (report.calls, report.calls_change) == (40, 100)
    narrowed = await github.report(catalog, Filters({"range": "yesterday", "caller": "stars"}, github.FIELDS))
    assert narrowed.calls == 10 and narrowed.chart[4] == ("04:00", 10)
    assert {item.key for item in narrowed.callers} == {"libraries", "stars"}


async def test_comparisons_are_counted_by_what_is_compared(visited):
    await store.save(make_catalog([make_library(1), make_library(2, language="Rust"), make_library(3)]))
    counting.state.repositories_revision = ""
    await counting.library_ids()
    of = counting.comparison_of
    # The order and the spelling don't matter, and a library that isn't on Shelf or is alone doesn't count.
    assert of("repos=owner2/repo2,Owner1/Repo1") == of("repos=owner1/repo1,owner2/repo2,not/here") == "1,2"
    assert of("repos=owner1/repo1") == of("repos=owner1/repo1,owner1/repo1") == of("") == ""

    def seen(compared: str, person: str, bot: bool = False) -> None:
        counting.record(counting.Visit(
            day=day(0), page="Compare", referrer="Direct", country="NL", browser="Firefox", device="Phone",
            returning=False, bot=bot, hash=person, comparison=compared))

    for args in (("1,2", "a"), ("1,2", "a"), ("1,2", "b"), ("1,2,3", "a"), ("1,3", "robot", True)):
        seen(*args)

    async def report(**query: str) -> comparisons.Report:
        return await comparisons.report(Filters({"range": "7", **query}, comparisons.FIELDS))

    everything = await report()
    assert (everything.visitors, everything.views, everything.groups, everything.libraries) == (3, 4, 2, 3)
    assert [(item.name, item.count) for item in everything.lists["pairs"]][0] == ("owner1/repo1 and owner2/repo2", 3)
    # The next flush of the same person on the same day adds a view, not a visitor.
    seen("1,2", "a")
    assert ((await report()).visitors, (await report()).views) == (3, 5)
    assert [(item.key, item.count) for item in (await report(library="3")).together] == [("1", 1), ("2", 1)]
    assert (await report(size="3")).views == 1 and (await report(languages="same")).views == 0
    async with AsyncTestClient(application) as client:
        path = "/admin/comparisons/export"
        assert (await client.get(path)).status_code == 403
        rows = list(csv.DictReader(io.StringIO((await client.get(path, headers={"X-Shelf-Owner": "1"})).text)))
    assert [row["libraries"] for row in rows] == ["owner1/repo1 owner2/repo2", "owner1/repo1 owner2/repo2 owner3/repo3"]
