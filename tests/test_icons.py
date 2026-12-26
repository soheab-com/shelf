"""Icons are drawn while a template is compiled, so a wrong name in one is found here and not on the page."""

import pytest

import json

from jinja2 import Environment, FileSystemLoader

from shelf.paths import STATIC, TEMPLATES
from shelf.web import assets, icons

pytestmark = pytest.mark.no_database


def test_every_template_compiles_with_its_icons() -> None:
    environment = Environment(loader=FileSystemLoader(TEMPLATES), extensions=[icons.IconExtension])
    for name in environment.list_templates():
        source = environment.loader.get_source(environment, name)[0]
        environment.preprocess(source, name)


def test_icon_goes_inside_the_tag_that_names_it() -> None:
    environment = Environment(extensions=[icons.IconExtension])
    page = environment.from_string(
        '<i title="{{ "a > b" }}" data-icon="star"{% if 2 > 1 %} hidden{% endif %}></i><b data-language-icon="{{ language }}"></b>'
    ).render(language="Rust")
    assert page == (
        f'<i title="a > b" data-icon="star" hidden>{icons.ICONS["star"]}</i>'
        f'<b data-language-icon="Rust">{icons.LANGUAGES["rust"]["svg"]}</b>'
    )


def test_state_icons_exist() -> None:
    """Names that templates put together from data."""
    for name in ("pull-open", "pull-closed", "pull-merged", "pull-draft", "issue-open", "issue-closed", "github", "discord"):
        assert icons.icon(name)
    assert icons.language_icon("Something new") == icons.ICONS["code"]


def test_every_design_draws_the_same_icons() -> None:
    names = {}
    for style, path in assets.ICON_SETS.items():
        text = (STATIC / path.lstrip("/")).read_text(encoding="utf-8")
        drawings = json.loads(text[text.index("={") + 1 : text.rindex(";")])
        names[style] = set(drawings["icons"])
        assert ("logo" in drawings) == (style != "default")
    # Brands keep their own logo in every design.
    assert all(each == set(icons.ICONS) - {"github", "discord"} | {"ellipsis"} for each in names.values())
