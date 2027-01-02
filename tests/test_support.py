"""The question whether people use Shelf: when it is there, whose answers count, and the public numbers."""

from datetime import UTC, datetime, timedelta

import pytest
from litestar.testing import AsyncTestClient

from shelf.db.database import database
from shelf.web import events, support
from shelf.web.app import application

ORIGIN = {"Origin": "http://testserver.local", "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Firefox/150.0"}
OWNER = {**ORIGIN, "X-Shelf-Owner": "1"}
KEY = "3f2b8c1e-6a4d-4f0b-9c58-1f1f3a7f0d11"


@pytest.fixture(autouse=True)
async def empty(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setattr(events, "log", lambda *_, **__: None)
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM support_answers")
    await support.switch(True)


async def send(headers=ORIGIN, **data):
    async with AsyncTestClient(application) as client:
        return (await client.post("/support/answer", data={"key": KEY, **data}, headers=headers)).status_code


async def test_it_is_off_until_switched_on_and_ends_by_itself():
    today = datetime.now(UTC).date()
    assert await support.until() == today + timedelta(days=support.DAYS)
    assert await support.until(today + timedelta(days=support.DAYS)) is None
    await support.switch(False)
    assert await support.until() is None
    assert await send(answer="use") == 404


async def test_writing_more_or_choosing_again_stays_one_answer():
    assert await send(answer="looking") == 201
    assert await send(answer="use", message="For picking a library") == 201
    assert await support.answers() == {"use": 1, "looking": 0, "no": 0}
    assert [text for *_, text in await support.messages()] == ["For picking a library"]


@pytest.mark.parametrize("data", [
    {"answer": "maybe"}, {"answer": ""}, {"answer": "use", "message": "x" * 2001}, {"answer": "use", "key": "1"}, {"answer": "use", "message": "a\x00"},
    {"answer": "no", "reasons": "ai,nope"}, {"answer": "no", "reasons": "ai,ai"}, {"answer": "use", "reasons": "ai"}, {"answer": "no", "reasons": "site-other"}, {"answer": "no", "reasons": "sites,much-ai"},
    {"answer": "no", "reasons": "ui,made-texts"}, {"answer": "no", "reasons": "again-yes"}, {"answer": "use", "reasons": "again-yes,again-no"}, {"answer": "use", "reasons": "score-3,score-4"}, {"answer": "no", "reasons": "score-3"},
])
async def test_other_answers_are_refused(data):
    assert await send(**data) == 400
    assert not sum((await support.answers()).values())


async def test_reasons_are_counted_once_per_answer():
    for reasons in ("ai", "ai,made-texts,matter-trust,sites,site-advaith,much,much-designs"):
        assert await send(answer="no", reasons=reasons, sent="true") == 201
    assert {item.name: item.count for item in await support.picked(support.REASONS)} == {support.REASONS["ai"]: 1, support.REASONS["sites"]: 1, support.REASONS["much"]: 1}
    assert [item.name for item in await support.picked(support.SITES)] == [support.SITES["site-advaith"]]


async def test_whether_they_will_use_it_again():
    assert await send(answer="looking", reasons="again-maybe", sent="true") == 201
    assert [item.name for item in await support.picked(support.AGAIN)] == ["Maybe"]


async def test_the_average_of_who_would_recommend_it():
    for key, score in ((KEY, 4), (KEY[:-1] + "2", 9)):
        assert await send(key=key, answer="use", reasons=f"often-weekly,score-{score}", sent="true") == 201
    async with AsyncTestClient(application) as client:
        assert "6.5 on average" in (await client.get("/admin/community?range=7", headers=OWNER)).text


async def test_sent_answers_are_listed_apart_from_the_others():
    assert await send(answer="no", reasons="ai") == 201
    assert await support.answers(sent=False) == {"use": 0, "looking": 0, "no": 1}
    assert [item.count for item in await support.picked(support.REASONS, sent=False)] == [1]
    assert not await support.picked(support.REASONS)
    async with AsyncTestClient(application) as client:
        page = "/admin/community?range=7"
        assert support.REASONS["ai"] not in (await client.get(page, headers=OWNER)).text
        assert support.REASONS["ai"] in (await client.get(page + "&answers=unsent", headers=OWNER)).text
    assert await send(answer="no", reasons="ai", sent="true") == 201
    assert not sum((await support.answers(sent=False)).values())
    assert (await support.answers())["no"] == 1


async def test_the_owner_and_bots_are_not_counted():
    assert await send(headers=OWNER, answer="use") == 201
    assert await send(headers={**ORIGIN, "User-Agent": "python-requests/2"}, answer="use") == 201
    assert not sum((await support.answers()).values())


async def test_the_numbers_have_whole_days_of_people_only():
    today = datetime.now(UTC).date()
    first = support.COUNTED_SINCE
    async with database.catalog_transaction(immediate=True) as conn:
        for day, bot, people in [(first, 0, 7), (first, 1, 500), (first - timedelta(days=1), 0, 900), (today, 0, 3)]:
            await conn.execute("INSERT OR REPLACE INTO visits_daily VALUES (?, 'Catalog', 0, '', '', '', '', 0, ?, ?, ?)", (day.isoformat(), bot, people, people))
    days = dict(await support.people(first + timedelta(days=2)))
    assert days == {first: 7, first + timedelta(days=1): 0}


async def test_what_people_write_is_only_for_the_owner():
    await send(answer="use", message="Secret words", sent="true")
    async with AsyncTestClient(application) as client:
        assert "Secret words" not in (await client.get("/support", headers=ORIGIN)).text
        assert "Secret words" in (await client.get("/admin/community?range=7", headers=OWNER)).text


async def test_the_question_leaves_the_pages_when_switched_off():
    async with AsyncTestClient(application) as client:
        assert "data-support" in (await client.get("/", headers=ORIGIN)).text
        assert (await client.post("/manage/switch", data={"key": "support_question"}, headers=OWNER, follow_redirects=False)).status_code == 303
        assert "data-support" not in (await client.get("/", headers=ORIGIN)).text
        assert (await client.get("/support", headers=ORIGIN)).status_code == 200


async def test_maintainers_are_only_invited_when_they_can_sign_in(monkeypatch):
    async with AsyncTestClient(application) as client:
        assert "Maintained by maintainers" not in (await client.get("/support", headers=ORIGIN)).text
        monkeypatch.setattr("shelf.web.oauth.credentials", lambda _: ("id", "secret"))
        assert "Maintained by maintainers" in (await client.get("/support", headers=ORIGIN)).text


async def test_a_reset_forgets_the_answers_and_asks_everyone_again():
    await send(answer="use")
    before = await support.current_round()
    async with AsyncTestClient(application) as client:
        assert (await client.post("/manage/support-reset", headers=ORIGIN, follow_redirects=False)).status_code == 403
        assert sum((await support.answers()).values()) == 1
        assert (await client.post("/manage/support-reset", headers=OWNER, follow_redirects=False)).status_code == 303
        assert f'data-support-round="{before + 1}"' in (await client.get("/", headers=ORIGIN)).text
    assert not sum((await support.answers()).values())
