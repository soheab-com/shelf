"""Draws the icons into the page, so they are there from the first paint.

Templates only name them: `<span data-icon="star"></span>` or `<span data-language-icon="{{ language }}"></span>`.
`IconExtension` puts the drawing inside while a template is compiled. `frontend/icons.mjs` collects the drawings.
"""

import json
import re
from pathlib import Path

from jinja2.ext import Extension
from markupsafe import Markup

DATA = json.loads(Path(__file__).with_name("icons.json").read_text(encoding="utf-8"))
ICONS: dict[str, str] = DATA["icons"]
LANGUAGES: dict[str, dict[str, str]] = DATA["languages"]

SLOT = re.compile(r'\sdata-(language-)?icon="(\{\{.*?\}\}|[^"{]*)"')
TEMPLATE_CODE = {"{{": "}}", "{%": "%}"}


def tag_end(source: str, position: int) -> int:
    """Where the tag around `position` ends. Attributes can hold template code with a `>` in it."""
    quoted = False
    while quoted or source[position] != ">":
        if close := TEMPLATE_CODE.get(source[position:position + 2]):
            position = source.index(close, position) + 2
            continue
        quoted ^= source[position] == '"'
        position += 1
    return position + 1


def icon(name: str | None) -> Markup:
    return Markup(ICONS.get(name or "", ""))


def language_icon(language: str | None) -> Markup:
    known = LANGUAGES.get((language or "").lower())
    return Markup(known["svg"] if known else ICONS["code"])


def language_color(language: str | None) -> str:
    known = LANGUAGES.get((language or "").lower())
    return known["color"] if known else ""


def language_style(language: str | None) -> Markup:
    """The attribute that gives a language label the color of its logo."""
    color = language_color(language)
    return Markup(f' style="--language-color: {color}"') if color else Markup("")


class IconExtension(Extension):
    def __init__(self, environment) -> None:
        super().__init__(environment)
        environment.filters.update(icon=icon, language_icon=language_icon, language_style=language_style)

    def preprocess(self, source: str, name: str | None, filename: str | None = None) -> str:
        parts, position = [], 0
        for slot in SLOT.finditer(source):
            language, value = slot.groups()
            if value.startswith("{{"):
                drawing = f"{{{{ ({value[2:-2].strip()}) | {'language_icon' if language else 'icon'} }}}}"
            else:
                drawing = ICONS[value]
            end = tag_end(source, slot.end())
            parts += source[position:end], drawing
            position = end
        return "".join(parts) + source[position:]
