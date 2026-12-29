"""Opt-in account preferences. Only presentation choices may leave the browser."""

import json
import re
import secrets
from typing import Literal

import msgspec
from litestar import Request
from litestar.exceptions import HTTPException, NotAuthorizedException, ValidationException

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web import feedback, oauth

CHOICES = {
    "discord-libraries-mode": "light dark device",
    "discord-libraries-accent": "#5865f2 #3ba55d #eb459e #ed4245 #00a8fc #9b84ff",
    "catalog-style": "default material glass discord server classic matte nord solarized rose-pine midnight burgundy",
    "catalog-material": "iris lagoon berry citrus ocean forest crimson amber slate custom",
    "catalog-discord-theme": "default ash onyx mint-apple citrus-sherbert retro-raincloud hanami sunrise cotton-candy lofi-vibes desert-khaki sunset chroma-glow forest crimson-moon midnight-blurple mars dusk under-the-sea retro-storm neon-nights strawberry-lemonade aurora sepia blurple-twilight",
    "catalog-server-recent": "on off",
    "catalog-server-members": "on off",
    "catalog-style-gradient": "on off",
    "catalog-flat": "on off",
    "catalog-font": "dm-sans inter manrope nunito plus-jakarta-sans atkinson-hyperlegible-next saira system serif",
    "catalog-font-size": "tiny extra-small small large extra-large",
    "catalog-corners": "square sharp round extra",
    "catalog-borders": "off subtle crisp bold accent",
    "catalog-shadow": "off soft strong",
    "catalog-color-accents": "on off",
    "catalog-navbar-position": "top bottom left right",
    "catalog-activity-tab": "issues pulls commits stars changes",
    "catalog-navbar-sticky": "on off",
    "catalog-news-teaser": "on collapsed off",
    "catalog-home-books": "on off",
    "catalog-start-tab": "home overview libraries addons forks languages",
    "catalog-remember-scroll": "on off",
    "catalog-remember-tabs": "on off",
    "catalog-one-search": "off home everywhere",
    "catalog-search-bar": "on off",
    "catalog-result-view": "cards list strips tiles",
    "catalog-grid-columns": "auto 1 2 3 4",
    "catalog-card-review-style": "compact stars count off",
    "catalog-card-banner-placement": "top-right above background",
    "catalog-banner-size": "small medium large",
    **{f"catalog-health-{key}": "on off" for key in (
        "icon", "score", "notice", "card", "tab", "stats", "history", "outlook", "refresh",
        "reasons", "alternatives", "breakdown", "sorting",
    )},
    **{key: "on off" for key in (
        "catalog-glass-holographic", "catalog-glass-soft-blur", "catalog-glass-flat-panels", "catalog-material-neutral-surfaces",
        "catalog-material-compact-header", "catalog-section-navbar-bottom", "catalog-touch-zoom",
        "catalog-hints", "catalog-motion", "catalog-motion-pages", "catalog-motion-shared", "catalog-motion-sheets",
        "catalog-motion-highlights", "catalog-motion-press", "catalog-motion-books", "catalog-motion-design",
    )},
    "catalog-health-score-style": "round minimal",
    "catalog-card-preview": "collapsed open",
    **{f"catalog-card-{key}": "on off" for key in (
        "avatar", "banner", "repository", "description", "language", "language-icon",
        "relationship", "archived", "stars", "forks", "activity", "compact", "favorites",
    )},
}
BARS = {
    "catalog-presets": "libraries addons-tab forks-tab languages",
    "catalog-links": "library-news discord-features",
    "news-tabs": "news-releases news-activity news-catalog",
    "library-bar": "overview health features community issues-and-pulls packages addons forks",
    "activity-tabs": "activity-issues activity-pulls activity-commits activity-stars activity-changes",
}
# Free-form values that still have a fixed shape.
PATTERNS = {
    "catalog-glass": re.compile(r"100|[0-9]{1,2}|clear|opaque"),
    "catalog-custom": re.compile(r"#[0-9a-fA-F]{6}"),
}
ORDERS = {f"catalog-navbar-order-{bar}": items.split() for bar, items in BARS.items()}
for bar, items in BARS.items():
    for item in items.split():
        CHOICES[f"catalog-navbar-placement-{bar}-{item}"] = "auto hidden bar more" if bar == "library-bar" else "auto hidden"


