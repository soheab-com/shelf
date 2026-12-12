from datetime import UTC, datetime, timedelta
from urllib.parse import parse_qs, urlsplit

import pytest

from shelf.web import browse, feedback, visits
from shelf.refresh import user_requests as refresh_requests, refresher
from conftest import make_catalog, make_library
from test_refresher import NOW, signals

ME = ("111", "me", "Me", "")


def test_shelf_sign_in_returns_through_legacy_catalog_path(monkeypatch):
    monkeypatch.setattr(feedback, "LEGACY_PREFIX", "/discord/libraries")
    target = urlsplit(feedback.sign_in_url("/library/owner/repo#refresh"))
    assert (target.scheme, target.netloc, target.path) == (
        "https",
        "soheab.com",
        "/discord/oauth2/login",
    )
    assert parse_qs(target.query) == {"next": ["/discord/libraries/library/owner/repo#refresh"]}


async def catalog_with(*libs):
    catalog = make_catalog(list(libs))
    await refresher.rescore(catalog, NOW, signals(catalog))
    return catalog


async def test_request_needs_sign_in():
    catalog = await catalog_with(make_library(1))
    with pytest.raises(refresh_requests.RequestError):
        await refresh_requests.submit(catalog, 1, None, {}, NOW)


async def test_unknown_or_archived_repo_rejected():
    catalog = await catalog_with(make_library(1, archived=True))
    with pytest.raises(refresh_requests.RequestError):
        await refresh_requests.submit(catalog, 1, ME, {}, NOW)
    with pytest.raises(refresh_requests.RequestError):
        await refresh_requests.submit(catalog, 99, ME, {}, NOW)


async def test_request_auto_approved_when_rules_hold():
    catalog = await catalog_with(make_library(1))
    assert await refresh_requests.submit(catalog, 1, ME, {}, NOW) == "auto"
    state = await refresher.get(1)
    assert state.next_due <= NOW.isoformat()


async def test_request_pending_with_reason():
    catalog = await catalog_with(make_library(1))
    await refresher.update(1, last_refreshed=(NOW - timedelta(hours=1)).isoformat())
    assert await refresh_requests.submit(catalog, 1, ME, {}, NOW) == "pending"
    waiting, _ = await refresh_requests.listing()
    assert "floor" in waiting[0].reason
    await refresh_requests.decide(waiting[0].id, approve=True, now=NOW)
    _, decided = await refresh_requests.listing()
    assert decided[0].status == "approved"


async def test_daily_limits_reset_at_utc_midnight():
    catalog = await catalog_with(make_library(1))
    catalog.requests_per_person = 1
    late = datetime(2026, 12, 10, 23, 50, tzinfo=UTC)
    assert await refresh_requests.submit(catalog, 1, ME, {}, late) == "auto"
    assert await refresh_requests.submit(catalog, 1, ME, {}, late + timedelta(minutes=5)) == "pending"
    assert await refresh_requests.submit(catalog, 1, ME, {}, late + timedelta(minutes=20)) == "auto"


async def test_browser_rejects_unknown_table():
    with pytest.raises(KeyError):
        await browse.rows('refresh_state"; DROP TABLE refresh_state; --')
    assert "refresh_state" in await browse.tables()


async def test_browser_pages_rows():
    catalog = await catalog_with(*(make_library(i) for i in range(1, 61)))
    page = await browse.rows("refresh_state", offset=0)
    assert page.total == 60 and len(page.rows) == 50 and page.next == 50 and page.previous is None


def header(**values):
    import msgspec

    data = {"agent": "Mozilla/5.0 Chrome/120", "key": "k", "country": "nl"} | values
    return msgspec.json.encode(data)


def test_opt_out_not_counted():
    assert visits.parse(header(opt_out=True), "/discord/libraries", "", "/discord/libraries", NOW) is None
    assert visits.parse(None, "/discord/libraries", "", "/discord/libraries", NOW) is None
    assert visits.parse(b"not json", "/discord/libraries", "", "/discord/libraries", NOW) is None


def test_bot_counted_separately():
    visit = visits.parse(header(agent="Googlebot/2.1"), "/discord/libraries", "", "/discord/libraries", NOW)
    assert visit.bot and visit.country == "NL" and visit.page == "Catalog"


def test_unique_hash_changes_each_day():
    one = visits.parse(header(), "/discord/libraries", "", "/discord/libraries", NOW)
    same = visits.parse(header(), "/discord/libraries", "", "/discord/libraries", NOW)
    other = visits.parse(header(), "/discord/libraries", "", "/discord/libraries", NOW + timedelta(days=1))
    assert one.hash == same.hash != other.hash


async def test_search_click_counted(monkeypatch):
    class FixedClock(datetime):
        @classmethod
        def now(cls, tz=None):
            return NOW.astimezone(tz)

    monkeypatch.setattr(visits, "datetime", FixedClock)
    root = "/discord/libraries"
    visits.record(visits.parse(header(), root, "q=Python", root, NOW))
    visits.record(visits.parse(header(referrer_query="q=python"), root + "/library/a/b", "", root, NOW))
    await visits.flush()
    report = await visits.report(1)
    assert report.views == 2 and report.visitors == 1


async def test_only_html_pages_counted():
    from litestar import Litestar, get
    from litestar.testing import AsyncTestClient

    @get("/discord/libraries/", media_type="text/html")
    async def page() -> str:
        return "<p>hi</p>"

    @get("/discord/libraries/data", media_type="application/json")
    async def data() -> dict:
        return {}

    app = Litestar([page, data], middleware=[visits.VisitMiddleware()])
    visits.state.views.clear()
    async with AsyncTestClient(app) as client:
        await client.get("/discord/libraries/data", headers={"x-catalog-visit": header().decode()})
        await client.post("/discord/libraries/", headers={"x-catalog-visit": header().decode()})
        await client.get("/discord/libraries/missing", headers={"x-catalog-visit": header().decode()})
        assert not visits.state.views
        await client.get("/discord/libraries/", headers={"x-catalog-visit": header().decode()})
    assert sum(visits.state.views.values()) == 1


def test_public_full_hides_pin_details():
    from pathlib import Path

    from jinja2 import Environment, FileSystemLoader

    from shelf.web.admin_data import RepoBox, SignalPoints

    env = Environment(loader=FileSystemLoader(Path(__file__).parents[1] / "templates"))
    box = RepoBox(
        score=80, kind="Library", top=5, signals=[SignalPoints("Stars", 9.5, 90)],
        interval="6 h", interval_hours=6, pinned_hours=6, last="1 h ago", last_calls=4,
        next="in 5 h", stored="Full · 30 KB", requests=3, approved=2, public="full", pin_label="6 h",
    )
    html = env.get_template("components/refresh-box.html.jinja2").render(
        refresh_box=box, owner=False, selected={"id": 1, "checked": "", "archived": False},
        page="/discord/libraries", refresh_result="", busy=False, library_url=lambda *a: "",
    )
    assert "set by the owner" in html
    assert "6 h" not in html and "pinned" not in html.lower()
    assert "only you see this" not in html and "3 approved" not in html
