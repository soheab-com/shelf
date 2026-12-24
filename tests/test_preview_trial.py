"""What someone who joined the preview gets on top: a way out, and questions about it."""

import re

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.db.database import database
from shelf.web import preview
from shelf.web.app import application


@pytest.fixture(autouse=True)
async def one_library(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_REVIEWS", "1")
    await database.save_catalog(make_catalog([make_library(72, "example/trial")]))


async def page(path: str, **headers: str) -> str:
    async with AsyncTestClient(application) as client:
        response = await client.get(path, headers=headers)
        assert response.status_code == 200
        return response.text


@pytest.mark.parametrize("path", ["/", "/?browse=1", "/about", "/news", "/library/example/trial"])
async def test_the_trial_can_be_left_and_answered_from_every_page(monkeypatch, path):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    html = await page(path)
    footer = html[html.index('<footer class="site-footer">'):]
    assert "data-preview-leave" in footer and "data-preview-feedback" in footer
    assert html.count("/site-review.") == 1  # its styles, once
    assert "data-review-prompt" not in html
    for key, (question, answers) in preview.MOMENTS.items():
        part = re.search(rf'data-moment="{key}".*?</form>', html, re.S)
        assert part and question in part[0]
        assert re.findall(r'data-answer="([^"]+)"[^>]*>([^<]+)<', part[0]) == list(answers.items())


@pytest.mark.parametrize("path", ["/settings/look", "/settings/navbar"])
async def test_settings_have_both_buttons_too(monkeypatch, path):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    main = (await page(path)).split("<main", 1)[1].split("</main>", 1)[0]
    assert "data-preview-leave" in main and "data-preview-feedback" in main


async def test_without_a_trial_nothing_of_it_is_there(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "")
    html = await page("/?browse=1")
    assert "data-preview-leave" not in html and "data-moment" not in html
    assert "data-review-prompt" in html


async def test_the_owner_gets_what_visitors_get(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    html = await page("/settings/navbar", **{"X-Shelf-Owner": "1"})
    assert html.count("data-preview-leave") == 3 and html.count("data-preview-feedback") == 2
    assert html.count("data-moment=") == len(preview.MOMENTS)
    here = re.search(r'aria-label="Switch to the current Shelf".*?</button>\s*<span class="version-option" aria-current="true">.*?In use', html, re.S)
    assert here and "<b>New</b>" in here[0]


@pytest.mark.parametrize(("on", "text"), [(True, "Your settings and favorites stay."), (False, "Your settings stay.")])
async def test_what_stays_only_names_what_visitors_have(monkeypatch, on, text):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    await database.set_site_switch("favorites_enabled", on)
    try:
        assert (await page("/settings/navbar")).count(text) == 2
    finally:
        await database.set_site_switch("favorites_enabled", True)


@pytest.mark.parametrize("path", ["/", "/?browse=1", "/about", "/settings/features", "/settings/look", "/library/example/trial"])
async def test_whats_new_can_open_wherever_someone_joined(monkeypatch, path):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    assert (await page(path)).count("data-tour-source=") == 1


async def test_people_are_told_that_the_pages_go_along(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    html = await page("/about/privacy")
    dialog = html[html.index('data-moment="leaving"'):]
    assert "which pages you opened" in dialog[:dialog.index("</form>")]
    assert "While you try the new Shelf" in html.split("<main", 1)[1].split("</main>", 1)[0]
    monkeypatch.setenv("SHELF_PREVIEW", "")
    assert "While you try the new Shelf" not in await page("/about/privacy")
