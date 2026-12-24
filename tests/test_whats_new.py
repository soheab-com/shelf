"""What's new: the pop-up tour is the short version, and nothing is announced that is switched off."""

from __future__ import annotations

from pathlib import Path

from litestar.testing import TestClient

from shelf.catalog.whats_new import LATEST_RELEASE, feature_updates
from shelf.web.app import application
from shelf.web.assets import FILES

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


def test_the_redesign_comes_first_and_ends_as_the_new_page():
    first = LATEST_RELEASE["slides"][0]
    assert first["title"] == "Every page redesigned" and first["wide"] and not first.get("more")
    with TestClient(application) as client:
        tour = client.get("/whats-new/tour").text
    assert tour.index('data-stage="redesigned"') < tour.index('data-stage="preview-styles"')
    picture = tour[tour.index('data-stage="redesigned"'):tour.index('data-stage="preview-styles"')]
    assert picture.count("wn-redo__old") == picture.count("wn-redo__new") >= 3


def test_the_tour_says_that_tabs_remember_their_page():
    entry = next(slide for slide in LATEST_RELEASE["slides"] if slide["mockup"] == "tab-places")
    assert not entry.get("more") and "again" in entry["description"]
    with TestClient(application) as client:
        assert 'href="/settings/look#catalog-remember-tabs"' in client.get("/whats-new/tour").text


def test_the_film_is_published():
    assert "/whats-new/film.mp4" in FILES
