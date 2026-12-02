"""Text matching shared by catalog results and autocomplete."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

SEPARATORS = re.compile(r"[\s._/\-]+")


def normalize(text: str) -> str:
    return SEPARATORS.sub(" ", text.casefold()).strip()


@dataclass(frozen=True, slots=True)
class SearchEntry:
    identities: tuple[str, ...]
    compact_identities: tuple[str, ...]
    text: str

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
            row["description"],
            row["language"],
            row["fork_parent"] or "",
            row["fork_source"] or "",
            *row["topics"],
            *row["features"],
            *row["maintainers"],
            *row["parents"],
            *(package.get("name") or "" for package in row["packages"]),
        )
        return cls(
            identities=identities,
            compact_identities=tuple(name.replace(" ", "") for name in identities),
            text=normalize(" ".join(fields)),
        )

    def score(self, query: str, terms: list[str], compact: str) -> int:
        if query in self.identities:
            return 5
        if compact in self.compact_identities:
            return 4
        if any(name.startswith(query) for name in self.identities):
            return 3
        if not all(term in self.text for term in terms):
            return 0
        if all(any(term in name for name in self.identities) for term in terms):
            return 2
        return 1
