"""Extract version evidence from GitHub refs and README badges."""

from __future__ import annotations

import re
from html import unescape
from urllib.parse import unquote, urlsplit

VERSION = re.compile(
    r"v?(?P<version>\d{1,8}(?:\.\d{1,8}){1,3})(?P<suffix>[-.]?(?:alpha|beta|rc|preview|dev|pre|[ab])(?:[.-]?\d{1,8})?(?:[.-][\w]+)?|[-.]?post\d+)?(?:\+[\w.-]+)?",
    re.I,
)
BADGE_URL = re.compile(r"https://img\.shields\.io/[^\s<>\"')\]]+", re.I)
BADGE_LABEL = re.compile(r"<title[^>]*>([^<]+)</title>|aria-label=\"([^\"]+)\"", re.I)
REGISTRY = re.compile(r"/(?:npm|pypi|nuget|crates|gem)/v/[A-Za-z0-9@_./%+-]+", re.I)


def version_key(value: str) -> tuple[bool, tuple[int, ...], int, int] | None:
    match = VERSION.fullmatch(value)
    if not match:
        return None
    parts = tuple(int(part) for part in match["version"].split("."))
    suffix = (match["suffix"] or "").lower().lstrip(".-")
    stable = not suffix or suffix.startswith("post")
    phase = next(
        (
            rank
            for text, rank in (
                ("post", 5),
                ("rc", 4),
                ("preview", 3),
                ("beta", 2),
                ("b", 2),
                ("alpha", 1),
                ("a", 1),
            )
            if suffix.startswith(text)
        ),
        0,
    )
    number = re.search(r"\d+", suffix)
    return (
        stable,
        parts + (0,) * (4 - len(parts)),
        phase,
        int(number[0]) if number else 0,
    )


def ref_version(ref: str, project: str) -> str:
    value = re.sub(r"^(?:release|releases|version|versions)[/-]", "", ref, flags=re.I)
    if "@" in value:
        prefix, value = value.rsplit("@", 1)
        if prefix.rsplit("/", 1)[-1].casefold() != project.casefold():
            return ""
    return value if version_key(value) else ""


def badge_sources(readme: str) -> tuple[list[str], list[str]]:
    static, remote = [], []
    for url in dict.fromkeys(BADGE_URL.findall(readme)):
        url = unescape(url)
        try:
            path = unquote(urlsplit(url).path)
        except ValueError:
            continue
        match = re.fullmatch(
            r"/badge/(?:version|release|latest|npm|pypi|nuget|crates\.io)-(.+)-[\w]+(?:\.svg)?",
            path,
            re.I,
        )
        if match:
            value = match[1].replace("--", "-")
            if version_key(value):
                static.append(value)
        elif REGISTRY.fullmatch(path) and len(url) <= 300 and len(remote) < 3:
            remote.append("https://img.shields.io" + urlsplit(url).path)
    return static, remote


def badge_version(svg: str) -> str:
    for groups in BADGE_LABEL.findall(svg):
        label = unescape(next(value for value in groups if value)).strip()
        value = label.rsplit(":", 1)[-1].strip()
        if version_key(value):
            return value
    return ""
