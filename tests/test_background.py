"""Two versions can share one database when only one of them does the background work."""

import asyncio

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf import config
from shelf.db.database import database
from shelf.web import app, pages, visits


@pytest.mark.parametrize(("value", "on"), [
    (None, True), ("", True), ("1", True), ("0", False), ("off", False), (" No ", False), ("false", False),
])
def test_background_work_is_on_unless_turned_off(monkeypatch, value, on):
    monkeypatch.delenv("SHELF_BACKGROUND", raising=False)
    if value is not None:
        monkeypatch.setenv("SHELF_BACKGROUND", value)
    assert config.background() is on


@pytest.mark.parametrize(("value", "runs"), [("1", True), ("0", False)])
async def test_only_background_work_refreshes_and_counts(monkeypatch, value, runs):
    monkeypatch.setenv("SHELF_BACKGROUND", value)
    monkeypatch.delenv("SHELF_DEV_MODE", raising=False)
    done = []

    async def scheduler(*_, **__):
        done.append("refresh")

    async def count():
        done.append("count")

    monkeypatch.setattr(app, "scheduler", scheduler)
    monkeypatch.setattr(visits, "_pass", count)
    async with AsyncTestClient(app.application) as client:
        assert (await client.get("/about")).status_code == 200
        await asyncio.sleep(0)
    assert done == (["refresh", "count"] if runs else [])


async def test_pages_follow_what_the_other_version_saves(monkeypatch):
    monkeypatch.setenv("SHELF_BACKGROUND", "0")
    await database.save_catalog(make_catalog([make_library(81)]))
    before = await pages.epochs.key()
    async with database.catalog_transaction(immediate=True) as conn:
        await database.mark_catalog_changed(conn)
    monkeypatch.setattr("shelf.db.database.REVISION_TTL", 0)
    assert await pages.epochs.key() != before
