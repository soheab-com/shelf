from datetime import UTC, datetime

import pytest

from conftest import make_library
from shelf.catalog.detection import display
from shelf.catalog.health import assess


@pytest.mark.parametrize("parents, group", [
    ([], "Python libraries"),
    (["owner/repo"], "add-ons for owner/repo"),
])
def test_star_rank_names_comparison_group(parents, group):
    row = display(make_library(1, language="Python", parents=parents, stars=500), {})
    now = datetime.now(UTC)
    health = assess(row, now=now, rank=(2, 36))
    rank = f"#2 of 36 {group} by GitHub stars"
    assert any(rank in item for item in health["pros"])
    assert any(rank in signal["detail"] for signal in health["signals"])
    unranked = assess(row, now=now, rank=(1, 1))
    assert not unranked["star_rank"]
    assert unranked["score"] == health["score"]


async def test_history_survives_run_pruning_and_deduplicates():
    from conftest import make_catalog
    from shelf.db.database import database
    from shelf.models import ScanRun
    from shelf.refresh.scan import record_health_changes

    lib = make_library(3, health_snapshot=None)
    catalog = make_catalog([lib])
    for day in (7, 8, 9):
        at = f"2026-12-{day:02d}T12:00:00+00:00"
        run = ScanRun("stars", "auto", at, finished=at)
        lib.archived = day >= 8
        record_health_changes(catalog, run, {3: lib.health_snapshot}, {})
        catalog.history = [run]
        await database.save_catalog(catalog)
        await database.save_catalog(catalog)
    history = await database.health_history(3)
    assert len(history) == 2
    assert history[0]["score"] < history[1]["score"]
    assert history[0]["reasons"][0].startswith("Health score ")
    assert len(history[0]["reasons"]) > 1
    assert not await database.health_history(4)
