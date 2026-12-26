import pytest

from shelf.catalog.search import SearchEntry, normalize

pytestmark = pytest.mark.no_database


@pytest.fixture
def library_search() -> SearchEntry:
    return SearchEntry.from_row({
        "name": "discord.py",
        "repository": "Rapptz/discord.py",
        "description": "A library for the Discord API",
        "language": "Python",
        "fork_parent": None,
        "fork_source": None,
        "topics": [],
        "features": ["Interactions"],
        "maintainers": [],
        "parents": [],
        "packages": [],
    })


def score(entry: SearchEntry, value: str) -> int:
    query = normalize(value)
    return entry.score(query, query.split(), query.replace(" ", ""))


def test_fuzzy_search_corrects_typos_and_keeps_exact_match_ahead(library_search):
    exact = score(library_search, "discord.py")
    assert 0 < score(library_search, "disocrd.py") < exact
    assert 0 < score(library_search, "dscordpy") < exact
    assert 0 < score(library_search, "discrod pythno") < exact
    assert 0 < score(library_search, "interactons") < exact


def test_fuzzy_search_requires_all_terms_and_avoids_short_typos(library_search):
    assert score(library_search, "discrod rust") == 0
    assert score(library_search, "pzz") == 0


def test_description_search_ranks_matching_language_and_use_case():
    from types import SimpleNamespace

    from shelf.catalog.intent_search import NAMED, rank_intent

    def row(id, name, text):
        return {
            "id": id,
            "search_entry": SimpleNamespace(
                text=text, identities=(name,), compact_identities=(name.replace(" ", ""),),
            ),
        }

    rows = [
        row(1, "audio tools", "python music library voice opus playback"),
        row(2, "mod tools", "python automod moderation admin commands"),
        row(3, "web kit", "javascript oauth dashboard"),
    ]
    scores = rank_intent("I want a Python library that can play music in voice channels", rows)
    assert max(scores, key=scores.get) == 1
    assert 3 not in scores
    assert rank_intent("audio-tools", rows)[1] == NAMED
    assert rank_intent("show me a repository", rows) == {}
