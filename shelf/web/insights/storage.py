"""How big the database is, and what takes the space."""

from __future__ import annotations

import os
from datetime import UTC, datetime

import msgspec

from shelf.db.database import database
from shelf.refresh import refresher
from shelf.web.insights.base import Filters

FIELDS = {"sort": ""}
SORTS = {"size": "Largest", "growth": "Grew most", "rows": "Most rows", "name": "Name"}


class TableRow(msgspec.Struct):
    name: str
    rows: int
    size: int
    growth: int | None


class Report(msgspec.Struct):
    size: int
    before: int
    """The first size known in the period."""
    before_day: str
    slim: int
    total: int
    chart: list[tuple[str, int]]
    tables: list[TableRow]


async def table_sizes(conn: object) -> dict[str, int]:
    return dict(await conn.fetchall(  # type: ignore[attr-defined]
        "SELECT name, sum(pgsize) FROM dbstat WHERE name NOT LIKE 'sqlite_%' GROUP BY name"))


async def record(now: datetime | None = None) -> None:
    """Store today's database size once a day."""
    day = (now or datetime.now(UTC)).date().isoformat()
    async with database.catalog_transaction() as conn:
        if await conn.fetchone("SELECT 1 FROM db_sizes WHERE day = ?", (day,)):
            return
        sizes = await table_sizes(conn)
    size = os.path.getsize(database.catalog_path)
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute(
            "INSERT OR IGNORE INTO db_sizes VALUES (?, ?, ?)", (day, size, msgspec.json.encode(sizes).decode()))


async def report(filters: Filters) -> Report:
    await record()
    period = filters.period
    async with database.catalog_transaction() as conn:
        known = await conn.fetchall("SELECT day, bytes, tables FROM db_sizes WHERE day BETWEEN ? AND ? ORDER BY day", period.bounds)
        names = {row[0] for row in await conn.fetchall("SELECT name FROM sqlite_master WHERE type = 'table'")}
        before = msgspec.json.decode(known[0][2], type=dict[str, int]) if known else {}
        tables = [
            TableRow(
                name=name, size=size, growth=size - before[name] if name in before else None,
                rows=(await conn.fetchone(f'SELECT count(*) FROM "{name}"'))[0],
            )
            for name, size in (await table_sizes(conn)).items() if name in names
        ]
    order = {
        "size": lambda table: -table.size, "growth": lambda table: -(table.growth or 0),
        "rows": lambda table: -table.rows, "name": lambda table: table.name,
    }
    tables.sort(key=order[filters["sort"]])
    states = await refresher.load_states()
    return Report(
        size=os.path.getsize(database.catalog_path),
        before=known[0][1] if known else 0,
        before_day=known[0][0] if known else "",
        slim=sum(state.slim for state in states.values()),
        total=len(states),
        # Sizes don't add up, so a long period shows the days there are.
        chart=[(day, size) for day, size, _ in known],
        tables=tables,
    )
