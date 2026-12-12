"""Shelf-wide Discord features page: every tracked feature and how far libraries have got."""

from __future__ import annotations

from litestar import Controller, Request, get
from litestar.exceptions import NotFoundException
from litestar.params import FromPath, FromQuery
from litestar.response import Template
from markupsafe import Markup

from shelf.refresh.feature_tracking import tracking
from shelf.web.controllers.common import (
    HEADERS,
    assessed_catalog,
    base_context,
    is_owner,
    scan_busy,
)
from shelf.web.controllers.library import FEATURE_MARKDOWN


def render_feature_markdown(text: str | None) -> Markup | None:
    return Markup(FEATURE_MARKDOWN.render(text)) if text and text.strip() else None


class FeaturesController(Controller):
    path = "/features"

    async def _context(self, request: Request) -> dict:
        owner = is_owner(request)
        catalog, rows = await assessed_catalog()
        excluded = set(catalog.excluded)
        features, initialized = await tracking.all_features()
        return {
            **await base_context(
                request, nav_section="features", catalog=catalog,
                owner=owner, busy=scan_busy(owner),
            ),
            "features": features,
            "tracking_initialized": initialized,
            "by_repository": {
                row["repository"].casefold(): row for row in rows if row["id"] not in excluded
            },
            "render_feature_markdown": render_feature_markdown,
        }

    @get("/", name="catalog-features", cache=False)
    async def index(
        self, request: Request, category: FromQuery[str] = ""
    ) -> Template:
        context = await self._context(request)
        features = context["features"]
        categories = sorted({item.category for item in features if item.category})
        shown = [item for item in features if not category or item.category == category]
        return Template(
            "pages/features.html.jinja2",
            headers=HEADERS,
            context={
                **context,
                "categories": categories,
                "category": category if category in categories else "",
                "shown_features": shown if category in categories else features,
            },
        )

    @get("/{feature_key:str}", name="catalog-feature", cache=False)
    async def detail(self, request: Request, feature_key: FromPath[str]) -> Template:
        context = await self._context(request)
        item = next((f for f in context["features"] if f.key == feature_key), None)
        if item is None:
            raise NotFoundException("Feature not found.")
        return Template(
            "pages/feature.html.jinja2",
            headers=HEADERS,
            context={**context, "item": item},
        )
