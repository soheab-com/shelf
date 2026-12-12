import pytest

from shelf.catalog.search import SearchEntry, normalize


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
