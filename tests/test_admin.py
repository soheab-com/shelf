from datetime import UTC, datetime, timedelta
from urllib.parse import parse_qs, urlsplit

import pytest

from shelf.db.database import database
from shelf.web import browse, feedback, visits
from shelf.web.insights import community, visitors
from shelf.web.insights.base import Filters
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


def line(uri="/", *, status=200, method="GET", agent="Mozilla/5.0 Chrome/120", referer="", content_type="text/html; charset=utf-8",
         ts=None, headers=None, **appended):
    import msgspec

    request_headers = {"User-Agent": [agent], "Cf-Ipcountry": ["nl"], "Cf-Connecting-Ip": ["203.0.113.9"]}
    if referer:
        request_headers["Referer"] = [referer]
    request_headers |= headers or {}
    return msgspec.json.encode({
        "ts": (ts or NOW).timestamp(), "status": status,
        "request": {"method": method, "host": "shelf.soheab.com", "uri": uri, "client_ip": "10.0.0.1", "headers": request_headers},
        "resp_headers": {"Content-Type": [content_type]}, **appended,
    })


def visit(raw):
    return visits.from_log(visits._LINE.decode(raw), "")


def test_only_counted_page_views():
    assert visit(line()) is not None
    assert visit(line(shelf_opt_out="off")) is None
    assert visit(line(shelf_owner="1")) is None
    assert visit(line(content_type="application/json")) is None
    assert visit(line(status=404)) is None
    assert visit(line(method="POST")) is None
    assert visit(line("/admin/stats")) is None
    assert visit(line("/library/a/b/community-card")) is None
    assert visit(line(headers={"X-Catalog-Background": ["scan-poll"]})) is None


def test_bot_counted_separately():
    found = visit(line(agent="Googlebot/2.1"))
    assert found.bot and found.country == "NL" and found.page == "Catalog"


def person(address="203.0.113.9", ts=NOW, **more):
    """What a page logs when a browser has opened it."""
    raw = line("/here", method="POST", status=204, content_type="", ts=ts, headers={"Cf-Connecting-Ip": [address]}, **more)
    return visits.here(visits._LINE.decode(raw), "")


def test_a_visit_counts_as_a_person_once_the_page_says_so(monkeypatch):
    monkeypatch.setattr(visits, "state", visits.Counter_())

    def opens(path, address, **more):
        visits.take(visit(line(path, headers={"Cf-Connecting-Ip": [address]}, **more)))

    opens("/", "203.0.113.50")
    opens("/compare", "203.0.113.51", referer="https://shelf.soheab.com/library/a/b")
    opens("/", "203.0.113.52", shelf_visited="2026-01-01")
    assert len(visits.state.recent) == 1  # The cookie from an earlier visit is enough.
    visits.prove(*person("203.0.113.50"))
    opens("/news", "203.0.113.50")
    assert len(visits.state.recent) == 3
    visits.give_up(NOW.timestamp() + visits.HOLD + 1)
    assert [row[-1] for row in visits.state.views].count(1) == 1 and not visits.state.held


def test_only_a_page_of_someone_who_is_counted_says_so():
    assert person() and not person(shelf_opt_out="off") and not person(shelf_owner="1")
    assert visits.here(visits._LINE.decode(line("/here")), "") is None


async def test_each_half_is_counted_once_a_day_by_what_it_does(monkeypatch):
    monkeypatch.setattr(visits, "state", visits.Counter_())
    visits.state.repositories, visits.state.repositories_revision = {"a/b": 1}, "x"
    for path in ("/", "/?q=python", "/library/a/b", "/library/a/b"):
        visits.take(visit(line(path)))
    visits.take(visit(line("/", headers={"Cf-Connecting-Ip": ["203.0.113.77"]})))  # a bot
    visits.prove(*person(shelf_group="new"))
    visits.take(visit(line("/news", shelf_visited="2026-01-01", shelf_group="current", headers={"Cf-Connecting-Ip": ["203.0.113.60"]})))
    await visits.flush()
    async with database.catalog_connection() as conn:
        rows = [tuple(row)[1:] for row in await conn.fetchall("SELECT grp, * FROM visit_groups ORDER BY grp DESC")]
    #       day, group, visitors, came back, opened, searched, views
    day = NOW.date().isoformat()
    assert rows == [(day, "new", 1, 0, 1, 1, 4), (day, "current", 1, 1, 0, 0, 1)]


