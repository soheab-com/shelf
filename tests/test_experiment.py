"""The Discord server design as an experiment: what is counted, what the owner hears, and pictures from strangers."""

import io

import pytest
from litestar.testing import AsyncTestClient
from PIL import Image

from shelf.db.database import database
from shelf.web import events, pictures
from shelf.web.app import application
from shelf.web.insights import experiment, trial
from shelf.web.insights.base import period_of

ORIGIN = {"Origin": "http://testserver.local", "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Firefox/150.0"}
OWNER = {**ORIGIN, "X-Shelf-Owner": "1"}


@pytest.fixture(autouse=True)
async def empty(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    async with database.suggestions_transaction(immediate=True) as conn:
        for table in ("feedback_pictures", "preview_events", "preview_feedback"):
            await conn.execute(f"DELETE FROM {table}")


@pytest.fixture
def logged(monkeypatch):
    sent = []
    monkeypatch.setattr(events, "log", lambda title, **details: sent.append((title, details)))
    return sent


def picture(size=(40, 30), kind="PNG", **options) -> bytes:
    out = io.BytesIO()
    Image.new("RGB", size, "red").save(out, kind, **options)
    return out.getvalue()


async def send(path, headers=ORIGIN, files=None, cookies=None, **data):
    async with AsyncTestClient(application, cookies=cookies) as client:
        return (await client.post(f"/experiment/{path}", data=data, files=files, headers=headers)).status_code


async def report():
    return await experiment.report(period_of({"range": "7"}))


async def test_events_are_counted_and_only_known_details_are_logged(logged):
    assert await send("events", event="shown") == 204
    assert await send("events", event="joined", source="invitation", days="1", pages="@everyone", used="members,<b>,themes", theme="sunset") == 204
    data = await report()
    assert (data.shown, data.joined, data.left) == (1, 1, 0)
    [(_, details)] = logged
    assert details["pages"] is None and details["used"] == "member list, Discord themes"
    assert "everyone" not in str(details)
    # The older preview keeps its own numbers.
    assert await trial.report(period_of({"range": "7"})) is None


async def test_who_is_not_counted(logged):
    assert await send("events", event="joined", headers=OWNER) == 204
    assert await send("events", event="joined", cookies={"catalog-health-views": "off"}) == 204
    assert (await report()).joined == 0
    assert [title.endswith("(you)") for title, _ in logged] == [True]


@pytest.mark.parametrize("data", [
    {"moment": "look", "answer": "maybe"}, {"moment": "better"}, {"moment": "nope", "answer": "yes"}, {"moment": "mismatch", "message": "x" * 1001},
])
async def test_other_feedback_is_refused(logged, data):
    assert await send("feedback", **data) == 400
    assert not logged


async def test_a_picture_is_drawn_again_and_only_the_owner_sees_it(logged):
    exif = Image.Exif()
    exif[0x010F] = "SecretCamera"
    sent = picture(kind="JPEG", exif=exif)
    assert b"SecretCamera" in sent
    assert await send("feedback", moment="mismatch", files=[("pictures", ("a.jpg", sent, "image/jpeg"))]) == 204
    [message] = (await report()).messages
    [number] = message[4]
    async with AsyncTestClient(application) as client:
        assert (await client.get(f"/experiment/pictures/{number}")).status_code in (403, 404)
        kept = await client.get(f"/experiment/pictures/{number}", headers=OWNER)
        assert f"/experiment/pictures/{number}" in (await client.get("/admin/community?range=7", headers=OWNER)).text
    assert kept.headers["content-type"] == "image/webp" and b"SecretCamera" not in kept.content
    assert logged[0][1]["pictures"] == [kept.content]


@pytest.mark.parametrize("files", [
    [b"<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>"], [b""], [picture()] * 4, [picture((8000, 6000))],
])
async def test_other_files_are_refused(logged, files):
    assert await send("feedback", moment="mismatch", message="Look", files=[("pictures", (f"{i}.png", data, "image/png")) for i, data in enumerate(files)]) == 400
    assert not (await report()).messages and not logged


async def test_pictures_only_go_with_a_report(logged):
    assert await send("feedback", moment="look", answer="love", files=[("pictures", ("a.png", picture(), "image/png"))]) == 400


async def test_old_pictures_are_deleted(logged):
    await send("feedback", moment="mismatch", files=[("pictures", ("a.png", picture(), "image/png"))])
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("UPDATE feedback_pictures SET created_at = '2020-01-01T00:00:00Z'")
    await pictures.delete_old()
    async with database.suggestions_connection() as conn:
        assert (await conn.fetchone("SELECT count(*) FROM feedback_pictures"))[0] == 0


async def test_the_words_arrive_when_discord_refuses_the_pictures(monkeypatch):
    calls = []

    class Discord:
        async def send(self, method, url, *, headers, content, timeout):
            calls.append((headers["Content-Type"], content))
            return type("Answer", (), {"status": 413 if len(calls) == 1 else 204})

    monkeypatch.setenv("SHELF_DISCORD_WEBHOOK_URL", "https://discord.invalid/hook")
    monkeypatch.setattr(events, "transport", Discord)
    monkeypatch.setitem(events._files, "a.webp", b"PIXELS")
    gallery = {"type": 12, "items": [{"media": {"url": "attachment://a.webp"}}]}
    await events.send([events.container(events.GREEN, events.text("Pins are missing"), gallery)])
    (kind, first), (_, second) = calls
    assert kind.startswith("multipart/form-data") and b"PIXELS" in first and b'filename="a.webp"' in first
    assert b"Pins are missing" in second and b"attachment" not in second
