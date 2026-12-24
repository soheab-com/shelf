"""Joining and leaving a preview version, and the feedback its visitors send."""

import pytest
from litestar.testing import AsyncTestClient

from shelf.db.database import database
from shelf.web import edge, preview
from shelf.web.app import application

ORIGIN = {"Origin": "http://testserver.local"}


@pytest.fixture(autouse=True)
async def empty_preview(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setattr(edge, "_window", edge._Window())
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM preview_events")
        await conn.execute("DELETE FROM preview_feedback")


async def rows(query: str) -> list[tuple]:
    async with database.suggestions_connection() as conn:
        return [tuple(row) for row in await conn.fetchall(query)]


async def events() -> list[str]:
    return [row[0] for row in await rows("SELECT event FROM preview_events ORDER BY id")]


async def test_join_sets_the_cookie_and_counts_it(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "offer")
    async with AsyncTestClient(application) as client:
        response = await client.post("/preview/join", headers=ORIGIN)
        assert response.status_code == 204
        cookie = response.headers["set-cookie"]
        assert "shelf-preview=1" in cookie and "Max-Age=7776000" in cookie
        assert "Path=/" in cookie and "Secure" in cookie and "samesite=lax" in cookie.lower()
        assert "httponly" not in cookie.lower()
        assert await events() == ["joined"]


@pytest.mark.parametrize("mode", ["", "offer", "trial"])
async def test_leave_clears_the_cookie_in_every_mode(monkeypatch, mode):
    monkeypatch.setenv("SHELF_PREVIEW", mode)
    async with AsyncTestClient(application) as client:
        response = await client.post("/preview/leave", headers=ORIGIN)
        assert response.status_code == 204
        assert "shelf-preview=" in response.headers["set-cookie"] and "Max-Age=0" in response.headers["set-cookie"]
        assert await events() == ["left"]


@pytest.mark.parametrize("mode", ["", "trial"])
async def test_nothing_to_join_without_an_offer(monkeypatch, mode):
    monkeypatch.setenv("SHELF_PREVIEW", mode)
    async with AsyncTestClient(application) as client:
        assert (await client.post("/preview/join", headers=ORIGIN)).status_code == 404
        response = await client.post("/preview/events", data={"event": "shown"}, headers=ORIGIN)
        assert response.status_code == 404
        assert await events() == []


async def test_what_happened_to_the_offer_is_counted(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "offer")
    async with AsyncTestClient(application) as client:
        for event in ("shown", "dismissed", "opted_out"):
            assert (await client.post("/preview/events", data={"event": event}, headers=ORIGIN)).status_code == 204
        assert (await client.post("/preview/events", data={"event": "joined"}, headers=ORIGIN)).status_code == 400
        assert await events() == ["shown", "dismissed", "opted_out"]


async def test_feedback_is_stored(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    async with AsyncTestClient(application) as client:
        for sent in (
            {"moment": "design", "answer": "almost", "message": "  Too dark  "},
            {"moment": "compare", "answer": "yes"},
            {"moment": "anytime", "message": "@everyone **hi** <b>"},
        ):
            assert (await client.post("/preview/feedback", data=sent, headers=ORIGIN)).status_code == 204
        assert await rows("SELECT moment, answer, message FROM preview_feedback ORDER BY id") == [
            ("design", "almost", "Too dark"), ("compare", "yes", ""), ("anytime", "", "@everyone **hi** <b>"),
        ]


@pytest.mark.parametrize("sent", [
    {"moment": "unknown", "answer": "yes"},
    {"moment": "design", "answer": "slow"},
    {"moment": "design"},
    {"moment": "anytime"},
    {"moment": "anytime", "message": "   "},
    {"moment": "anytime", "answer": "yes", "message": "Hello"},
    {"moment": "design", "answer": "yes", "message": "a" * 1001},
    {"moment": "design", "answer": "yes", "message": "a\x00b"},
])
async def test_feedback_refuses_what_it_does_not_know(monkeypatch, sent):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    async with AsyncTestClient(application) as client:
        assert (await client.post("/preview/feedback", data=sent, headers=ORIGIN)).status_code == 400
        assert await rows("SELECT * FROM preview_feedback") == []


async def test_the_live_version_takes_feedback_too(monkeypatch):
    # The reason for leaving arrives after the cookie is gone, and anything does while the preview is down.
    monkeypatch.setenv("SHELF_PREVIEW", "offer")
    async with AsyncTestClient(application) as client:
        sent = {"moment": "leaving", "answer": "slow"}
        assert (await client.post("/preview/feedback", data=sent, headers=ORIGIN)).status_code == 204
        assert await rows("SELECT moment, answer FROM preview_feedback") == [("leaving", "slow")]


async def test_no_feedback_without_a_preview(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "")
    async with AsyncTestClient(application) as client:
        sent = {"moment": "design", "answer": "yes"}
        assert (await client.post("/preview/feedback", data=sent, headers=ORIGIN)).status_code == 404


@pytest.mark.parametrize(("mode", "path"), [
    ("offer", "join"), ("offer", "events"), ("trial", "leave"), ("trial", "feedback"),
])
async def test_other_sites_cannot_post(monkeypatch, mode, path):
    monkeypatch.setenv("SHELF_PREVIEW", mode)
    async with AsyncTestClient(application) as client:
        response = await client.post(f"/preview/{path}", data={"event": "shown"}, headers={"Origin": "https://example.com"})
        assert response.status_code == 403


async def test_the_owner_tries_everything_without_being_counted(monkeypatch):
    monkeypatch.setenv("SHELF_PREVIEW", "offer")
    logged = []
    monkeypatch.setattr("shelf.web.events.log", lambda title, **details: logged.append((title, details)))
    owner = {**ORIGIN, "X-Shelf-Owner": "1"}
    async with AsyncTestClient(application) as client:
        for path in ("join", "leave"):
            response = await client.post(f"/preview/{path}", headers=owner)
            assert response.status_code == 204 and "shelf-preview=" in response.headers["set-cookie"]
        assert (await client.post("/preview/events", data={"event": "shown"}, headers=owner)).status_code == 204
        sent = {"moment": "leaving", "answer": "slow", "message": "Trying it"}
        assert (await client.post("/preview/feedback", data=sent, headers=owner)).status_code == 204
        assert await events() == [] and await rows("SELECT * FROM preview_feedback") == []
        assert [title for title, _ in logged] == [
            "Switched to the new Shelf (you)", "Switched back to the current Shelf (you)", "Preview feedback (yours, not counted)",
        ]


@pytest.mark.parametrize(("mode", "there"), [("offer", 1), ("trial", 1), ("", 0)])
async def test_the_books_for_switching_are_on_every_page(monkeypatch, mode, there):
    monkeypatch.setenv("SHELF_PREVIEW", mode)
    async with AsyncTestClient(application) as client:
        for path in ("/", "/about", "/settings/look"):
            assert (await client.get(path)).text.count("data-switching ") == there


@pytest.fixture
def discord(monkeypatch):
    """What would be sent to the owner's Discord: (title, details)."""
    sent = []
    monkeypatch.setattr("shelf.web.events.log", lambda title, **details: sent.append((title, details)))
    return sent


async def test_switching_is_told_with_the_reason_and_the_pages(monkeypatch, discord):
    monkeypatch.setenv("SHELF_PREVIEW", "offer")
    async with AsyncTestClient(application) as client:
        assert (await client.post("/preview/join", headers=ORIGIN)).status_code == 204
        left = {"answer": "slow", "message": " Too much moves ", "visited": '[["/", 3], ["/library/a/b.js/health", 1]]'}
        assert (await client.post("/preview/leave", data=left, headers=ORIGIN)).status_code == 204
        assert await rows("SELECT moment, answer, message FROM preview_feedback") == [("leaving", "slow", "Too much moves")]
        assert await events() == ["joined", "left"]
    (joined, _), (title, details) = discord
    assert joined == "Switched to the new Shelf" and title == "Switched back to the current Shelf"
    assert details["reason"] == "Too slow" and details["body"] == "Too much moves"
    assert details["pages"] == "4 views of 2 pages\n- `/` × 3\n- `/library/a/b.js/health`"


@pytest.mark.parametrize("sent", [
    {}, {"answer": "nonsense", "message": "x"}, {"visited": "not json"}, {"visited": '[["/", "many"]]'}, {"message": "a" * 5000},
])
async def test_nothing_they_send_keeps_them_from_leaving(monkeypatch, discord, sent):
    monkeypatch.setenv("SHELF_PREVIEW", "trial")
    async with AsyncTestClient(application) as client:
        response = await client.post("/preview/leave", data=sent, headers=ORIGIN)
        assert response.status_code == 204 and "Max-Age=0" in response.headers["set-cookie"]
        assert await rows("SELECT * FROM preview_feedback") == []
    assert discord[0][1]["reason"] is None and discord[0][1]["pages"] is None and discord[0][1]["body"] == ""


def test_only_addresses_of_pages_are_passed_on():
    odd = '[["/ok", 2], ["https://evil.example", 1], ["/a`@everyone`", 1], ["/search?q=secret", 1], ["/ok2", 0], ["/' + "x" * 300 + '", 1]]'
    assert preview.visited(odd) == [("/ok", 2)]
    many = "[" + ",".join(f'["/p{n}", 1]' for n in range(90)) + "]"
    assert len(preview.visited(many)) == 60
    listed = preview.describe(preview.visited(many))
    assert listed.startswith("60 views of 60 pages\n- `/p0`") and listed.endswith("- and 35 more")
