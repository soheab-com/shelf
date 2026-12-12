from functools import partial
from pathlib import Path

import pytest
from jinja2 import Environment, FileSystemLoader
from litestar import Litestar, Router, get

from discord_libraries.controllers.common import route_url


@pytest.mark.parametrize("mount", ["/", "/discord/libraries"])
def test_home_link_uses_catalog_route(mount: str) -> None:
    @get("/", name="catalog-home")
    async def home() -> str:
        return "Catalog"

    app = Litestar([Router(path=mount, route_handlers=[home])])
    templates = Environment(
        loader=FileSystemLoader(Path(__file__).parents[1] / "templates")
    )
    html = templates.get_template("components/navbar.html.jinja2").render(
        nav_section="settings",
        settings="look",
        page=mount.rstrip("/"),
        route_url=partial(route_url, app),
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
