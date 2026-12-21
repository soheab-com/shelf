"""Built CSS, JS and images under content-hashed names, so browsers can keep them for a year.

At startup every file in `FILES` is copied to `<site>/assets/<stem>.<hash><suffix>`, with a Brotli
copy for text. Caddy serves that folder directly. Older builds' files are removed.
"""

from __future__ import annotations

import hashlib
import os
import secrets

import brotli

from shelf import config
from shelf.paths import STATIC
from shelf.web.pages import SITE

FILES = (
    "/css/base.css", "/css/designs.css", "/css/ui.css", "/css/site-review.css", "/css/catalog.css", "/css/library.css", "/css/settings.css",
    "/css/news.css", "/css/features.css", "/css/about.css", "/css/tour.css", "/css/bottom-sheet.css",
    "/css/sharing.css", "/js/discord-library-catalog.js", "/js/feature-sheet.js", "/favicon.svg", "/shelf-banner.png",
    "/shelf-banner.webp", "/shelf-banner.svg", "/shelf-logo.png",
)
FONTS = (
    "/fonts/roboto-flex.woff2",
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
