"""Shelf's public summary (counts, top libraries, feature adoption), built once per catalog revision.

soheab.com's home card reads it as JSON; Shelf's own link previews use it for live descriptions.
"""

from __future__ import annotations

from typing import Any

import msgspec
from litestar import Litestar

from shelf.catalog.store import versioned_snapshot
from shelf.models import Library
from shelf.refresh.feature_tracking import tracking
from shelf import config

_cache: tuple[str, dict[str, Any], bytes] = ("", {}, b"")


async def _entry(app: Litestar) -> tuple[str, dict[str, Any], bytes]:
    global _cache
    revision, _ = await versioned_snapshot()
    if _cache[0] != revision:
        data = await _build(app)
        _cache = (revision, data, msgspec.json.encode(data))
    return _cache


async def current(app: Litestar) -> dict[str, Any]:
    return (await _entry(app))[1]


async def encoded(app: Litestar) -> bytes:
    return (await _entry(app))[2]


async def _build(app: Litestar) -> dict[str, Any]:
    prefix = config.url_prefix()
    _, catalog = await versioned_snapshot()
    excluded = set(catalog.excluded)
    active = [lib for key, lib in catalog.libraries.items() if key not in excluded]
    wrappers = [lib for lib in active if not lib.parents]
    originals = [lib for lib in wrappers if not lib.fork]
    addons = [lib for lib in active if lib.parents and not lib.fork]

    def card(lib: Library) -> dict[str, Any]:
        return {
            "id": lib.id,
            "href": f"{prefix}/library/{lib.repository}",
            "name": lib.name,
            "language": lib.language,
            "stars": lib.stars,
            "avatar": lib.avatar,
            "pushed": lib.pushed,
            "release": lib.release,
            "parents": [parent.split("/")[-1] for parent in lib.parents][:2],
        }

    by_stars = lambda libs: sorted(libs, key=lambda lib: lib.stars, reverse=True)
    languages: dict[str, int] = {}
    for lib in originals:
        languages[lib.language] = languages.get(lib.language, 0) + 1
    popular = [
        name
        for name, count in sorted(languages.items(), key=lambda item: -item[1])
        if count >= 4
    ][:8]
    features, _ = await tracking.all_features()
    latest = max(
        (lib for lib in wrappers if lib.release and lib.released),
        key=lambda lib: lib.released,
        default=None,
    )
    return {
        "features": [
            {
                "key": item.key,
                "title": item.title,
                "released": item.adoption.released_count,
                "total": item.adoption.total_libraries,
                "active": item.adoption.active_count - item.adoption.released_count,
            }
            for item in features
            if item.adoption and item.adoption.total_libraries
        ],
        "latest_release": {"name": latest.name, "release": latest.release, "released": latest.released}
        if latest
        else None,
        "wrappers": len(wrappers),
        "addons": sum(1 for lib in active if lib.parents),
        "forks": sum(1 for lib in active if lib.fork),
        "languages": len({lib.language for lib in wrappers}),
        "updated": catalog.updated,
        "top": [card(lib) for lib in by_stars(originals)[:8]],
        "active": [
            card(lib)
            for lib in sorted(
                (lib for lib in originals if lib.stars >= 20),
                key=lambda lib: lib.pushed,
                reverse=True,
            )[:8]
        ],
        "addons_top": [card(lib) for lib in by_stars(addons)[:8]],
        "by_language": {
            name: [
                card(lib)
                for lib in by_stars(
                    lib for lib in originals if lib.language == name
                )[:6]
            ]
            for name in popular
        },
    }
