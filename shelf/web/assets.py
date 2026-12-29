"""Built CSS, JS and images under content-hashed names, so browsers can keep them for a year.

At startup every file in `FILES` is copied to `<site>/assets/<stem>.<hash><suffix>`, with a Brotli
copy for text. Caddy serves that folder directly. Older builds' files are removed.
"""

from __future__ import annotations

import hashlib
import os
import secrets
from functools import cache

import brotli
from markupsafe import Markup

from shelf import config
from shelf.paths import STATIC
from shelf.web.pages import SITE

# How each design draws the icons and the logo. The page itself has the default ones.
ICON_SETS = {style: f"/js/icons-{style}.js" for style in ("default", "material", "glass", "discord", "server", "burgundy")}
FILES = (
    "/css/base.css", "/css/designs.css", "/css/server.css", "/css/ui.css", "/css/site-review.css", "/css/catalog.css", "/css/library.css",
    "/css/library-cards.css", "/css/settings.css",
    "/css/news.css", "/css/features.css", "/css/about.css", "/css/tour.css", "/css/scenes.css", "/css/admin.css",
    "/js/main.js", "/js/glass-navbar.js", *ICON_SETS.values(), "/favicon.svg", "/shelf-banner.png",
    "/shelf-banner.webp", "/shelf-banner.svg", "/shelf-logo.png",
    "/whats-new/film.mp4", "/whats-new/film.webp",
    *(f"/experiment/server-{size}.{kind}" for size in ("wide", "phone") for kind in ("mp4", "webp")),
    *(f"/whats-new/{page}-{side}.webp" for page in ("home", "library", "health") for side in ("before", "after")),
)
FONTS = (
    "/fonts/roboto-flex.woff2",
    "/fonts/figtree-latin.woff2", "/fonts/figtree-latin-ext.woff2",
    "/fonts/cabin-latin.woff2", "/fonts/cabin-latin-ext.woff2",
    "/fonts/young-serif-latin.woff2", "/fonts/young-serif-latin-ext.woff2",
    "/fonts/dm-sans-latin.woff2", "/fonts/dm-sans-latin-ext.woff2",
    "/fonts/inter-latin.woff2", "/fonts/inter-latin-ext.woff2",
    "/fonts/manrope-latin.woff2", "/fonts/manrope-latin-ext.woff2",
    "/fonts/nunito-latin.woff2", "/fonts/nunito-latin-ext.woff2",
    "/fonts/plus-jakarta-sans-latin.woff2", "/fonts/plus-jakarta-sans-latin-ext.woff2",
    "/fonts/atkinson-hyperlegible-next-latin.woff2", "/fonts/atkinson-hyperlegible-next-latin-ext.woff2",
    "/fonts/saira-latin.woff2", "/fonts/saira-latin-ext.woff2", "/fonts/saira-vietnamese.woff2",
)
# Link previews point at these, so their addresses stay the same across builds.
STABLE = ("/shelf-banner.png", "/shelf-banner.webp")
TEXT = frozenset({".css", ".js", ".svg"})
FOLDER = SITE / "assets"

_urls: dict[str, str] = {}


def _put(name: str, data: bytes) -> None:
    target = FOLDER / name
    if target.exists() and target.stat().st_size == len(data) and target.read_bytes() == data:
        return
    temporary = FOLDER / f".{name}.{secrets.token_hex(4)}"
    temporary.write_bytes(data)
    os.replace(temporary, target)


def publish() -> None:
    FOLDER.mkdir(parents=True, exist_ok=True)
    prefix = config.url_prefix()
    keep: set[str] = set()
    files = FILES + FONTS
    for path in files:
        source = STATIC / path.lstrip("/")
        body = source.read_bytes()
        name = f"{source.stem}.{hashlib.sha256(body).hexdigest()[:12]}{source.suffix}"
        names = [name, *([source.name] if path in STABLE else [])]
        for each in names:
            keep.add(each)
            compressed = source.suffix in TEXT
            if compressed:
                keep.add(each + ".br")
            # A hashed name that exists already holds exactly this content.
            if each == name and (FOLDER / name).exists() and (not compressed or (FOLDER / (name + ".br")).exists()):
                continue
            _put(each, body)
            if compressed:
                _put(each + ".br", brotli.compress(body, mode=brotli.MODE_TEXT, quality=11))
        _urls[path] = f"{prefix}/assets/{name}"
    for stale in FOLDER.iterdir():
        if stale.name not in keep:
            stale.unlink(missing_ok=True)


def url(path: str) -> str:
    return _urls[path]


@cache
def icon_sets() -> dict[str, str]:
    return {style: url(path) for style, path in ICON_SETS.items()}


@cache
def build_id() -> str:
    """Changes with any file above. An open tab compares it before it swaps in a page from the server."""
    return hashlib.sha256("".join(_urls.values()).encode()).hexdigest()[:12]


@cache
def inline_script(name: str) -> Markup:
    """A script that goes into the page itself, because it has to run before anything is drawn."""
    return Markup((STATIC / "js" / "inline" / f"{name}.js").read_text(encoding="utf-8").strip())
