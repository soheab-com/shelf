"""Settings pages controller."""

from __future__ import annotations

from litestar import Controller, Request, get, post
from litestar.exceptions import ValidationException
from msgspec import Struct
from litestar.response import Redirect, Template

from shelf.web import usage, visits
from shelf.web.controllers import share
from shelf.web.presets import GROUPS, LEVELS
from shelf.web.controllers.common import (
    HEADERS,
    assessed_catalog,
    base_context,
    is_owner,
    scan_busy,
    tour_library_for,
    tour_examples,
    tour_people_library_for,
)

CARD_PREFERENCES = (
    ("avatar", "Library icon"),
    ("banner", "Repository banner"),
    ("repository", "Repository name"),
    ("description", "Description"),
    ("language", "Language label"),
    ("language-icon", "Language icon"),
    ("relationship", "Fork and add-on labels"),
    ("archived", "Archived label"),
    ("stars", "Stars"),
    ("forks", "Fork count"),
    ("activity", "Last activity"),
)


class ThemeApplication(Struct):
    theme: str


class SettingsController(Controller):
    path = "/settings"

    @get("/", name="settings-root")
    async def root(self, request: Request) -> Redirect:
        return Redirect(
            request.app.route_reverse("settings-look"), status_code=302, headers=HEADERS
        )

    @post("/look/applied", name="settings-theme-applied", status_code=204, request_max_body_size=128)
    async def theme_applied(self, request: Request, data: ThemeApplication) -> None:
        if data.theme not in visits.THEMES:
            raise ValidationException("Unknown theme")
        if request.cookies.get("catalog-health-views") != "off":
            await visits.record_theme(data.theme)

    @post("/used", name="settings-used", status_code=204, request_max_body_size=16_384)
    async def used(self, request: Request, data: dict[str, str]) -> None:
        """Once a day from each browser: the settings that aren't the default."""
        if usage.counts(request):
            await usage.record_settings(data)

    @get("/presets", name="settings-presets")
    async def presets(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        return Template(
            template_name="pages/settings/presets.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(request, nav_section="settings", owner=owner, busy=busy, settings="presets"),
                "groups": GROUPS,
                "levels": LEVELS,
            },
        )

    @get("/look", name="settings-look")
    async def look(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        return Template(
            template_name="pages/settings/look.html.jinja2",
            headers=HEADERS,
            context=await base_context(
                request,
                nav_section="settings",
                owner=owner,
                busy=busy,
                settings="look",
            ),
        )

    @get("/cards", name="settings-cards")
    async def cards(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        catalog, all_rows = await assessed_catalog()
        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in all_rows if row["id"] not in excluded_ids]
        by_repository = {row["repository"].casefold(): row for row in active_rows}
        card_examples = {}
        for row in sorted(
            active_rows,
            key=lambda item: (
                bool(item["banner"]),
                bool(item["fork"] and item["archived"]),
                item["stars"],
            ),
            reverse=True,
        ):
            kind = "fork" if row["fork"] else "addon" if row["parents"] else "library"
            card_examples.setdefault(kind, row)
        return Template(
            template_name="pages/settings/cards.html.jinja2",
            headers=HEADERS,
            context={
                **await base_context(
                    request,
                    nav_section="settings",
                    catalog=catalog,
                    owner=owner,
                    busy=busy,
                    settings="cards",
                ),
                "card_examples": card_examples,
                "card_preferences": CARD_PREFERENCES,
                "by_repository": by_repository,
            },
        )

    @get("/health", name="settings-health")
    async def health(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        return Template(
            template_name="pages/settings/health.html.jinja2",
            headers=HEADERS,
            context=await base_context(
                request,
                nav_section="settings",
                owner=owner,
                busy=busy,
                settings="health",
            ),
        )

    @get("/features", name="settings-features")
    async def features(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        catalog, all_rows = await assessed_catalog()
        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in all_rows if row["id"] not in excluded_ids]
        return Template(
            template_name="pages/settings/features.html.jinja2",
            headers={**HEADERS, "Cache-Control": "no-store"},
            context={
                **await base_context(
                    request,
                    nav_section="settings",
                    catalog=catalog,
                    owner=owner,
                    busy=busy,
                    settings="features",
                ),
                "tour_people_library": tour_people_library_for(active_rows),
                "tour_library": tour_library_for(active_rows),
                **tour_examples(active_rows),
            },
        )

    @get("/navbar", name="settings-navbar")
    async def navbar(self, request: Request) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        return Template(
            template_name="pages/settings/navbar.html.jinja2",
            headers=HEADERS,
            context=await base_context(
                request,
                nav_section="settings",
                owner=owner,
                busy=busy,
                settings="navbar",
            ),
        )

    @get("/embeds", name="settings-embeds")
    async def embeds(self, request: Request) -> Template:
        return await self._sharing(request, "embeds")

    @get("/images", name="settings-images")
    async def images(self, request: Request) -> Template:
        return await self._sharing(request, "images")

    async def _sharing(self, request: Request, kind: str) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        context = await base_context(request, nav_section="settings", owner=owner, busy=busy, settings=kind)
        return Template(
            template_name="pages/settings/sharing.html.jinja2",
            headers=HEADERS,
            context=context | await share.panel(request, kind),
        )
