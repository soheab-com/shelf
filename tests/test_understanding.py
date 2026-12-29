"""Descriptions that Jev helps to understand. It is never really asked here."""

import msgspec
import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.catalog import understanding
from shelf.db.database import database
from shelf.refresh.http import HTTPError, Response
from shelf.web.app import application

TROLLS = "something to keep trolls out"


class Jev:
    def __init__(self, status=200, fail=False, **answers):
        self.asked, self.status, self.fail, self.answers = [], status, fail, answers

    async def send(self, method, url, **options):
        self.asked.append((url, options))
        if self.fail:
            raise HTTPError("timed out")
        return Response(self.status, {}, msgspec.json.encode({"model": "x", "answers": self.answers, "usage": {}}), url)


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_TYPESAFE_API_KEY", "test-key")
    monkeypatch.setattr(understanding, "_known", understanding.OrderedDict())
    monkeypatch.setattr(understanding, "_paused_until", 0.0)
    monkeypatch.setattr(understanding, "_day", (0, 0))
    monkeypatch.setattr(understanding, "_saved_key", None)
    understanding.KEY_FILE.unlink(missing_ok=True)


def use(monkeypatch, jev):
    monkeypatch.setattr(understanding, "transport", lambda: jev)
    return jev


MODERATION = {"moderation": {"type": "noul", "noul": 0.93}, "music": {"type": "noul", "noul": 0.4},
              "language": {"type": "choice", "choice": "Rust", "confidence": 0.3, "probabilities": {"Rust": 0.9}}, "names_language": {"type": "noul", "noul": 0.1}}


async def test_only_the_sentence_is_sent_and_only_sure_answers_count(monkeypatch):
    jev = use(monkeypatch, Jev(**MODERATION))
    found = await understanding.understand(TROLLS)
    assert found.labels == ("Moderation",) and "automod" in found.words and "rust" not in found.words
    url, options = jev.asked[0]
    sent = msgspec.json.decode(options["content"])
    assert url == understanding.URL and sent["state"] == {"description": TROLLS} and set(sent) == {"model", "state", "questions"}
    assert options["timeout"] < 5 and set(options["headers"]) == {"Authorization", "Content-Type"}
    await understanding.understand("  Something to KEEP trolls out ")
    assert len(jev.asked) == 1


@pytest.mark.parametrize("broken", [{"fail": True}, {"status": 429}, {"status": 401}])
async def test_a_failure_leaves_it_alone_for_a_while(monkeypatch, broken, caplog):
    jev = use(monkeypatch, Jev(**broken))
    assert await understanding.understand(TROLLS) == understanding.NOTHING
    assert await understanding.understand("another long description") == understanding.NOTHING
    assert len(jev.asked) == 1 and "trolls" not in caplog.text and "test-key" not in caplog.text


async def test_there_is_a_limit_per_day_and_none_without_a_key(monkeypatch):
    jev = use(monkeypatch, Jev())
    monkeypatch.setattr(understanding, "PER_DAY", 2)
    for text in ("one description", "two descriptions", "three descriptions"):
        await understanding.understand(text)
    assert len(jev.asked) == 2
    monkeypatch.delenv("SHELF_TYPESAFE_API_KEY")
    await understanding.understand("four descriptions")
    assert len(jev.asked) == 2


def results(page: str) -> str:
    """The page without its server list, which names popular libraries on every page."""
    return page.partition("<main")[2]


