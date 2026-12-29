"""The Releases, Activity and New pages, the line about a release, and a library's calendar."""

import re
import time
from datetime import UTC, date, datetime, timedelta
from html import unescape

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.catalog import news, store
from shelf.catalog.activity_calendar import commit_days, feature_change, happened, month_view, release_days
from shelf.catalog.release_notes import LINE_LIMIT, release_line
from shelf.db.database import database
from shelf.models import ScanRun
from shelf.models.catalog import Change
from shelf.refresh.github import graphql_pulse
from shelf.web.app import application

TODAY = datetime.now(UTC).date()


def ago(days: int) -> str:
    return (TODAY - timedelta(days=days)).isoformat()


def commit(day: str, message: str, sha: str = "", **more) -> dict:
    return {"sha": sha or message, "message": message, "author": "Ann", "login": "ann", "date": f"{day}T10:00:00Z", "url": "", **more}


def quiet(key: int, **changes):
    """A library in which nothing happened."""
    nothing = {"release": "", "released": "", "recent_commits": [], "latest_commit": None, "recent_pulls": [],
               "recent_issues": [], "recent_forks": [], "star_weeks": [], "pulse": None}
    return make_library(key, **(nothing | changes))


async def shelve(catalog) -> None:
    from shelf.web import assessment

    await store.save(catalog)
    await assessment.fresh()  # Pages show the previous catalog until the new one is ready.


async def track(*changes: tuple[str, str, str]) -> None:
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM library_feature_changes")
        for repository, when, description in changes:
            await conn.execute(
                "INSERT INTO library_feature_changes (repository, detected_at, description) VALUES (?, ?, ?)",
                (repository, when, description))


