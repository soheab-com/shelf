"""Link-preview tags for Shelf's pages: Open Graph fields and Discord's component embed."""

from __future__ import annotations

from html import escape
from typing import Any
from urllib.parse import unquote, urlencode

import msgspec
from markupsafe import Markup

from shelf import config
from shelf.web.share.components import FORMATS, button, make_embed, text

PNG = "/share-image"
BANNER_PATH = "/assets/shelf-banner.png"
HOME_TITLE = "Shelf · Discord libraries, tracked properly"

# Previews for Shelf's other pages: (path, title, description), most specific first. An empty
# title means the page's own (feature pages).
PAGES: tuple[tuple[str, str, str], ...] = (
    ("/features/", "", "How many Discord libraries support {name}, and which ones are still working on it."),
    ("/features", "Discord features · Shelf", "Every new Discord feature and which libraries support it."),
    ("/favorites", "Favorites · Shelf", "Save Discord libraries, add-ons and forks to find them again on any device."),
    ("/news", "Releases · Shelf", "The newest releases from Discord libraries, add-ons and forks."),
    ("/about", "About Shelf", "How Shelf finds, reads and updates Discord libraries."),
    ("/suggest", "Suggest a library · Shelf", "Know a Discord library Shelf is missing? Suggest it."),
    ("/support", "Do you use Shelf?", "One tap helps decide what’s next for Shelf. See how many people use it."),
    ("/review", "Review Shelf", "Tell us what would make Shelf better for you."),
)


def origin() -> str:
    return config.get("ORIGIN", "https://shelf.soheab.com").rstrip("/")


def fields(title: str, description: str, url: str, image: str = "") -> dict[str, str]:
    result = {"site_name": "Shelf", "title": title, "description": description, "url": url, "type": "website"}
    if image:
        result |= {"image": image, "image:alt": title}
        if image == origin() + BANNER_PATH:
            result |= {"image:width": "2400", "image:height": "1260"}
        elif image.startswith(origin() + PNG):
            result |= {"image:width": "1200", "image:height": "630"}
    return result


def library_path(row: dict[str, Any], design: str | None = None) -> str:
    return row["href"] + ("?" + urlencode({"format": design}) if design in FORMATS else "")


def _live(path: str, name: str, summary: dict[str, Any]) -> str | None:
    """A description with live numbers from the summary, or None."""
    features = summary.get("features") or []
    if path == "/features" and features:
        best = max(features, key=lambda item: item["released"] / item["total"])
        total = max(item["total"] for item in features)
        return (
            f"{len(features)} new Discord features tracked across {total} libraries. "
            f"{best['title']} leads with {best['released']} of {best['total']} released."
        )
    if path.startswith("/features/"):
        key = unquote(path.removeprefix("/features/"))
        if item := next((item for item in features if item["key"] == key), None):
            sentence = f"{item['released']} of {item['total']} Discord libraries have released {item['title']}"
            return sentence + (f", and {item['active']} more are working on it." if item["active"] else ".")
    if path == "/news" and (latest := summary.get("latest_release")):
        version = latest["release"].rsplit("@", 1)[-1] if "@" in latest["release"][1:] else latest["release"]
        return f"Latest: {latest['name']} {version}. The newest releases from Discord libraries, add-ons and forks."
    if path == "/about" and summary.get("wrappers"):
        return f"How Shelf finds, reads and updates {summary['wrappers']:,} Discord libraries."
    if path == "" and summary.get("wrappers"):
        return (
            f"{summary['wrappers']:,} Discord libraries, {summary['addons']:,} add-ons and "
            f"{summary['forks']:,} forks in {summary['languages']} languages, tracked properly."
        )
    return None


def page(path: str, summary: dict[str, Any]) -> tuple[dict[str, str], dict[str, Any]] | None:
    """Preview fields and embed for a page that isn't a library, by its path below the site root."""
    banner = origin() + BANNER_PATH
    if path in ("", "/"):
        description = _live("", "", summary) or "Browse libraries and add-ons for building Discord bots and apps."
        url = origin()
        payload = {"component": {"type": 17, "components": [
            text(f"## {HOME_TITLE}\n{description}"),
            {"type": 1, "components": [button("Browse Shelf", url)]},
        ]}}
        return fields(HOME_TITLE, description, url, banner), payload
    for prefix, title, description in PAGES:
        if not (path.startswith(prefix) if prefix.endswith("/") else path == prefix):
            continue
        if not title:
            key = unquote(path.removeprefix(prefix))
            item = next((item for item in summary.get("features") or [] if item["key"] == key), None)
            if item is None:
                return None
            title = f"{item['title']} · Discord features · Shelf"
        name = title.split(" · ", 1)[0]
        text_ = _live(path, name, summary) or description.format(name=name)
        url = origin() + path
        payload = {"component": {"type": 17, "components": [
            text(f"## {title}\n{text_}"),
            {"type": 1, "components": [button("Open on Shelf", url)]},
        ]}}
        return fields(title, text_, url, banner), payload
    return None


def library(row: dict[str, Any], design: str | None) -> tuple[dict[str, str], dict[str, Any]]:
    selected = design if design in FORMATS else "full"
    meta = fields(
        row["name"] + " · Shelf", row["description"] or row["repo"],
        origin() + library_path(row, design), row["banner"],
    )
    return meta, make_embed(row, selected)


def tags(meta: dict[str, str], payload: dict[str, Any] | None) -> Markup:
    out = [f'<meta property="og:{key}" content="{escape(value, quote=True)}">' for key, value in meta.items()]
    if meta.get("description"):
        out.append(f'<meta name="description" content="{escape(meta["description"], quote=True)}">')
    out.append('<meta name="twitter:card" content="summary_large_image">')
    if payload:
        # The JSON sits in a <script>; "</" must not close it early.
        body = msgspec.json.encode(payload).decode().replace("</", "<\\/")
        out.append(f'<script id="discord:component-embed" type="application/json">{body}</script>')
    return Markup("\n".join(out))
