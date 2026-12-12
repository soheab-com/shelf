"""Read-only view of the catalog database's tables for the admin."""

from __future__ import annotations

from typing import Any

import msgspec

from shelf.db import packing
from shelf.db.database import database

PAGE_SIZE = 50


class Page(msgspec.Struct):
    columns: list[str]
    rows: list[list[str]]
    total: int
    filter_column: str | None
    next: int | None
    previous: int | None


async def tables() -> list[str]:
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        )
    return [row[0] for row in rows]


def show(value: Any) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, bytes):
        try:
            text = packing.decompress(value).decode()
        except Exception:
            return f"<{len(value):,} bytes>"
        preview = text[:200] + ("…" if len(text) > 200 else "")
        return f"<{len(value):,} bytes> {preview}"
    text = str(value)
    return text[:200] + ("…" if len(text) > 200 else "")


async def rows(
    name: str, *, offset: int = 0, q: str = "", known: list[str] | None = None
) -> Page:
    """One page of a table. `name` must be one of `tables()` (pass `known` if already read)."""
    if name not in (known if known is not None else await tables()):
        raise KeyError(name)
    async with database.catalog_transaction() as conn:
        info = await conn.fetchall(f'PRAGMA table_info("{name}")')
        columns = [row[1] for row in info]
        text_column = next(
            (row[1] for row in info if (row[2] or "").upper() == "TEXT"), None
        )
        where, params = "", ()
        if q and text_column:
            where, params = f' WHERE "{text_column}" LIKE ?', (f"%{q}%",)
        total = (await conn.fetchone(f'SELECT count(*) FROM "{name}"{where}', params))[0]
        page = await conn.fetchall(
            f'SELECT * FROM "{name}"{where} LIMIT ? OFFSET ?', (*params, PAGE_SIZE, offset)
        )
    return Page(
        columns=columns,
        rows=[[show(value) for value in row] for row in page],
        total=total,
        filter_column=text_column,
        next=offset + PAGE_SIZE if offset + PAGE_SIZE < total else None,
        previous=max(0, offset - PAGE_SIZE) if offset else None,
    )