@pytest.fixture
async def client(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    await track()
    async with AsyncTestClient(application) as client:
        yield client


def rows_of(page: str) -> list[str]:
    return [unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", row))).strip()
            for row in re.findall(r'<a class="news-row".*?</a>', page, re.S)]


# The line about a release

@pytest.mark.parametrize(("title", "notes", "line"), [
    ("v2.0.0", "## What's Changed\n* Add polls by @ann in #12\n* Bump ruff from 1 to 2\n\n**Full Changelog**: https://github.com/a/b/compare/1...2", "Add polls."),
    ("v3.1.0: voice receive and new modals", "* Fix a typo", "Voice receive and new modals"),
    ("1.4.0", "### Fixed\n- Reconnect after a timeout (#8)\n\n### Added\n- `Client.wait_for()` takes a timeout (#9)", "Client.wait_for() takes a timeout. Reconnect after a timeout."),
    ("v1.0.1", "**Full Changelog**: https://github.com/a/b/compare/1...2", ""),
    ("v1.0.1", "", ""),
    ("v5", "Vimcord v5 is now available! It rewrites the command handler so that every command can be reloaded.", "It rewrites the command handler so that every command can be reloaded."),
])
def test_a_release_is_told_in_one_line(title: str, notes: str, line: str) -> None:
    assert release_line(title, notes)[0] == line


@pytest.mark.parametrize(("notes", "breaking"), [
    ("- feat(rest)!: drop Node 18", True),
    ("## ⚠️ Breaking changes\n- `Client.run` is gone", True),
    ("- BREAKING: the cache is off by default", True),
    ("- Fix breaking out of the loop too early", False),
    ("- feat: add polls", False),
])
def test_warnings_about_breaking_changes_are_noticed(notes: str, breaking: bool) -> None:
    assert release_line("v2.0.0", notes)[1] is breaking


def test_a_line_is_short() -> None:
    line, _ = release_line("v1.0.0", "- " + "many words " * 80)
    assert len(line) <= LINE_LIMIT + 1 and line.endswith("…")


@pytest.mark.parametrize("notes", [
    "- x (" + "http://a," * 2500, "- x (" + "http://a and " * 1800, "- x (" + "#1" * 9000, "- " + "(" * 19000, "- by" + " " * 19000 + "x",
    "- Thanks " + "@a, " * 5000, "- v" + "1" * 19000, "Version " + ".1" * 9000 + " is ", "- " + ":a" * 9000, "[" * 19000, "<!--" * 5000,
])
def test_strange_notes_cost_no_time(notes: str) -> None:
    started = time.perf_counter()
    release_line(notes[:5000], notes)
    assert time.perf_counter() - started < 3


def test_github_tells_the_version_of_every_release() -> None:
    def release(tag: str, day: str, **more) -> dict:
        return {"tagName": tag, "publishedAt": f"{day}T00:00:00Z", "isDraft": False, "isPrerelease": False} | more

    none = {"totalCount": 0, "nodes": []}
    pulse = graphql_pulse({
        "pulseQuarter": {"target": {"history": none}}, "pulseYear": {"target": {"history": none}},
        "releaseLog": {"totalCount": 3, "nodes": [release("v2", "2026-03-02"), release("v2-rc", "2026-03-01", isPrerelease=True), release("v1", "2026-01-01")]},
        "closedIssues": none, "mergedPulls": none, "closedPulls": none,
    })
    assert (pulse.releases, pulse.release_tags) == (["2026-03-02", "2026-01-01"], ["v2", "v1"])


# What a calendar knows

def test_the_feature_tracker_is_read_and_its_own_changes_are_not() -> None:
    assert feature_change("Discord feature: Polls (In review → Released, version v2.1)") == {"name": "Polls", "status": "Released", "version": "v2.1"}
    assert feature_change("Discord feature: Polls (Released → In review, version removed)") == {"name": "Polls", "status": "In review", "version": ""}
    assert feature_change("Discord feature: Polls (added to tracking)") is None


def test_a_calendar_also_has_older_releases_and_commits() -> None:
    row = {
        "id": 1, "repository": "a/b", "changelog": "", "release": "v3", "released": "2026-03-20T08:00:00Z",
        "release_url": "https://github.com/a/b/releases/tag/v3", "release_summary": "Add polls.", "release_breaking": True,
        "recent_commits": [commit("2026-03-20", "newest", "s1")],
        "pulse": {"releases": ["2026-03-20", "2026-03-02", "2026-02-01"], "release_dates_from": "releases",
                  "maintenance_commits": [["s1", "2026-03-20T10:00:00Z"], ["s2", "2026-01-05T10:00:00Z"]]},
    }
    told = ScanRun(action="refresh", trigger="auto", started="", finished="2026-03-03T01:00:00",
                   changes=[Change(id=1, repository="a/b", name="b", release="v2")])
    releases = release_days(row, [told])
    assert [(day, items[0]["version"]) for day, items in releases.items()] == [("2026-03-20", "v3"), ("2026-03-02", "v2"), ("2026-02-01", "")]
    assert releases["2026-03-20"][0]["summary"] == "Add polls." and releases["2026-03-20"][0]["breaking"]
    assert releases["2026-03-02"][0]["url"] == "https://github.com/a/b/releases/tag/v2"
    assert releases["2026-02-01"][0]["url"] == "https://github.com/a/b/releases"
    # The commit that both lists have is there once.
    assert {day: [item["message"] for item in items] for day, items in commit_days(row).items()} == {"2026-03-20": ["newest"], "2026-01-05": [""]}

    row["pulse"]["release_tags"] = ["v3", "v2.0", "v1"]
    assert [items[0]["version"] for items in release_days(row, [told]).values()] == ["v3", "v2.0", "v1"]


def test_a_month_knows_how_busy_its_days_were_and_its_neighbours() -> None:
    row = {"id": 1, "repository": "a/b", "changelog": "", "release": "", "released": "", "pulse": None,
           "recent_commits": [commit("2026-03-02", str(number)) for number in range(12)] + [commit("2026-01-31", "old")]}
    view = month_view(happened(row, [], {"2026-03-05": 4, "2026-05-01": 1}, {}, []), "2026-03", date(2026, 5, 2))
    assert (view["earlier"], view["later"]) == ("2026-01-31", "2026-05-01")
    assert {day: item["level"] for day, item in view["days"].items()} == {"2026-03-02": 4, "2026-03-05": 0}
    assert [(number, many) for _, number, _, many in view["totals"]] == [(12, "commits"), (4, "stars")]
    # A month without anything, or nonsense, shows the newest one that has something.
    for month in ("2026-02", "", "x' OR 1"):
        assert month_view(happened(row, [], {}, {}, []), month, date(2026, 5, 2))["month"] == date(2026, 3, 1)
    assert month_view({"commits": {}}, "2026-03", date(2026, 5, 2)) is None


# The pages

def test_major_versions() -> None:
    assert all(map(news.is_major, ("v3.0.0", "2.0", "discord-api@4.0.0", "v10.0")))
    assert not any(map(news.is_major, ("0.3.0", "v3.1.0", "2026.12.0", "v3.0.1", "", "1.0.0-beta")))


async def test_releases_are_listed_newest_first_and_lead_to_their_day(client) -> None:
    await shelve(make_catalog([
        make_library(1, name="older", release="v1.2.0", released=f"{ago(20)}T08:00:00Z", release_summary=""),
        make_library(2, name="newest", release="v3.0.0", released=f"{ago(1)}T08:00:00Z",
                     release_summary="Add <b>polls</b>.", release_breaking=True),
        quiet(3, name="silent"),
    ]))
    await track(("owner2/repo2", f"{ago(1)}T09:00:00", "Discord feature: Polls (In review → Released, version 3.0.0)"))
    page = (await client.get("/news")).text
    newest, older = rows_of(page)
    assert "newest" in newest and "Add <b>polls</b>." in newest and "Major version" in newest and "Breaking changes" in newest and "1 Discord feature" in newest
    assert "older" in older and "Major" not in older and "feature" not in older
    assert "<b>polls" not in page and "silent" not in page.partition("<main")[2]  # the server list names every popular library
    assert page.index("Past 7 days") < page.index("Past 30 days")
    address = unescape(re.search(r'<a class="news-row" href="([^"]+)"', page)[1])
    calendar, _, day = address.partition("#activity-")
    assert day == ago(1) and f'data-day="{day}"' in (await client.get(calendar)).text


async def test_releases_come_in_pages_and_can_be_narrowed_to_a_language(client) -> None:
    await shelve(make_catalog([
        make_library(key, language="Rust" if key == 7 else "Python", released=f"{ago(key)}T08:00:00Z") for key in range(1, 46)
    ]))
    first, second = (await client.get("/news")).text, (await client.get("/news?p=2")).text
    assert (len(rows_of(first)), len(rows_of(second))) == (40, 5)
    assert len(rows_of((await client.get("/news?p=99")).text)) == 5
    assert rows_of((await client.get("/news?p=x")).text) == rows_of(first)
    rust = (await client.get("/news?language=rust")).text
    assert len(rows_of(rust)) == 1 and 'language=Python' in rust
    # An unknown language shows everything instead of an empty page.
    assert len(rows_of((await client.get("/news?language=nope")).text)) == 40


async def test_activity_uses_the_days_things_happened(client) -> None:
    pull = {"number": 5, "title": "Add polls", "state": "open", "author": "ann", "updated": f"{ago(0)}T09:00:00Z", "labels": [],
            "merged_at": "", "merge_sha": "", "base_branch": "main", "created": f"{ago(2)}T09:00:00Z"}
    await shelve(make_catalog([
        quiet(1, name="busy", recent_commits=[commit(ago(2), "Fix <i>it</i>", "a"), commit(ago(2), "More", "b"), commit(ago(40), "Long ago", "c")]),
        quiet(2, name="released", release="v1", released=f"{ago(2)}T08:00:00Z"),
        quiet(3, name="reviewed", recent_pulls=[pull, pull | {"number": 6, "author": "renovate[bot]"}]),
        quiet(4, name="robot", recent_commits=[commit(ago(1), "Bump x", "d", bot=True)]),
    ]))
    await track(("owner1/repo1", f"{ago(3)}T09:00:00", "Discord feature: Polls (Not started → In review)"))
    page = (await client.get("/news?section=activity")).text
    rows = rows_of(page)
    assert [row.split()[0] for row in rows] == ["released", "busy", "reviewed", "busy"]
    assert "Fix <i>it</i>" in rows[1] and "2 commits" in rows[1] and "<i>it" not in page
    assert "Add polls" in rows[2] and "1 pull request" in rows[2]
    assert "Polls: in review" in rows[3]
    assert "Long ago" not in page


async def test_a_day_with_many_libraries_folds(client) -> None:
    await shelve(make_catalog([quiet(key, recent_commits=[commit(ago(1), "Work", str(key))]) for key in range(1, 10)]))
    page = (await client.get("/news?section=activity")).text
    assert len(rows_of(page)) == 9 and "Show 3 more" in page


async def test_new_lists_what_was_added_and_what_github_no_longer_has(client) -> None:
    catalog = make_catalog([quiet(1, name="small", stars=1), quiet(2, name="big", stars=9), quiet(3, name="returned")])
    catalog.history = [
        ScanRun(action="discover", trigger="auto", started="", finished=f"{ago(3)}T01:00:00", added=["owner1/repo1", "owner2/repo2"]),
        ScanRun(action="refresh", trigger="auto", started="", finished=f"{ago(2)}T01:00:00", gone=["gone/lib", "owner3/repo3"]),
        ScanRun(action="refresh", trigger="auto", started="", finished=f"{ago(1)}T01:00:00", gone=["Gone/lib"]),
    ]
    await shelve(catalog)
    page = (await client.get("/news?section=catalog")).text
    rows = [row.split()[0] for row in rows_of(page)]
    assert rows.index("big") + 1 == rows.index("small")
    removed = page[page.index(">Removed<"):]
    assert removed.lower().count("gone/lib") == 1 and "owner3/repo3" not in removed


async def test_a_calendar_has_a_sheet_page_for_each_day(client) -> None:
    month = TODAY.replace(day=1)
    before = (month - timedelta(days=1)).isoformat()
    await shelve(make_catalog([quiet(
        1, repository="a/b", release="v2", released=f"{TODAY}T08:00:00Z", release_url="https://github.com/a/b/releases/tag/v2",
        release_summary="Add <b>polls</b>.", release_breaking=True, default_branch="main",
        recent_commits=[commit(TODAY.isoformat(), "Fix <script>alert(1)</script>", "abc")],
        pulse={"checked": "", "commits_quarter": 1, "commits_year": 1, "committers_year": 1, "top_committer_share": 1, "bot_share": 0,
               "releases": [], "release_total": 0, "closed_issues": 0, "merged_pulls": 0, "closed_pulls": 0,
               "maintenance_commits": [["old", f"{before}T10:00:00Z"]]},
    )]))
    page = (await client.get(f"/library/a/b/stars?month={TODAY:%Y-%m}")).text
    day = re.search(rf'<template data-day="{TODAY}".*?</template>', page, re.S)[0]
    assert "Breaking changes" in day and "Add &lt;b&gt;polls&lt;/b&gt;." in day and "releases/tag/v2" in day
    assert "Fix &lt;script&gt;" in day and "<script>alert" not in page
    assert f'data-calendar-day="{TODAY}"' in page and f'data-earlier="/library/a/b/stars?month={before[:7]}#activity-{before}"' in page
    earlier = (await client.get(f"/library/a/b/stars?month={before[:7]}")).text
    assert f'data-later="/library/a/b/stars?month={TODAY:%Y-%m}#activity-{TODAY}"' in earlier
    # Of an older commit only the day is known.
    assert f"commits/main/?since={before}T00:00:00Z" in re.search(rf'<template data-day="{before}".*?</template>', earlier, re.S)[0]
