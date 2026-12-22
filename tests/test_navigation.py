from pathlib import Path

import pytest
from jinja2 import Environment, FileSystemLoader
from litestar import Litestar, Router, get

from shelf.web.controllers.common import route_url


@pytest.mark.parametrize("mount", ["/", "/discord/libraries"])
def test_home_link_uses_catalog_route(mount: str) -> None:
    @get("/", name="catalog-home")
    async def home() -> str:
        return "Catalog"

    app = Litestar([Router(path=mount, route_handlers=[home])])
    templates = Environment(
        loader=FileSystemLoader(Path(__file__).parents[1] / "templates")
    )
    def navbar_route(name: str) -> str:
        if name == "catalog-home":
            return route_url(app, name)
        return mount.rstrip('/') + '/settings/' + name.removeprefix('settings-')

    html = templates.get_template("components/navbar.html.jinja2").render(
        nav_section="settings",
        settings="look",
        page=mount.rstrip("/"),
        route_url=navbar_route,
    )
    assert f'href="{mount}" aria-label="Home"' in html


def test_opening_tabs_match_catalog_links() -> None:
    from litestar.testing import TestClient
    from shelf.web.app import application

    templates = Environment(loader=FileSystemLoader(Path(__file__).parents[1] / "templates"))
    tabs = templates.get_template("components/start-tabs.html.jinja2").module.start_tabs
    assert tabs[0] == ("home", "Home", "")
    with TestClient(app=application) as client:
        settings = client.get("/settings/look").text
        home = client.get("/").text
        for key, label, query in tabs:
            assert f'<option value="{key}">{label}</option>' in settings
            assert f'href="/{query}"' in home
            if query:
                assert query.startswith("?")
                response = client.get("/" + query, follow_redirects=False)
                assert response.status_code == 200
                assert 'id="shelf-home-title"' not in response.text


def test_admin_tabs_keep_active_tab_and_request_count() -> None:
    templates = Environment(loader=FileSystemLoader(Path(__file__).parents[1] / "templates"))
    tabs = templates.get_template("components/section-tabs.html.jinja2")
    for key, tab in {
        "overview": "overview", "review": "review", "handled": "review", "site-reviews": "review", "updates": "updates",
        "refresh": "updates", "repositories": "updates", "visitors": "visitors", "stats": "visitors", "tools": "tools",
    }.items():
        html = tabs.render(
            nav_section="admin", admin=key, owner=True, admin_counts={"requests": 3},
            page="/discord/libraries", route_url=lambda _: "/discord/libraries/",
        )
        assert html.count('data-catalog-destination="admin-') == 5
        assert html.count('aria-current="page"') == 1
        active = html.split(f'data-catalog-destination="admin-{tab}"')[1].split(">")[0]
        assert 'aria-current="page"' in active and 'data-navbar-overflow="never"' in active
        assert 'Inbox <span class="tab-count">3</span>' in html


def test_contact_page_renders_and_accepts_feedback() -> None:
    from litestar.testing import TestClient
    from shelf.web.app import application

    with TestClient(app=application) as client:
        res = client.get("/contact")
        assert res.status_code == 200
        assert "Soheab_" in res.text
        assert "Send feedback" in res.text

        post_res = client.post(
            "/contact",
            headers={"Origin": "http://testserver.local"},
            data={
                "topic": "idea",
                "page_ref": "/features",
                "message": "Adding a quick filter for voice features would be helpful.",
            },
            follow_redirects=False,
        )
        assert post_res.status_code == 303
        assert "sent=true" in post_res.headers["location"]

        look = client.get("/settings/look")
        assert look.status_code == 200
        assert 'name="catalog-font"' in look.text
        assert 'name="catalog-font-size"' in look.text
        assert "@font-face" in look.text
        assert 'name="text-scale"' in look.text

        wn_res = client.get("/settings/features")
        assert wn_res.status_code == 200
        assert "A fresh layout, live search, and faster pages" in wn_res.text
        assert "wn-hero-preview" in wn_res.text
        assert "wn-bento-preview" in wn_res.text
        assert "wn-live-grid" in wn_res.text
        assert "wn-seg-mock--4" in wn_res.text
        assert "wn-perf-nav" in wn_res.text


def test_navbar_editor_offers_visibility_for_shelf_and_admin_tabs():
    templates = Environment(loader=FileSystemLoader(Path(__file__).parents[1] / "templates"))
    editor = templates.get_template("pages/settings/navbar.html.jinja2")
    html = "".join(editor.blocks["content"](editor.new_context({"owner": True})))
    for key in ("libraries", "addons-tab", "forks-tab", "languages", "admin-updates"):
        row = html.split(f'data-navbar-order-item="{key}"', 1)[1].split("</li>", 1)[0]
        assert 'value="hidden"' in row
        assert 'value="auto"' in row


async def test_repository_comparison_only_shows_public_listings(monkeypatch):
    from litestar.testing import AsyncTestClient

    from conftest import make_catalog, make_library
    from shelf.db.database import database
    from shelf.web.app import application

    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    catalog = make_catalog([
        make_library(101, "first/library"),
        make_library(102, "second/library"),
        make_library(103, "hidden/library"),
    ])
    catalog.excluded = [103]
    await database.save_catalog(catalog)

    async with AsyncTestClient(application) as client:
        response = await client.get("/compare", params={
            "repos": "FIRST/library, second/library, missing/library, hidden/library",
        })
        old = await client.get("/compare", params={"repo1": "first/library", "repo2": "second/library"})
        assert 'id="comparison-table"' not in old.text

    assert response.status_code == 200
    assert 'class="repository-compare__table"' in response.text
    assert '/library/first/library' in response.text
    assert '/library/second/library' in response.text
    assert '/library/hidden/library' not in response.text
    assert "No listing found for missing/library" in response.text


async def test_comparison_uses_tracked_discord_features(monkeypatch):
    from unittest.mock import AsyncMock

    from litestar.testing import AsyncTestClient

    from conftest import make_catalog, make_library
    from shelf.db.database import database
    from shelf.models.tracking import GlobalFeature, Status, TrackerLibrary
    from shelf.refresh.feature_tracking import _build_adoption, tracking
    from shelf.web.app import application

    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    await database.save_catalog(make_catalog([
        make_library(101, "first/library", features=["Old catalog tag"]),
        make_library(102, "second/library"),
    ]))
    adoption = _build_adoption([
        TrackerLibrary("First", "Python", Status.RELEASED, "https://github.com/first/library", "v2"),
    ])
    feature = GlobalFeature(
        key="tracked-example", title="Tracked feature", tracker_url="https://example.test/feature",
        adoption=adoption,
    )
    monkeypatch.setattr(tracking, "all_features", AsyncMock(return_value=([feature], True)))

    async with AsyncTestClient(application) as client:
        response = await client.get("/compare", params={"repos": "FIRST/library,second/library"})

    assert response.status_code == 200
    assert 'href="/features/tracked-example"' in response.text
    assert 'Released' in response.text
    assert "Not tracked" in response.text
    assert "Old catalog tag" not in response.text


def test_app_starts_in_a_fresh_process() -> None:
    """The other tests import modules in another order, which can hide a circular import."""
    import subprocess
    import sys

    subprocess.run([sys.executable, "-c", "import shelf.web.app"], cwd=Path(__file__).parents[1], check=True)