class Change(msgspec.Struct, forbid_unknown_fields=True):
    action: Literal["enable", "update", "disable"]
    version: str
    values: dict[str, str | None]


async def account_key(request: Request) -> str | None:
    native = await oauth.current_identity(request)
    if native:
        return native.author_id
    identity, _ = await feedback.page_identity(request)
    return identity[0] if identity else None


def disabled_version(account: str) -> str:
    return oauth.digest("preferences:" + account)


async def context(request: Request, *, include_recent: bool = False) -> dict | None:
    key = await account_key(request)
    if not key:
        return None
    async with database.suggestions_connection() as conn:
        row = await conn.fetchone("SELECT version, settings FROM account_preferences WHERE account = ?", (key,))
        lists = await conn.fetchall(
            "SELECT kind, version, repositories FROM account_repositories WHERE account = ?", (key,),
        )
    activity = {}
    if lists:
        catalog = await snapshot()
        excluded = set(catalog.excluded)
        for saved in lists:
            kind = saved["kind"]
            entry = {"version": saved["version"]}
            if kind == "comparison" or include_recent:
                entry["items"] = [
                    catalog.libraries[item].repository for item in json.loads(saved["repositories"])
                    if item in catalog.libraries and item not in excluded
                ]
            activity[kind] = entry
    return {
        "activity": activity,
        "inactiveVersion": disabled_version(key),
        "version": row["version"] if row else disabled_version(key),
        "values": json.loads(row["settings"]) if row else None,
        "keys": [*CHOICES, *PATTERNS, *ORDERS],
    }


def valid(key: str, value: str | None) -> bool:
    if key in CHOICES:
        return value is None or value in CHOICES[key].split()
    if key in PATTERNS:
        return value is None or PATTERNS[key].fullmatch(value) is not None
    if key not in ORDERS:
        return False
    if value is None:
        return True
    try:
        order = json.loads(value)
    except (ValueError, RecursionError):
        return False
    return (isinstance(order, list) and all(isinstance(item, str) for item in order)
            and sorted(order) == sorted(ORDERS[key]))


async def change(request: Request, data: Change) -> None:
    account = await account_key(request)
    if not account:
        raise NotAuthorizedException()
    async with database.suggestions_transaction(immediate=True) as conn:
        row = await conn.fetchone("SELECT version, settings FROM account_preferences WHERE account = ?", (account,))
        version = row["version"] if row else disabled_version(account)
        # A stale tab must never enable sync again or update a different account.
        if data.version != version or (data.action == "enable") != (row is None):
            raise HTTPException(status_code=409, detail="Reload to see your current sync settings.")
        if data.action == "disable":
            await conn.execute("DELETE FROM account_preferences WHERE account = ?", (account,))
            return
        values = json.loads(row["settings"]) if row else {}
        for key, value in data.values.items():
            if not valid(key, value):
                if data.action == "enable" and (key in CHOICES or key in ORDERS):
                    continue  # Ignore obsolete values left by older browsers.
                raise ValidationException(detail="Invalid preference")
            if value is None:
                values.pop(key, None)
            else:
                values[key] = json.dumps(json.loads(value)) if key in ORDERS else value
        await conn.execute(
            "INSERT INTO account_preferences(account, version, settings) VALUES (?, ?, ?) "
            "ON CONFLICT(account) DO UPDATE SET settings = excluded.settings",
            (account, secrets.token_urlsafe(24), json.dumps(values)),
        )