def test_unique_hash_changes_each_day():
    one, same = visit(line()), visit(line())
    other = visit(line(ts=NOW + timedelta(days=1)))
    assert one.hash == same.hash != other.hash


def test_returning_visitors_from_either_cookie_format():
    yesterday = (NOW - timedelta(days=1))
    assert visit(line(shelf_visited=yesterday.date().isoformat())).returning
    assert visit(line(shelf_visited=str(int(yesterday.timestamp())))).returning
    assert not visit(line(shelf_visited=str(int(NOW.timestamp())))).returning


async def test_search_click_counted(monkeypatch):
    class FixedClock(datetime):
        @classmethod
        def now(cls, tz=None):
            return NOW.astimezone(tz)

    monkeypatch.setattr(visits, "datetime", FixedClock)
    visits.record(visit(line("/?q=Python")))
    visits.record(visit(line("/library/a/b", referer="https://shelf.soheab.com/?q=python")))
    await visits.flush()
    report = await visitors.report(Filters({"range": "custom", "from": NOW.date().isoformat(), "to": NOW.date().isoformat()}, visitors.FIELDS))
    assert report.views == 2 and report.visitors == 1


def test_reader_follows_appends_and_rotation(tmp_path):
    log = tmp_path / "access.log"
    log.write_bytes(b"old\n")
    reader = visits.Reader(log)
    assert reader.read() == []  # starts at the end the first time
    with log.open("ab") as handle:
        handle.write(b"one\ntwo\npart")
    assert reader.read() == [b"one", b"two"]
    with log.open("ab") as handle:
        handle.write(b"ial\n")
    assert reader.read() == [b"partial"]
    saved = reader.position()
    log.rename(tmp_path / "access-1.log")
    log.write_bytes(b"fresh\n")
    resumed = visits.Reader(log)
    resumed.restore(saved)
    assert resumed.read() == [b"fresh"]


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


async def test_old_updates_link_preserves_log_timestamp(monkeypatch):
    from litestar.testing import AsyncTestClient

    from shelf.web.app import application
    from shelf.web.controllers import common

    monkeypatch.setattr(common, "is_owner", lambda connection: True)
    started = "2026-12-13T10:53:03.308218+00:00"
    async with AsyncTestClient(application) as client:
        response = await client.get("/admin/updates", params={"log": started}, follow_redirects=False)
    assert response.is_redirect
    target = urlsplit(response.headers["location"])
    assert target.path == "/admin/runs"
    assert parse_qs(target.query) == {"log": [started]}


async def test_theme_applications_are_aggregated_and_respect_opt_out():
    from litestar import Litestar
    from litestar.testing import AsyncTestClient
    from shelf.web.controllers.settings import SettingsController

    async with AsyncTestClient(Litestar([SettingsController])) as client:
        for theme in ("glass", "material", "glass", "default"):
            response = await client.post("/settings/look/applied", json={"theme": theme})
            assert response.status_code == 204
        assert (await client.post("/settings/look/applied", json={"theme": "classic"})).status_code == 400
        client.cookies.set("catalog-health-views", "off")
        assert (await client.post("/settings/look/applied", json={"theme": "discord"})).status_code == 204
    report = await community.report(Filters({"range": "today"}, community.FIELDS, {"show": "saved"}), {})
    assert [(item.name, item.count) for item in report.lists["designs"]] == [("Liquid Glass", 2), ("Default", 1), ("Material 3", 1)]
