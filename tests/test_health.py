from datetime import UTC, datetime, timedelta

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
        for day in [*range(1, recent * 12, 12), 92, 93, 360, 366]
    ]
    report = assess(row, now=now)
    assert report["status"] == status
    assert report["updates_90d"] == recent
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
    assert 'id="health-history"' in response.text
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
    for key in ("notice", "stats", "history", "outlook", "refresh", "reasons", "alternatives", "breakdown"):
        assert response.text.count(f'name="catalog-health-{key}"') == 1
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


def _row(now, *, created_days, activity_days, fork=False, stars=1, **pulse):
    from datetime import timedelta

    row = display(make_library(1, stars=stars, fork=fork, fork_parent="up/stream" if fork else ""), {})
    row["created"] = (now - timedelta(days=created_days)).isoformat()
    row["latest_commit"] = None
    row["recent_commits"] = row["recent_pulls"] = []
    row["star_weeks"] = []
    row["pulse"].update(pulse)
    row["pulse"]["maintenance_commits"] = [
        (f"sha{index}", (now - timedelta(days=day)).isoformat()) for index, day in enumerate(activity_days)
    ]
    return row


NOW = datetime(2026, 12, 21, tzinfo=UTC)


def test_commits_from_the_first_two_weeks_are_setup_not_upkeep():
    # A fork pushed once right after it was made, then left alone (envuladu/eris).
    report = assess(_row(NOW, created_days=43, activity_days=[43], fork=True), now=NOW)
    assert report["status"] == "new"
    assert report["status_label"] == "Just created"
    assert report["verdict"] != "new"
    assert report["outlook_tone"] != "good"
    assert not any(item.startswith("Still maintained") for item in report["pros"])


def test_a_fork_is_not_credited_with_the_originals_commits():
    report = assess(_row(NOW, created_days=60, activity_days=[70, 80, 90, 100, 200], fork=True), now=NOW)
    assert report["updates_365d"] == 0
    assert report["status"] == "new"


def test_one_burst_of_commits_is_occasional_not_maintained():
    report = assess(_row(NOW, created_days=900, activity_days=[30, 31, 32]), now=NOW)
    assert report["status"] == "sporadic"
    assert report["outlook_tone"] == "warn"


@pytest.mark.parametrize("days, status", [
    ([2, 3, 4, 5, 6], "sporadic"),         # one busy week and nothing else all year
    ([2, 20, 40, 60], "active"),           # several separate weeks in the last 3 months
    ([10, 100, 200], "maintained"),
])
def test_status_depends_on_how_activity_is_spread(days, status):
    assert assess(_row(NOW, created_days=900, activity_days=days), now=NOW)["status"] == status


def test_development_reports_the_typical_gap_between_updates():
    report = assess(_row(NOW, created_days=900, activity_days=[5, 35, 65, 95]), now=NOW)
    detail = next(signal["detail"] for signal in report["signals"] if signal["key"] == "development")
    assert "about every 4 weeks" in detail


def test_last_activity_is_exposed_for_the_last_commit_tile():
    report = assess(_row(NOW, created_days=900, activity_days=[10, 40]), now=NOW)
    assert report["last_activity"] == "2026-12-11"


def test_a_couple_of_stars_is_not_gaining_interest():
    row = _row(NOW, created_days=40, activity_days=[2, 20, 30], stars=1)
    row["star_weeks"] = [["2026-11-08", 1]]
    report = assess(row, now=NOW)
    assert not any(item.startswith("Gaining interest") for item in report["pros"])


def test_a_fork_with_no_changes_of_its_own_has_no_upkeep():
    row = _row(NOW, created_days=400, activity_days=[5, 40, 80, 150], fork=True)
    row["fork_ahead"], row["fork_behind"] = 0, 12
    report = assess(row, now=NOW)
    assert report["updates_365d"] == 0
    assert report["status"] not in ("active", "maintained")
    assert any("no changes of its own" in item for item in report["cons"])


def test_fork_history_starts_when_the_fork_was_made():
    from datetime import timedelta

    from shelf.refresh.github import pulse_since

    today = datetime(2026, 12, 21, tzinfo=UTC)
    assert pulse_since(today, "2026-11-08T17:04:29Z", fork=True) == "2026-11-08T17:04:29+00:00"
    assert pulse_since(today, "2026-11-08T17:04:29Z", fork=False) == (today - timedelta(days=365)).isoformat()
    assert pulse_since(today, "2020-01-01T00:00:00Z", fork=True) == (today - timedelta(days=365)).isoformat()


