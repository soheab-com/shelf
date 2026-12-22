"""One line about a release, taken from its title and notes on GitHub, and whether the notes warn about breaking changes."""

from __future__ import annotations

import re
from collections.abc import Iterator

from markdown_it import MarkdownIt
from markdown_it.token import Token

LINE_LIMIT = 200
_NOTES_LIMIT = 20_000
# More of a paragraph is never shown. It also bounds the work a strange one can ask for.
_BLOCK_LIMIT = 800
_MARKDOWN = MarkdownIt("commonmark", {"html": True})

_VERSION = re.compile(r"v?\.?\d+(?:\.\d+)+[\w.+-]*", re.I)
_URL = re.compile(r"<?https?://[^\s)>\]]+>?")
_LINKED = re.compile(rf"\s*\(\s*{_URL.pattern}(?:\s+(?:(?:and|&)\s+)?{_URL.pattern})*\s*\)")
# "by @someone in #12", "Thanks @someone!", "(#12)", "(1a2b3c4)" and the "#12 1a2b3c4 - " that changesets put first.
_CREDIT = re.compile(r"\s*\b(?:by|thanks(?: to)?)\s+@[\w\[\]-]+.*$", re.I)
_REFERENCE = re.compile(r"\s*\((?:[^()]*#\d+[^()]*|[0-9a-f]{7,40}|@[\w-]+)\)")
_LEADING_REFERENCE = re.compile(r"^(?:(?:#\d+|[0-9a-f]{7,40})[\s,:-]+)+")
_COMMIT_KIND = re.compile(r"^(feat|feature|fix|perf|refactor|docs?|chore|build|ci|style|tests?|revert|deps)(?:\([^)]*\))?\s*(!|💥)?\s*:\s*", re.I)
_HOUSEKEEPING = frozenset({"docs", "doc", "chore", "build", "ci", "style", "test", "tests", "refactor", "revert", "deps"})
_NOISE = re.compile(
    r"^(?:full changelog|changelog|what.s (?:changed|new)|new contributors?|bump\b|updated? (?:dependenc|lockfile)|merge\b|diff since|released?\s*(?:notes?\b|version\b|by\b|on\b|from\b|v?\d|$)|"
    r"install|related\b|see (?:the|also)|docker|promote\b|no (?:significant|notable) changes|commits?\b|compare\b|download|dependencies|all notable changes|create dependabot)|"
    r"made their first contribution|^\W*$", re.I)
_BREAKING = re.compile(r"\bbreaking\b|\bbefore (?:you )?upgrad|\bcheck before upgrading", re.I)
_NEW = re.compile(r"\b(?:feature|added|additions?|new|highlights?|enhancements?|improvements?|minor)", re.I)
_FIX = re.compile(r"\b(?:fix(?:es|ed)?|bugs?|patch)", re.I)
_CHORES = re.compile(r"\b(?:maintenance|housekeeping|internals?|dependenc\w*|docs|documentation|tests?|ci|chores?|contributors?|upgrade)\b", re.I)
_ANNOUNCEMENT = re.compile(r"^[^.!]*(?:\.\d[^.!]*)*\bis (?:now |finally )?(?:available|out|here)\b.*?[.!](?:\s+|$)", re.I)
_GENERIC = re.compile(
    r"^(?:release notes?|overview|changes?|changed|changelog|summary|general|other|misc\w*|removed|deprecated|security|notes?|upgrad\w*|updat\w*|"
    r"install\w*|usage|requirements?|contributors?|credits|links?|downloads?|assets|docs|documentation|internals?|maintenance|"
    r"dependenc\w*|key changes?|(?:major|minor|patch) changes?)\b", re.I)


def _text(inline: Token) -> str:
    parts = []
    for child in inline.children or ():
        if child.type in ("text", "code_inline"):
            parts.append(child.content)
        elif child.type in ("softbreak", "hardbreak"):
            parts.append(" ")
    return "".join(parts)


def _blocks(notes: str) -> Iterator[tuple[str, str]]:
    """("heading" | "paragraph" | "item", text), in reading order. Points below another point only count when that one is
    just a label for them ("Discord API:")."""
    depth = 0
    kind = ""
    group = False
    quoted = 0
    for token in _MARKDOWN.parse(notes[:_NOTES_LIMIT]):
        if token.type in ("blockquote_open", "blockquote_close"):
            quoted += 1 if token.type == "blockquote_open" else -1
        elif quoted:
            continue
        elif token.type == "list_item_open":
            depth += 1
            kind = "item"
        elif token.type == "list_item_close":
            depth -= 1
        elif token.type == "heading_open":
            kind = "heading"
        elif token.type == "paragraph_open" and not depth:
            kind = "paragraph"
        elif token.type == "inline" and kind:
            text = _text(token)[:_BLOCK_LIMIT]
            if kind == "item" and depth == 1:
                group = text.rstrip().endswith(":")
            if kind != "item" or (depth == 1 and not group) or (depth == 2 and group):
                yield kind, text
            kind = ""


