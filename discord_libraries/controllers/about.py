"""About page controller."""

from __future__ import annotations

from litestar import Controller, Request, get
from litestar.response import Template

from .common import (
    HEADERS,
    about_context,
    assessed_catalog,
    base_context,
    is_owner,
    scan_busy,
)


class AboutController(Controller):
    path = "/about"

    @get("/", name="catalog-about")
    async def page(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        catalog, all_rows = await assessed_catalog()
        excluded_ids = set(catalog.excluded)
        rows = [row for row in all_rows if row["id"] not in excluded_ids]
        languages = sorted({row["language"] for row in rows}, key=str.casefold)
        wrapper_count = sum(not row["parents"] for row in rows)
        return Template(
            template_name="pages/about.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="about",
                    catalog=catalog,
                    owner=owner,
                    busy=busy,
                    settings="about",
                ),
                "about": about_context(catalog),
                "wrapper_count": wrapper_count,
                "addon_count": len(rows) - wrapper_count,
                "fork_count": sum(row["fork"] for row in rows),
                "zip_languages": [(value, value) for value in languages],
            },
        )