async def test_fork_comparison_lists_the_forks_own_commits(monkeypatch):
    from shelf.refresh.github import GitHub

    asked = []

    def commit(sha, day, login):
        return {"sha": sha, "author": {"login": login}, "commit": {"committer": {"date": f"2026-12-{day:02d}T10:00:00Z"}}}

    async def fake_get(self, path, *, optional=False, raw=False, **params):
        asked.append(params)
        if params["per_page"] == "1":
            return {"ahead_by": 3, "behind_by": 7, "commits": []}
        return {"ahead_by": 3, "behind_by": 7, "commits": [
            commit("a", 1, "me"), commit("b", 2, "dependabot[bot]"), commit("c", 3, "friend")]}

    monkeypatch.setattr(GitHub, "get", fake_get)
    details = {"full_name": "envuladu/eris", "default_branch": "dev",
               "parent": {"full_name": "abalabahaha/eris", "default_branch": "dev"}}
    ahead, behind, commits = await GitHub(None).fork_comparison(details)
    assert (ahead, behind) == (3, 7)
    assert commits == [("c", "2026-12-03T10:00:00Z", "friend"), ("a", "2026-12-01T10:00:00Z", "me")]
    assert asked == [{"per_page": "1"}, {"per_page": "100", "page": "1"}]
    assert await GitHub(None).fork_comparison({"full_name": "a/b", "default_branch": "main"}) == (None, None, None)


def test_a_fork_is_scored_on_its_own_commits_only():
    row = _row(NOW, created_days=400, activity_days=[2, 9, 16, 23, 30, 37], fork=True,
               committers_year=6, core_team=3, committers_quarter=5, bot_share=0.7)
    row["fork_ahead"], row["fork_behind"] = 1, 40
    row["fork_commits"] = [("x", (NOW - timedelta(days=200)).isoformat(), "me")]
    report = assess(row, now=NOW)
    assert report["updates_365d"] == 1
    assert report["contributor_count"] == 1
    assert report["status"] not in ("active", "maintained")
    assert not any("bot commits" in item for item in report["cons"])



def _upstream(status, score=80, name="stream"):
    return {"name": name, "health": {"status": status, "status_label": status.capitalize(), "score": score}}


def test_a_fork_behind_an_active_original_points_to_it():
    row = _row(NOW, created_days=400, activity_days=[200], fork=True)
    row["fork_ahead"], row["fork_behind"] = 4, 120
    report = assess(row, now=NOW, upstream=_upstream("active"))
    assert any("120 commits behind stream" in item and "still active" in item for item in report["cons"])


def test_a_fork_is_only_compared_while_still_connected_to_its_original():
    row = _row(NOW, created_days=400, activity_days=[200], fork=True)
    row["fork_ahead"] = row["fork_behind"] = None   # detached, or GitHub couldn't compare
    report = assess(row, now=NOW, upstream=_upstream("active"))
    assert not any("behind stream" in item for item in report["cons"])
    assert not any("The original" in item for item in report["cons"])


def test_a_fork_ahead_of_a_quiet_original_gets_credit():
    row = _row(NOW, created_days=400, activity_days=[5, 40, 80, 150, 250], fork=True)
    row["fork_ahead"], row["fork_behind"] = 37, 0
    report = assess(row, now=NOW, upstream=_upstream("dormant", score=30))
    assert any("37 commits ahead of stream" in item for item in report["pros"])


def test_a_fork_does_not_inherit_the_originals_releases():
    row = _row(NOW, created_days=43, activity_days=[43], fork=True)
    row["pulse"]["releases"] = ["2024-05-01", "2023-01-01", "2022-06-01"]
    row["released"] = "2024-05-01T00:00:00Z"
    report = assess(row, now=NOW)
    assert report["release_count"] == 0
    detail = next(signal["detail"] for signal in report["signals"] if signal["key"] == "releases")
    assert "No releases since the fork was made" in detail


