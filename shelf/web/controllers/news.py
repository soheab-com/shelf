"""The Releases, Activity and New pages."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any
from urllib.parse import urlencode

from litestar import Controller, Request, get
from litestar.params import FromQuery
from litestar.response import Template

from shelf.catalog import news
from shelf.catalog.store import first_catalog_days
from shelf.refresh.feature_tracking import tracking
from shelf.web.controllers.common import (
    HEADERS,
    assessed_catalog,
    base_context,
    is_owner,
    scan_busy,
)

PAGE_SIZE = 40
# What each day shows before "Show more".
DAY_ROWS = 6
NEW_DAYS = 14
NEW_ROWS = 12
SECTIONS = ("releases", "activity", "catalog")


class NewsController(Controller):
    path = "/news"

    @get("/", name="catalog-news", cache=False)
    async def news(
        self,
        request: Request,
        section: FromQuery[str] = "releases",
        language: FromQuery[str] = "",
        p: FromQuery[str] = "",
    ) -> Template:
        owner = is_owner(request)
        section = section if section in SECTIONS else "releases"
        catalog, every = await assessed_catalog()
        excluded = set(catalog.excluded)
        rows = [row for row in every if row["id"] not in excluded]
        today = datetime.now(UTC).date()
        page = int(p) if p.isascii() and p.isdigit() and len(p) < 6 else 1

        if section == "releases":
            listed = news.released(rows)
        elif section == "activity":
            changes = await tracking.changes_since((today - timedelta(days=news.ACTIVITY_DAYS - 1)).isoformat())
            days = news.activity(rows, changes, today)
            # Each library once, on however many days it was active.
            listed = list({item["row"]["id"]: item["row"] for _, items in days for item in items}.values())
        else:
            days = news.additions(catalog, rows, await first_catalog_days())[:NEW_DAYS]
            listed = [row for _, items in days for row in items]
        languages = news.languages(listed)
        language = next((name for name, _ in languages if name.casefold() == language.casefold()), "")

        def news_url(**changes: str | int) -> str:
            query = {"section": "" if section == "releases" else section, "language": language} | changes
            encoded = urlencode({key: value for key, value in query.items() if value})
            return request.app.route_reverse("catalog-news").rstrip("/") + (f"?{encoded}" if encoded else "")

        context: dict[str, Any] = {}
        if section == "releases":
            listed = [row for row in listed if not language or row["language"] == language]
            pages = max(1, -(-len(listed) // PAGE_SIZE))
            page = min(max(page, 1), pages)
            shown = listed[(page - 1) * PAGE_SIZE:page * PAGE_SIZE]
            shipped = news.shipped_features(await tracking.changes_since())
            context = {
                "periods": news.periods(shown, today),
                "page_number": page,
                "pages": pages,
                "features_in": {row["id"]: news.features_in(row, shipped) for row in shown},
                "is_major": news.is_major,
            }
        else:
            def matches(item: dict[str, Any]) -> bool:
                return not language or item.get("row", item)["language"] == language

            context = {
                "days": [(day, kept) for day, items in days if (kept := [item for item in items if matches(item)])],
                "removals": news.removals(catalog) if section == "catalog" else [],
                "day_rows": DAY_ROWS if section == "activity" else NEW_ROWS,
            }
        return Template(
            template_name="pages/news.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="news",
                    catalog=catalog,
                    owner=owner,
                    busy=scan_busy(owner),
                    settings="news",
                ),
                **context,
                "news_section": section,
                "news_url": news_url,
                "news_language": language,
                "news_languages": languages,
            },
        )
