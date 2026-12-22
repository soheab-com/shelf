"""Settings → Presets: what its switches may hold, and the page."""

import json
from html.parser import HTMLParser

from litestar.testing import TestClient

from shelf.web import preferences
from shelf.web.app import application
from shelf.web.presets import LEVELS, PRESETS


def test_switches_hold_valid_choices_and_agree():
    chosen: dict[str, str] = {}
    for preset in (*PRESETS, *LEVELS):
        assert len(preset.values) == len(preset.changes)
        for key, value in preset.values.items():
            assert preferences.valid(key, value), (key, value)
            assert chosen.setdefault(key, value) == value, key


def test_page_carries_every_switch():
    class Switches(HTMLParser):
        found: dict[str, dict[str, str]] = {}

        def handle_starttag(self, tag, attrs):
            values = dict(attrs)
            if key := values.get("data-preset") or values.get("data-level"):
                self.found[key] = json.loads(values["data-values"])

    with TestClient(application) as client:
        page = client.get("/settings/presets")
    assert page.status_code == 200
    parser = Switches()
    parser.feed(page.text)
    assert parser.found == {preset.key: preset.values for preset in (*PRESETS, *LEVELS)}


def test_no_preset_hides_a_part_of_health():
    assert not [key for preset in (*PRESETS, *LEVELS) for key in preset.values if key.startswith("catalog-health-")]


def test_every_settings_page_can_reset_all_settings():
    with TestClient(application) as client:
        for page in ("presets", "look", "navbar", "cards", "health", "account"):
            assert "data-reset-settings" in client.get(f"/settings/{page}").text, page
        assert "data-reset-settings" not in client.get("/settings/features").text


def test_every_performance_step_holds_the_next():
    for faster, slower in zip(LEVELS, LEVELS[1:]):
        assert slower.values.items() < faster.values.items()