def test_a_synced_copy_is_labelled_a_copy_not_abandoned():
    row = _row(NOW, created_days=1500, activity_days=[25, 30, 35], fork=True)
    row["fork_ahead"], row["fork_behind"] = 0, 8
    report = assess(row, now=NOW, upstream=_upstream("active"))
    assert report["status"] == "copy"
    assert report["status_label"] == "Copy"
    assert "original" in report["summary"]
    assert "No maintenance activity" not in report["summary"]


async def test_history_explains_a_change_in_how_health_is_measured():
    from conftest import make_catalog
    from shelf.catalog.health import HEALTH_MODEL
    from shelf.db.database import database
    from shelf.models import ScanRun
    from shelf.models.library import HealthSnapshot
    from shelf.refresh.scan import record_health_changes

    lib = make_library(3, health_snapshot=None)
    catalog = make_catalog([lib])
    at = "2026-12-21T12:00:00+00:00"
    old = HealthSnapshot(99, "Active", "Recommended", {"recency": 100.0}, "2026-12-20T12:00:00+00:00", model=1)
    run = ScanRun("stars", "auto", at, finished=at)
    record_health_changes(catalog, run, {3: old}, {})
    reasons = run.changes[0].health
    assert reasons[0].startswith("Health score 99 → ")
    assert any(reason.startswith("Shelf changed how Health is measured") for reason in reasons)
    assert lib.health_snapshot.model == HEALTH_MODEL

    # Later changes under the same model don't repeat the explanation.
    lib.archived = True
    later = ScanRun("stars", "auto", "2026-12-22T12:00:00+00:00", finished="2026-12-22T12:00:00+00:00")
    record_health_changes(catalog, later, {3: lib.health_snapshot}, {})
    assert not any(reason.startswith("Shelf changed") for reason in later.changes[0].health)


def test_history_events_read_as_plain_changes():
    from shelf.catalog.health import MODEL_CHANGES
    from shelf.catalog.health_history import describe

    events = describe([
        {"at": "2026-12-21T12:00:00+00:00", "score": 45, "reasons": [
            "Health score 53 → 45", MODEL_CHANGES[2], "Health status Maintained → Just created",
            "Nothing has changed since its first two weeks.",
            "Development pace 40 → 12.5 · 1 in the past year. Counts non-bot commits.",
        ]},
        {"at": "2026-12-19T12:00:00+00:00", "score": 53, "reasons": [
            "Health score 54 → 53", "Contributors 60 → 59.6 · 1 person committed in the past year",
        ]},
        {"at": "2026-12-04T12:00:00+00:00", "score": 54, "reasons": []},
    ])
    newest, middle, first = events
    assert newest["title"] == "Health measured differently"
    assert newest["subtitle"] == "Maintained → Just created"
    assert newest["model"] == MODEL_CHANGES[2]
    assert newest["notes"] == [
        "Nothing has changed since its first two weeks.",
        "Just created repositories score at most 45, however good the other signals look.",
    ]
    assert newest["factors"][0] | {"icon": None} == {
        "name": "Development pace", "icon": None, "delta": -27.5, "shown": "-28", "detail": "1 in the past year",
    }
    assert (middle["title"], middle["delta"], middle["factors"][0]["shown"]) == ("Fewer contributors", -1, "slightly down")
    assert (first["title"], first["previous"], first["delta"]) == ("First score", None, 0)


def test_licenses_are_explained_by_family():
    from shelf.web.licenses import NAMED, meaning

    assert meaning("GPL-3.0-or-later") == NAMED["GPL"] != meaning("LGPL-2.1")
    assert meaning("MIT") == NAMED["MIT"]
    assert meaning("SomethingElse-1.0") == ""


def test_only_a_poor_start_gets_a_notice():
    from datetime import UTC, datetime

    from shelf.catalog.caution import caution

    def said(status, verdict="care", last="2024-12-01", score=50):
        row = {"health": {"status": status, "verdict": verdict, "score": score, "last_activity": last}}
        return caution(row, datetime(2026, 12, 22, tzinfo=UTC))

    assert said("active", "recommended") is None
    assert said("new") is None
    assert said("sporadic") is None
    assert said("abandoned", "avoid").title == "No updates for 2 years"
    assert said("abandoned", "avoid", last="").title == "No sign of recent work"
    assert said("slowing").tone == "warn"
    assert "20 out of 100" in said("maintained", "avoid", score=20).title
    assert said("archived", "dead").tone == "bad"
