"""Discovery cursor, state, and run outcome models."""

from __future__ import annotations

from collections import Counter
from datetime import UTC, datetime, timedelta

import msgspec

# After reading a search to the end, the deep crawl leaves it alone this long: the recent sweep already
# sees anything new or changed in it, so reading it again straight away would only repeat what's known.
REST = timedelta(days=28)


class Cursor(msgspec.Struct, omit_defaults=True):
    """Where one search's deep crawl stands: the date range (slice) and page it reads next."""

    slice: int = 0
    page: int = 1
    # Ranges of last push ("2025-06-01..2026-06-01"), newest first; empty before a pass starts.
    slices: list[str] = msgspec.field(default_factory=list)
    passes: int = 0
    # When the last full pass ended.
    finished: str | None = None

    def resting(self) -> bool:
        return bool(self.finished) and datetime.fromisoformat(
            self.finished
        ) + REST > datetime.now(UTC)


class State(msgspec.Struct, omit_defaults=True):
    # Each search's place. Its ranges were once by creation date, stored as "cursors"; those are dropped.
    places: dict[str, Cursor] = msgspec.field(default_factory=dict)
    # When the last recent sweep ran, so the next one reads back to there.
    swept: str | None = None
    # Which search the deep crawl starts with next, so the page budget rotates fairly.
    turn: int = 0


class Outcome(msgspec.Struct):
    added: list[str] = msgspec.field(default_factory=list)
    failed: int = 0
    searches: int = 0
    candidates: int = 0
    reasons: Counter[str] = msgspec.field(default_factory=Counter)