async def test_the_words_come_first_and_the_meaning_sorts_again(monkeypatch):
    jev = use(monkeypatch, Jev(**MODERATION))
    await database.save_catalog(make_catalog([
        make_library(91, "x/guard", description="Moderation and automod toolkit", topics=[]),
        make_library(92, "x/tunes", description="Music player", topics=[]),
    ]))
    query = "q=" + TROLLS.replace(" ", "+")
    ask, no = {"X-Shelf-Ask": "1"}, {"Cookie": "catalog-health-ai=off"}
    async with AsyncTestClient(application) as client:
        off = await client.get(f"/?intent=1&{query}", headers=no)
        assert "data-ask-ai" not in off.text + (await client.get(f"/?intent=1&{query}", headers={"X-Shelf-Typing": "1"})).text
        assert (await client.get(f"/understand?{query}", headers={**ask, **no})).json() == {"understood": []}
        assert (await client.get(f"/understand?{query}")).json() == {"understood": []}  # another site can't send the header
        first = (await client.get(f"/?intent=1&{query}")).text
        assert "data-ask-ai" in first and "x/guard" not in results(first) and not jev.asked
        assert (await client.get(f"/understand?{query}", headers=ask)).json() == {"understood": ["Moderation"]}
        html = (await client.get(f"/?intent=1&{query}")).text
        assert "Shelf understood" in html and "x/guard" in results(html) and "x/tunes" not in results(html) and "data-ask-ai" not in html
        assert "Shelf understood" not in (await client.get(f"/?intent=1&{query}", headers=no)).text and len(jev.asked) == 1
        assert "catalog-health-ai" in (await client.get("/settings/look")).text
        assert "TypeSafe" in (await client.get("/about/privacy")).text
        assert "What AI adds" in (await client.get("/about/search")).text
        monkeypatch.delenv("SHELF_TYPESAFE_API_KEY")
        assert "catalog-health-ai" not in (await client.get("/settings/look")).text
        assert "TypeSafe" not in (await client.get("/about/privacy")).text
        page = (await client.get("/about/search")).text
        assert "Describing what you need" in page and "What AI adds" not in page


OWNER = {"X-Shelf-Owner": "1", "Origin": "http://testserver.local"}


async def test_the_owner_saves_a_key_that_works(monkeypatch, caplog):
    monkeypatch.delenv("SHELF_TYPESAFE_API_KEY")
    jev = use(monkeypatch, Jev(status=401))
    secret = "ts-secret-0123456789"
    await database.save_catalog(make_catalog([make_library(93, "x/guard", description="Moderation and automod toolkit", topics=[])]))
    async with AsyncTestClient(application) as client:
        async def post(**data):
            response = await client.post("/manage/ai-key", data=data, headers=OWNER, follow_redirects=False)
            return response.headers["location"].split("?")[1]

        assert (await client.post("/manage/ai-key", data={"key": secret}, headers={"Origin": OWNER["Origin"]})).status_code == 403
        assert await post(key="not a key") == "failed=ai-shape" and not jev.asked
        assert await post(key=secret) == "failed=ai-refused" and not understanding.available()
        jev.status = 200
        assert await post(key=secret) == "done=ai-key" and understanding.available()
        assert understanding.KEY_FILE.read_text() == secret and understanding.KEY_FILE.stat().st_mode & 0o777 == 0o600
        monkeypatch.setattr(understanding, "_saved_key", None)  # after a restart
        jev.answers = MODERATION
        html = (await client.get("/admin/ai?try=keep+trolls+out", headers=OWNER)).text
        assert "Found with Jev" in html and "93%" in html and secret not in html + caplog.text
        assert await post(remove="1") == "done=ai-off" and not understanding.available() and not understanding.KEY_FILE.exists()
        assert (await client.get("/admin/ai")).status_code == 403


def test_a_language_only_counts_when_one_is_named():
    answers = {"names_language": understanding.Answer("noul", noul=0.95),
               "language": understanding.Answer("choice", choice="C#", probabilities={"C#": 0.9})}
    assert understanding.read(answers).labels == ("C#",)
    answers["names_language"].noul = 0.4
    assert understanding.read(answers) == understanding.NOTHING


def test_the_language_someone_asks_for_comes_first():
    from shelf.catalog.intent_search import rank_intent
    from shelf.catalog.search import SearchEntry

    def row(id: int, name: str, language: str, description: str) -> dict:
        found = {"id": id, "name": name, "repository": f"someone/{name}", "language": language, "description": description, "fork_parent": "",
                 "fork_source": "", "topics": [], "features": [], "maintainers": [], "parents": [], "packages": []}
        return {**found, "search_entry": SearchEntry.from_row(found)}

    rows = [row(1, "raidmod", "TypeScript", "moderation automod spam"), row(2, "ferris", "Rust", "moderation and gateway and cache and voice")]
    meant = ("moderation", "automod", "spam", "rust")
    first = lambda scores: max(scores, key=scores.get)
    assert first(rank_intent("punish spammers in rust", rows, meant)) == 1
    assert first(rank_intent("punish spammers in rust", rows, meant, ("Rust",))) == 2
    # A name that was typed exactly still wins.
    assert first(rank_intent("raidmod", rows, meant, ("Rust",))) == 1
