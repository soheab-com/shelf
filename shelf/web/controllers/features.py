"""Shelf-wide Discord features page: every tracked feature and how far libraries have got."""

from __future__ import annotations

import re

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

_CODE_BLOCK_RE = re.compile(
    r'<details class="feature-code"><summary>Code sample</summary>\s*(.*?)</details>\s*',
    re.DOTALL,
)


def render_feature_markdown(text: str | None) -> Markup | None:
    return Markup(FEATURE_MARKDOWN.render(text)) if text and text.strip() else None


def split_feature_markdown(text: str | None) -> tuple[Markup | None, list[Markup]]:
    if not text or not text.strip():
        return None, []
    rendered = FEATURE_MARKDOWN.render(text)
    codes = [Markup(m.group(1).strip()) for m in _CODE_BLOCK_RE.finditer(rendered) if m.group(1).strip()]
    prose = _CODE_BLOCK_RE.sub("", rendered).strip()
    return (Markup(prose) if prose else None), codes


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
            "split_feature_markdown": split_feature_markdown,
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
        from_id_raw = request.query_params.get("from", "")
        from_library = None
        if from_id_raw.isdecimal() and len(from_id_raw) <= 16:
            catalog = context["catalog"]
            candidate = catalog.libraries.get(int(from_id_raw))
            if candidate and candidate.id not in catalog.excluded:
                from_library = candidate
        return Template(
            "pages/feature.html.jinja2",
            headers=HEADERS,
            context={**context, "item": item, "from_library": from_library},
        )
