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


@pytest.mark.parametrize("recent, status", [(6, "active"), (0, "maintained")])
def test_update_info_uses_rolling_windows(recent, status):
    from datetime import timedelta

    now = datetime(2026, 12, 13, tzinfo=UTC)
    row = display(make_library(1), {})
    row["latest_commit"] = None
    row["recent_commits"] = row["recent_pulls"] = []
    row["pulse"]["maintenance_commits"] = [
        (str(day), (now - timedelta(days=day)).isoformat())
        for day in [*range(1, recent + 1), 90, 91, 365, 366]
    ]
    report = assess(row, now=now)
    assert report["status"] == status
    assert report["updates_90d"] == recent + 1
    assert report["updates_365d"] == recent + 3
    assert report["activity_reason"] in report["pros"]


async def test_update_info_links_to_activity():
    from litestar.testing import AsyncTestClient

    from conftest import make_catalog
    from shelf.db.database import database
    from shelf.web.app import application

    await database.save_catalog(make_catalog([make_library(1, "owner/repo")]))
    async with AsyncTestClient(application) as client:
        response = await client.get("/library/owner/repo/health")
    assert response.status_code == 200
    assert '<details class="health-history">' in response.text
    assert "The graph will appear" not in response.text
    assert "<summary>Details</summary>" not in response.text
    trend = response.text.split('data-factor="interest"', 1)[1].split('</li>', 1)[0]
    assert 'class="health-spark"' in trend
    assert response.text.count('class="health-spark"') == 1
    assert response.text.count('id="health-update-info"') == 1
    assert response.text.count('popovertarget="health-update-info"') >= 2
    assert "/library/owner/repo/pulls?activity_state=merged" in response.text


async def test_health_visibility_switches():
    from litestar.testing import AsyncTestClient

    from shelf.web.app import application

    async with AsyncTestClient(application) as client:
        response = await client.get("/settings/health")
    assert response.status_code == 200
    for key in ("stats", "history", "outlook", "refresh", "reasons", "alternatives", "breakdown"):
        assert response.text.count(f'data-health-setting="{key}"') == 1
        assert f'for="catalog-health-{key}"' in response.text


async def test_history_hides_repeated_scores_but_keeps_reversals():
    from shelf.db.database import database

    async with database.catalog_transaction() as conn:
        await conn.executemany(
            "INSERT INTO health_history VALUES (?, ?, ?, ?)",
            [(7, f"2026-12-0{day}", score, "[]")
             for day, score in enumerate([83, 83, 82, 82, 83, 83], 1)],
        )
    history = await database.health_history(7)
    assert [(item["at"], item["score"]) for item in history] == [
        ("2026-12-05", 83), ("2026-12-03", 82), ("2026-12-01", 83),
    ]