def _clean(text: str) -> str:
    text = _URL.sub("", _LINKED.sub("", text))
    text = _REFERENCE.sub("", text).strip()
    text = _LEADING_REFERENCE.sub("", text)
    # Changesets thank first and tell after: "(minor) Thanks @someone! - Release v5".
    text = re.sub(r"^(?:\((?:major|minor|patch)\)\s*)?Thanks\s+(?:@[\w-]+[,\s]*(?:and\s+)?)+!\s*(?:-\s*)?", "", text)
    text = _CREDIT.sub("", text)
    text = re.sub(r"\s*\b(?:closes|fixes|resolves)\s+#\s?\d+\.?", "", text, flags=re.I)
    text = re.sub(r"^\d+\.\s+", "", text)
    text = re.sub(r"\s+", " ", text).strip(" -–—:·*•")
    # An emoji in front says nothing that the words don't.
    return re.sub(r"^(?:[^\w\s`'\"(.@#$/<&]\ufe0f?|:\w+:)+\s*", "", text)


def _capital(text: str) -> str:
    return text[:1].upper() + text[1:] if re.match(r"[a-z]+[ ,]", text) else text


def _sentence(text: str) -> str:
    return _capital(text) if text.endswith((".", "!", "?", "…")) else _capital(text) + "."


def _clip(text: str) -> str:
    if len(text) <= LINE_LIMIT:
        return text
    whole = text[:LINE_LIMIT].rfind(". ")
    if whole >= 60:
        return text[:whole + 1]
    return text[:LINE_LIMIT].rsplit(" ", 1)[0].rstrip(" ,;:.-–—(") + "…"


def _headline(title: str) -> str:
    """What a title says after the version: "v6.0.0: .NET 11, modals & new components"."""
    version = _VERSION.search(title)
    rest = _clean(title[version.end():]) if version else ""
    rest = rest.strip(" ()[]|,")
    return rest if len(rest) >= 12 and " " in rest else ""


def release_line(title: str, notes: str) -> tuple[str, bool]:
    """The line, empty when the notes say nothing, and whether they warn about breaking changes."""
    breaking = False
    section = ""
    intro = ""
    own_title = ""
    points: dict[str, list[str]] = {"new": [], "other": [], "breaking": [], "fix": []}
    for kind, raw in _blocks(notes.replace("\r", "")):
        text = _clean(raw)
        if kind == "heading":
            section = text
            breaking |= bool(_BREAKING.search(text))
            if not own_title and not intro and not any(points.values()) and len(text.split()) >= 3 and not (
                    _GENERIC.match(text) or _NOISE.search(text) or _VERSION.search(text) or _BREAKING.search(text) or _NEW.match(text) or _FIX.match(text)):
                own_title = text
            continue
        commit = _COMMIT_KIND.match(text)
        if commit:
            breaking |= bool(commit[2])
            text = text[commit.end():]
        breaking |= bool(re.search(r"\bBREAKING\b", raw))
        if kind == "item" and _CHORES.search(section):
            continue
        breaking |= bool(re.match(r"breaking\b", text, re.I))
        if len(text) < 8 or _NOISE.search(text) or text.startswith("|") or (commit and commit[1].lower() in _HOUSEKEEPING):
            continue
        if kind == "paragraph":
            text = _ANNOUNCEMENT.sub("", text)
            if not intro and not any(points.values()) and len(text) >= 40 and " " in text:
                intro = text
            continue
        if commit:
            group = "new" if commit[1].lower().startswith("feat") else "fix" if commit[1].lower() == "fix" else "other"
        else:
            group = "breaking" if _BREAKING.search(section) else "fix" if _FIX.search(section) else "new" if _NEW.search(section) else "other"
        points[group].append(text)
    line = _capital(_headline(title[:LINE_LIMIT]) or own_title or intro)
    if not line:
        chosen: list[str] = []
        for point in (point for group in points.values() for point in group):
            point = _sentence(point)
            if chosen and (len(chosen) == 3 or sum(map(len, chosen)) + len(point) > LINE_LIMIT - 20):
                break
            chosen.append(point)
        line = " ".join(chosen)
    return _clip(line), breaking
