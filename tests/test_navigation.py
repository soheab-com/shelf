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
