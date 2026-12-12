"""Database upserts, FK safety, unchanged-save zero-write behavior, and reviews asqlite pool."""

from __future__ import annotations

import pytest

from conftest import make_catalog, make_library
from shelf.db.database import database
from shelf.web import feedback


async def test_save_catalog_fk_ordering_and_stale_edit_exclusion_ids() -> None:
    lib1 = make_library(101, "owner/one")
    lib2 = make_library(102, "owner/two")
    catalog = make_catalog([lib1, lib2])
    catalog.edits = {101: {"name": "One Edited"}, 102: {"name": "Two Edited"}}
    catalog.excluded = [102]
    await database.save_catalog(catalog)

    # Removing lib2 from libraries even when stale ids remain in edits/excluded must stay FK-safe.
    catalog.libraries.pop(102)
    await database.save_catalog(catalog)

    loaded = await database.load_catalog()
    assert set(loaded.libraries) == {101}
    assert loaded.edits == {101: {"name": "One Edited"}}
    assert loaded.excluded == []


async def test_save_library_preserves_foreign_key_children() -> None:
    lib = make_library(201, "owner/fk-child", stars=10)
    catalog = make_catalog([lib])
    catalog.edits = {201: {"description": "Custom"}}
    catalog.excluded = [201]
    await database.save_catalog(catalog)

    # Updating the parent row must not violate edits/exclusions foreign keys.
    await database.save_library(make_library(201, "owner/fk-child", stars=25))

    loaded = await database.load_catalog()
    assert loaded.libraries[201].stars == 25
    assert loaded.edits == {201: {"description": "Custom"}}
    assert loaded.excluded == [201]


async def test_unchanged_save_catalog_performs_zero_writes() -> None:
    catalog = make_catalog([make_library(301, "owner/same", stars=42)])
    catalog.edits = {301: {"name": "Same"}}
    await database.save_catalog(catalog)
    revision_before = await database.catalog_cache_key()

    async with database.catalog_connection() as conn:
        changes_before = (await conn.fetchone("SELECT total_changes()"))[0]

    await database.save_catalog(catalog)

    async with database.catalog_connection() as conn:
        changes_after = (await conn.fetchone("SELECT total_changes()"))[0]

    assert changes_after == changes_before
    assert await database.catalog_cache_key() == revision_before


async def test_reviews_asqlite_pool_transactions_and_invalidation() -> None:
    await feedback.open_pool()
    rev0 = feedback.reviews_revision()

    # Rollback on error must not bump reviews_revision or persist rows.
    with pytest.raises(RuntimeError):
        async with feedback.reviews_transaction(immediate=True, reviews=True) as db:
            await db.execute(
                "INSERT INTO posts VALUES (?, 'review', 'u1', 'user', 'User', '', 'Nice', 5.0, '2026-12-12T00:00:00+00:00')",
                (401,),
            )
            raise RuntimeError("abort")

    assert feedback.reviews_revision() == rev0
    _, reviews = await feedback.health_inputs(False, True)
    assert 401 not in reviews

    # Committed review write bumps reviews_revision and is visible to health_inputs.
    async with feedback.reviews_transaction(immediate=True, reviews=True) as db:
        await db.execute(
            "INSERT INTO posts VALUES (?, 'review', 'u1', 'user', 'User', '', 'Great lib', 4.5, '2026-12-12T00:00:00+00:00')",
            (401,),
        )

    assert feedback.reviews_revision() == rev0 + 1
    _, reviews = await feedback.health_inputs(False, True)
    assert reviews[401] == (1, 4.5)

    # View increments work through the pool and are read via health_inputs.
    await feedback.increment_library_views(401)
    views, _ = await feedback.health_inputs(True, False)
    assert views[401] >= 1

    await feedback.close_pool()
