"""Library news page controller (releases, activity, new/removed)."""

from __future__ import annotations

from litestar import Controller, Request, get
from litestar.params import FromQuery
from litestar.response import Template

from shelf.catalog.store import first_catalog_days
from shelf.web.controllers.common import (
    HEADERS,
    assessed_catalog,
    base_context,
    is_owner,
    news_feed,
    scan_busy,
)


class NewsController(Controller):
    path = "/news"

    @get("/", name="catalog-news", cache=False)
    async def news(
        self, request: Request, section: FromQuery[str] = "releases"
    ) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        news_section = (
            section if section in ("releases", "activity", "catalog") else "releases"
        )
        catalog, rows = await assessed_catalog()
        first_days = await first_catalog_days() if news_section == "catalog" else {}
        excluded_ids = set(catalog.excluded)
        return Template(
            template_name="pages/news.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="news",
                    catalog=catalog,
                    owner=owner,
                    busy=busy,
                    settings="news",
                ),
                "news": news_feed(catalog, list(rows), excluded_ids, first_days),
                "news_section": news_section,
            },
        )
