"""Settings → Quick setup: what its switches may hold, and the page."""

import json
from html.parser import HTMLParser
from itertools import permutations

from litestar.testing import TestClient

from shelf.web import preferences
from shelf.web.app import application
from shelf.web.quick_setup import PRESETS


def test_switches_hold_valid_choices_and_agree():
    chosen: dict[str, str] = {}
    for preset in PRESETS:
        assert len(preset.values) == len(preset.changes)
        for key, value in preset.values.items():
            assert preferences.valid(key, value), (key, value)
            assert chosen.setdefault(key, value) == value, key
    # Otherwise turning one on would show the other as on too.
    for one, other in permutations(PRESETS, 2):
        assert not one.values.items() <= other.values.items()


def test_page_carries_every_switch():
    class Switches(HTMLParser):
        found: dict[str, dict[str, str]] = {}

        def handle_starttag(self, tag, attrs):
            values = dict(attrs)
            if "data-quick-setup" in values:
                self.found[values["data-quick-setup"]] = json.loads(values["data-values"])

    with TestClient(application) as client:
        page = client.get("/settings/quick")
    assert page.status_code == 200
    parser = Switches()
    parser.feed(page.text)
    assert parser.found == {preset.key: preset.values for preset in PRESETS}
