"""Text matching shared by catalog results and autocomplete."""

from __future__ import annotations

import re
from dataclasses import dataclass
from functools import lru_cache
from typing import Any

SEPARATORS = re.compile(r"[\s._/\-]+")


def normalize(text: str) -> str:
    return SEPARATORS.sub(" ", text.casefold()).strip()


def typo_budget(word: str) -> int:
    if 4 <= len(word) <= 64:
        return 1 if len(word) < 8 else 2
    return 0


@lru_cache(maxsize=16_384)
def typo_distance(word: str, candidate: str, limit: int) -> int:
    """Bounded edit distance with adjacent transpositions."""
    outside = limit + 1
    if abs(len(word) - len(candidate)) > limit:
        return outside
    if word == candidate:
        return 0

    previous_previous: list[int] = []
    previous = list(range(len(candidate) + 1))
    for i, character in enumerate(word, start=1):
        current = [i] + [outside] * len(candidate)
        for j in range(max(1, i - limit), min(len(candidate), i + limit) + 1):
            current[j] = min(
                previous[j] + 1,
                current[j - 1] + 1,
                previous[j - 1] + (character != candidate[j - 1]),
            )
            if (
                i > 1 and j > 1
                and character == candidate[j - 2]
                and word[i - 2] == candidate[j - 1]
            ):
                current[j] = min(current[j], previous_previous[j - 2] + 1)
        previous_previous, previous = previous, current
    return previous[-1]


@dataclass(frozen=True, slots=True)
class SearchEntry:
    identities: tuple[str, ...]
    compact_identities: tuple[str, ...]
    text: str
    identity_words: frozenset[str]
    keywords: frozenset[str]

    @classmethod
    def from_row(cls, row: dict[str, Any]) -> SearchEntry:
        identities = (
            normalize(row["name"]),
            normalize(row["repository"].rsplit("/", 1)[-1]),
            normalize(row["repository"]),
        )
        fields = (
            row["repository"],
            row["name"],
            row["language"],
            row["fork_parent"] or "",
            row["fork_source"] or "",
            *row["topics"],
            *row["features"],
            *row["maintainers"],
            *row["parents"],
            *(package.get("name") or "" for package in row["packages"]),
        )
        metadata = normalize(" ".join(fields))
        return cls(
            identities=identities,
            compact_identities=tuple(name.replace(" ", "") for name in identities),
            text=f"{metadata} {normalize(row['description'])}",
            identity_words=frozenset(word for name in identities for word in name.split()),
            keywords=frozenset(metadata.split()),
        )

    def score(self, query: str, terms: list[str], compact: str) -> int:
        if query in self.identities:
            return 9
        if compact in self.compact_identities:
            return 8
        if any(name.startswith(query) for name in self.identities):
            return 7
        if all(term in self.text for term in terms):
            if all(any(term in name for name in self.identities) for term in terms):
                return 6
            return 5

        budget = typo_budget(compact)
        if budget:
            closest = min(
                typo_distance(compact, name, budget) for name in self.compact_identities
            )
            if closest <= budget:
                return 5 - closest

        identity_match = True
        for term in terms:
            if term in self.text:
                identity_match &= any(term in name for name in self.identities)
                continue
            budget = typo_budget(term)
            if not budget:
                return 0
            if any(typo_distance(term, word, budget) <= budget for word in self.identity_words):
                continue
            if not any(typo_distance(term, word, budget) <= budget for word in self.keywords):
                return 0
            identity_match = False
        return 2 if identity_match else 1
