"""Moderation suggestion model."""

from __future__ import annotations

import msgspec


class Suggestion(msgspec.Struct, frozen=True):
    id: int
    library: int
    repository: str
    field: str
    value: str
    note: str
    created: str
