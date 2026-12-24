"""About page controller."""

from __future__ import annotations

from typing import Literal

from litestar import Controller, Request, get
from litestar.response import Template

from shelf.catalog import intent_search, understanding
from shelf.web.controllers.common import (
    alphabetical,
    HEADERS,
    about_context,
    assessed_catalog,
    base_context,
    is_owner,
    scan_busy,
)


Tab = Literal["overview", "search", "finding", "reading", "health", "updates", "privacy", "patterns"]
TABS: dict[str, tuple[str, str, str]] = {
    # key: (label, icon, subtitle)
    "overview": ("Overview", "info", "What’s on Shelf and where its coverage ends."),
    "search": ("Search", "search", "How searching and describing work."),
    "finding": ("Finding", "binoculars", "How libraries, add-ons and forks are found and sorted."),
    "reading": ("Reading", "code", "What Shelf reads from each repository."),
    "health": ("Health", "heart-pulse", "How health, stars and activity are worked out."),
    "updates": ("Updates", "refresh-cw", "When things are refreshed, and how to ask for it."),
    "privacy": ("Privacy", "shield", "What's counted about visitors, and what isn't."),
    "patterns": ("Patterns", "list-filter", "The exact patterns the scanner uses."),
}
# Sections that used to be anchors on one long page, and the tab that has them now.
ANCHOR_TABS = {"about-what": "", "about-limits": "", "about-search": "search", "about-describe": "search", "about-ai": "search", "about-find": "finding", "about-addons": "finding", "about-check": "reading", "about-versions": "reading", "about-packages": "reading", "about-people": "reading", "about-health": "health", "about-activity": "health", "about-updates": "updates", "about-news": "updates", "about-edits": "updates", "about-patterns": "patterns", "about-privacy": "privacy", "refreshing": "updates"}


class AboutController(Controller):
    path = "/about"

    @get("/", name="catalog-about")
    async def page(self, request: Request) -> Template:
        return await self.tab_page(request, "overview")

    @get("/{tab:str}", name="catalog-about-tab")
    async def tab(self, request: Request, tab: Tab) -> Template:
        return await self.tab_page(request, tab)

    @staticmethod
    async def tab_page(request: Request, tab: Tab) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        catalog, all_rows = await assessed_catalog()
        excluded_ids = set(catalog.excluded)
        rows = [row for row in all_rows if row["id"] not in excluded_ids]
        languages = sorted({row["language"] for row in rows}, key=alphabetical)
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
                "tab": tab,
                "about_tabs": TABS,
                "tab_titles": {key: value[2] for key, value in TABS.items()},
                "anchor_tabs": ANCHOR_TABS,
                "describing": {
                    "concepts": [(words.split(), related.split()) for words, related in intent_search.CONCEPTS],
                    "related": round(100 * intent_search.RELATED),
                    "weak": round(100 * intent_search.WEAK),
                    "meant": round(100 * intent_search.MEANT),
                    "language": f"{intent_search.SAME_LANGUAGE:g}",
                    "sure": round(100 * understanding.SURE),
                    "most": understanding.MOST_TOPICS,
                    "topics": [(label, question) for label, question, _ in understanding.TOPICS.values()],
                },
            },
        )
