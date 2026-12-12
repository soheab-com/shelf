"""Shared display rows: stale-while-rebuilding, incremental rows and the collector pause."""

from __future__ import annotations

import gc

from conftest import make_catalog, make_library

from shelf import memory
from shelf.db.database import database
from shelf.web import assessment


async def test_rows_are_rebuilt_only_for_changed_libraries():
    await database.save_catalog(make_catalog([make_library(1), make_library(2)]))
    _, first = await assessment.assessed_catalog()
    before = {row["id"]: row for row in assessment._built.rows}

    changed = make_library(2, description="A new description")
    await database.save_catalog(make_catalog([make_library(1), changed]))
    await assessment.fresh()
    after = {row["id"]: row for row in assessment._built.rows}

    assert after[1] is before[1]
    assert after[2] is not before[2]
    assert after[2]["description"] == "A new description"


async def test_pages_keep_previous_rows_while_a_rebuild_runs():
    await database.save_catalog(make_catalog([make_library(1)]))
    await assessment.assessed_catalog()
    await database.save_catalog(make_catalog([make_library(1), make_library(3)]))

    _, stale = await assessment.assessed_catalog()
    assert [row["id"] for row in stale] == [1]

    await assessment.fresh()
    _, current = await assessment.assessed_catalog()
    assert sorted(row["id"] for row in current) == [1, 3]


async def test_library_lookup_waits_for_a_pending_rebuild():
    await database.save_catalog(make_catalog([make_library(1)]))
    await assessment.assessed_catalog()
    await database.save_catalog(make_catalog([make_library(1), make_library(4, "new/library")]))

    assert await assessment.library_id("NEW/Library") == 4
    assert await assessment.library_id("missing/repo") is None


def test_collector_is_resumed_after_a_failed_build():
    assert gc.isenabled()
    try:
        with memory.building():
            assert not gc.isenabled()
            raise RuntimeError
    except RuntimeError:
        pass
    assert gc.isenabled()
    memory.release()
