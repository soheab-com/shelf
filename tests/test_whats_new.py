"""What's new: the pop-up tour is the short version, and nothing is announced that is switched off."""

from __future__ import annotations

from pathlib import Path

from litestar.testing import TestClient

from shelf.catalog.whats_new import LATEST_RELEASE, feature_updates
from shelf.web.app import application

SCENES = (Path(__file__).parents[1] / "templates/components/whats-new-scenes.html.jinja2").read_text()


def test_every_change_has_a_picture_and_a_way_there():
    changes = [*LATEST_RELEASE["slides"], *LATEST_RELEASE["minor"]]
    for change in changes:
        assert change["mockup"] == "preview-styles" or f"kind == '{change['mockup']}'" in SCENES
    with TestClient(application) as client:
        page = client.get("/settings/features").text
        tour = client.get("/whats-new/tour").text
    # GitHub sign-in and AI aren't set up here.
    shown = [change for change in changes if change["mockup"] not in ("maintainers", "search-meaning")]
    assert page.count("data-stage=") == len(shown)
    assert 'data-stage="maintainers"' not in page
    assert tour.count("data-stage=") == sum(not change.get("more") for change in LATEST_RELEASE["slides"] if change in shown)
    assert tour.count('class="wn-cta"') >= tour.count("data-stage=")


def test_maintainers_are_only_announced_when_they_can_sign_in():
    def mockups(updates):
        return [slide["mockup"] for slide in updates[0]["slides"]]

    assert "maintainers" in mockups(feature_updates(True))
    assert "maintainers" not in mockups(feature_updates(True, maintainers_enabled=False))
    assert "search-meaning" in mockups(feature_updates(True))
    assert "search-meaning" not in mockups(feature_updates(True, ai_enabled=False))
