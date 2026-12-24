"""Rank free-text requests against the catalog using local TF-IDF vectors."""

from collections import Counter
from collections.abc import Container, Iterable
from math import log, sqrt
import re
from typing import Any

from shelf.catalog.search import normalize

WORDS = re.compile(r"[a-z0-9]+(?:[+#]+)?")
STOP_WORDS = frozenset("""
    a an and are as at be bot bots can could discord does find for have i in is
    it library libraries looking me my need of on or please repo repositories
    repository search show supports that the to use want which with works would you
""".split())
CONCEPTS = (
    ("music audio voice sound songs playback", "lavalink player opus ffmpeg"),
    ("slash command commands interaction interactions", "appcommands applicationcommands"),
    ("moderate moderation moderator", "automod antispam"),
    ("docs documentation documented guides tutorials", "sphinx mkdocs"),
    ("javascript js node nodejs", "npm"),
    ("typescript ts", "deno bun"),
    ("python py", "pypi asyncio"),
    ("dotnet csharp c#", "nuget"),
    ("rust", "cargo"),
    ("dashboard frontend web", "oauth oauth2"),
)

# How much a related word counts, next to one they used themselves.
RELATED = 0.32
# The exact name of a library, above anything else.
NAMED = 10.0
# What scores less than this part of the best match is left out.
WEAK = 0.35
# Less than a word they used themselves, more than one that is only related to it.
MEANT = 0.6
# How much more a library counts when it is in the language they asked for.
SAME_LANGUAGE = 2.0


def tokens(text: str) -> set[str]:
    return set(WORDS.findall(text.casefold())) - STOP_WORDS


def rank_intent(query: str, rows: list[dict[str, Any]], meant: Iterable[str] = (),
                languages: Container[str] = ()) -> dict[int, float]:
    """Fit term weights to candidate metadata and score by cosine similarity. `meant` are words for what the
    description means without using them, and `languages` the ones it asks for (see understanding.py)."""
    terms = tokens(query)
    weights = dict.fromkeys(terms, 1.0)
    for aliases, related in CONCEPTS:
        aliases = aliases.split()
        if terms.intersection(aliases):
            for word in (*aliases, *related.split()):
                weights.setdefault(word, RELATED)

    for word in meant:
        weights[word] = max(weights.get(word, 0), MEANT)

    documents = [(row, tokens(row["search_entry"].text)) for row in rows]
    frequency = Counter(word for _, words in documents for word in words)
    idf = {word: 1 + log((len(rows) + 1) / (count + 1)) for word, count in frequency.items()}
    active_weights = {word: weight * idf[word] for word, weight in weights.items() if word in idf}
    length = sqrt(sum(weight**2 for weight in active_weights.values()))
    scores, named = {}, set()
    normalized = normalize(query)
    for row, words in documents:
        entry = row["search_entry"]
        if normalized in entry.identities or normalized.replace(" ", "") in entry.compact_identities:
            named.add(row["id"])
            scores[row["id"]] = NAMED
            continue
        overlap = words & active_weights.keys()
        if not overlap:
            continue
        magnitude = sqrt(sum(idf[word] ** 2 for word in words))
        scores[row["id"]] = sum(idf[word] * active_weights[word] for word in overlap) / (length * magnitude)
        if row.get("language") in languages:
            scores[row["id"]] *= SAME_LANGUAGE
    # Discard weak matches that only share a generic word with a strong result.
    strongest = max((score for key, score in scores.items() if key not in named), default=0.0)
    return {key: score for key, score in scores.items() if score >= strongest * WEAK}
