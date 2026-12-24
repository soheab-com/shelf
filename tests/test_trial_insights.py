"""What the owner reads about a preview: who joined, and what they said."""

import pytest
from litestar.testing import AsyncTestClient

from shelf.db.database import database
from shelf.web.app import application
from shelf.web.insights import trial
from shelf.web.insights.base import period_of
from test_insights import day

OWNER = {"X-Shelf-Owner": "1"}


@pytest.fixture(autouse=True)
async def answers(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM preview_events")
        await conn.execute("DELETE FROM preview_feedback")
        await conn.executemany("INSERT INTO preview_events (event, created_at) VALUES (?, ?)", [
            *[("shown", f"{day(1)}T10:00:00Z")] * 4, ("joined", f"{day(1)}T10:01:00Z"), ("dismissed", f"{day(0)}T00:00:00Z"),
            ("opted_out", f"{day(0)}T00:00:01Z"), ("left", f"{day(0)}T00:00:02Z"), ("shown", f"{day(9)}T10:00:00Z"),
        ])
        await conn.executemany("INSERT INTO preview_feedback (moment, answer, message, created_at) VALUES (?, ?, ?, ?)", [
            ("design", "yes", "", f"{day(1)}T10:00:00Z"), ("design", "yes", "Nice", f"{day(1)}T11:00:00Z"),
            ("design", "no", "", f"{day(1)}T12:00:00Z"), ("anytime", "", "<script>alert(1)</script>", f"{day(0)}T00:00:00Z"),
            ("leaving", "slow", "Old", f"{day(9)}T10:00:00Z"),
        ])


async def test_the_halves_are_shown_with_who_switched():
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.executemany("INSERT INTO visit_groups VALUES (?, ?, ?, ?, ?, ?, ?)", [
            (day(1), "new", 4, 1, 2, 1, 9), (day(0), "new", 1, 0, 1, 0, 1), (day(0), "current", 2, 0, 1, 1, 3), (day(20), "current", 9, 9, 9, 9, 9)])
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("INSERT INTO preview_events (event, created_at) VALUES ('left_assigned', ?)", (f"{day(1)}T10:00:00Z",))
    new, current = (await trial.report(period_of({"range": "7"}))).groups
    assert (new.visitors, new.came_back, new.opened, new.searched, new.pages, new.switched) == (5, 1, 3, 1, 2.0, 1)
    assert (current.name, current.visitors, current.pages, current.switched) == ("Current Shelf", 2, 1.5, 0)
    async with AsyncTestClient(application) as client:
        assert "New visitors, half and half" in (await client.get("/admin/community", headers=OWNER)).text


async def test_a_period_counts_only_its_own_days():
    report = await trial.report(period_of({"range": "7"}))
    assert (report.shown, report.joined, report.dismissed, report.opted_out, report.left) == (4, 1, 1, 1, 1)
    assert list(report.answers) == ["Does this design work for you?"]
    assert [(item.name, item.count) for item in report.answers["Does this design work for you?"]] == [("Yes", 2), ("No", 1)]
    assert [message[1:] for message in report.messages] == [
        ("Tell us what you think", "", "<script>alert(1)</script>"), ("Does this design work for you?", "Yes", "Nice"),
    ]


async def test_the_community_page_shows_the_trial():
    async with AsyncTestClient(application) as client:
        html = (await client.get("/admin/community?range=7", headers=OWNER)).text
        assert "New Shelf trial" in html and "Nice" in html
        assert "&lt;script&gt;alert(1)" in html and "<script>alert(1)" not in html


async def test_no_trial_no_block():
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM preview_events")
    async with AsyncTestClient(application) as client:
        assert "New Shelf trial" not in (await client.get("/admin/community", headers=OWNER)).text
