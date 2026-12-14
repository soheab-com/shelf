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


def test_admin_navbar_keeps_active_tab_and_request_count() -> None:
    templates = Environment(loader=FileSystemLoader(Path(__file__).parents[1] / "templates"))
    navbar = templates.get_template("components/navbar.html.jinja2")
    for key in ("overview", "refresh", "review", "site-reviews", "visitors", "updates", "stats", "tools"):
        html = navbar.render(
            nav_section="admin", admin=key, owner=True, admin_counts={"requests": 3},
            page="/discord/libraries", route_url=lambda _: "/discord/libraries/",
        )
        assert html.count('data-catalog-destination="admin-') == 8
        assert html.count('aria-current="page"') == 1
        active = html.split(f'data-catalog-destination="admin-{key}"')[1].split(">")[0]
        assert 'aria-current="page"' in active and 'data-navbar-overflow="never"' in active
        assert 'Requests <span class="tab-count">3</span>' in html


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
        assert 'id="catalog-settings-font"' in look.text
        assert 'id="catalog-settings-font-size"' in look.text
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
