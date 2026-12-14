from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta

from shelf.catalog import priority
from shelf.refresh import ratelimits, refresher
from shelf.refresh.github import GitHub
from shelf.db.database import database
from shelf.refresh.http import RateLimitBudgetExceeded
from shelf.models import ScanRun
from conftest import FakeResponse, make_catalog, make_library

NOW = datetime(2026, 12, 10, 12, tzinfo=UTC)


def signals(catalog, scores=None):
    scores = scores or {}
    return {key: priority.Signals(stars=scores.get(key, key), total=len(catalog.libraries))
            for key in catalog.libraries}


class Log:
    def __init__(self):
        self.lines = []

    async def add(self, text, level="info"):
        self.lines.append((level, text))


class FakeHTTP:
    def __init__(self):
        self.calls = 0
        self.limits = {}
        self.authorization = {}
        self.payload = None

    @asynccontextmanager
    async def request(self, method, path, **kwargs):
        self.calls += 1
        yield FakeResponse(200, payload=self.payload)


class FakeGitHub:
    def __init__(self, calls_each=4, fail_on=None, gone=()):
        self.http = FakeHTTP()
        self.calls_each, self.fail_on, self.gone = calls_each, fail_on, set(gone)
        self.seen = []

    async def refresh(self, library, *, slim=False):
        self.seen.append(library.id)
        if self.fail_on is not None and len(self.seen) == self.fail_on:
            raise RateLimitBudgetExceeded()
        self.http.calls += self.calls_each
        if library.id in self.gone:
            return None
        return library


async def make_all_due(catalog, ids):
    await refresher.rescore(catalog, NOW, signals(catalog))
    for key in ids:
        await refresher.queue_now(key, NOW - timedelta(minutes=1))


async def test_first_rescore_spreads_due_times():
    catalog = make_catalog([make_library(i) for i in range(1, 822)])
    await refresher.rescore(catalog, NOW, signals(catalog))
    due = await refresher.due("library", NOW + timedelta(minutes=1), 2000, longest=72)
    assert len(due) < 821 * 0.05


async def test_due_puts_overdue_first():
    catalog = make_catalog([make_library(1), make_library(2)])
    await refresher.rescore(catalog, NOW, signals(catalog, {1: 1, 2: 100000}))
    await refresher.update(1, last_refreshed=(NOW - timedelta(hours=100)).isoformat(),
                           next_due=(NOW - timedelta(hours=1)).isoformat())
    await refresher.update(2, last_refreshed=(NOW - timedelta(hours=7)).isoformat(),
                           next_due=(NOW - timedelta(hours=1)).isoformat())
    due = await refresher.due("library", NOW, 10, longest=72)
    assert [s.repository_id for s in due] == [1, 2]


async def test_run_stops_at_budget_and_keeps_rest_due():
    catalog = make_catalog([make_library(i) for i in range(1, 6)])
    await make_all_due(catalog, range(1, 6))
    github, run = FakeGitHub(calls_each=4), ScanRun(action="refresh-due:library", trigger="auto", started="")
    await refresher.run_due(github, catalog, "library", 8, Log(), run, {})
    assert run.refreshed == 2
    still = await refresher.due("library", datetime.now(UTC), 10, longest=72)
    assert len(still) == 3


async def test_refresh_checkpoints_persist_without_invalidating_scores_until_final_save():
    catalog = make_catalog([make_library(1), make_library(2)])
    await database.save_catalog(catalog)
    revision = await database.catalog_cache_key()
    await make_all_due(catalog, [1, 2])
    for library in catalog.libraries.values():
        library.stars += 10
    run = ScanRun(action="refresh-due:library", trigger="auto", started="")
    await refresher.run_due(FakeGitHub(), catalog, "library", 8, Log(), run, {})

    assert run.refreshed == 2
    stored = await database.load_catalog()
    assert all(stored.libraries[k].stars == lib.stars for k, lib in catalog.libraries.items())
    assert await database.catalog_cache_key() == revision
    await database.save_catalog(catalog)
    assert await database.catalog_cache_key() != revision


async def test_rate_limit_mid_run_marks_nothing_extra():
    catalog = make_catalog([make_library(i) for i in range(1, 6)])
    await make_all_due(catalog, range(1, 6))
    github, run = FakeGitHub(fail_on=3), ScanRun(action="refresh-due:library", trigger="auto", started="")
    await refresher.run_due(github, catalog, "library", 400, Log(), run, {})
    states = await refresher.load_states()
    assert sum(1 for s in states.values() if s.last_refreshed) == 2
    assert run.refreshed == 2 and run.total == 2


async def test_gone_repo_postponed_by_max_interval():
    catalog = make_catalog([make_library(1)])
    await make_all_due(catalog, [1])
    github, run = FakeGitHub(gone=[1]), ScanRun(action="refresh-due:library", trigger="auto", started="")
    before = datetime.now(UTC)
    await refresher.run_due(github, catalog, "library", 400, Log(), run, {})
    state = await refresher.get(1)
    assert datetime.fromisoformat(state.next_due) >= before + timedelta(hours=72)
    assert run.gone == ["owner1/repo1"]


async def test_stars_pass_skips_missing_repos():
    catalog = make_catalog([make_library(1, stars=1), make_library(2, stars=1)])
    github, log = FakeGitHub(), Log()
    github.http.payload = {"data": {
        "r0": {"databaseId": 1, "stargazerCount": 50, "pushedAt": "2026-12-09T00:00:00Z", "isArchived": False},
        "r1": None,
    }}
    assert await refresher.stars_pass(github, catalog, log) == 1
    assert catalog.libraries[1].stars == 50 and catalog.libraries[2].stars == 1
    assert ("warn", "owner2/repo2: not found by the stars pass.") in log.lines
    assert github.http.calls == 1


async def test_slim_refresh_drops_heavy_fields(monkeypatch):
    lib = make_library(1)
    assert lib.recent_commits

    async def fake_inspect(self, repo, **kwargs):
        assert kwargs["slim"] is True
        fresh = make_library(1, recent_commits=None, recent_pulls=None, recent_issues=None,
                             top_forks=None, recent_forks=None, pulse=None)
        return fresh

    async def fake_graphql(self, name, **kwargs):
        return {}

    async def fake_get(self, path, **kwargs):
        return {"id": 1, "full_name": lib.repository, "fork": False}

    monkeypatch.setattr(GitHub, "inspect", fake_inspect)
    monkeypatch.setattr(GitHub, "graphql_repository", fake_graphql)
    monkeypatch.setattr(GitHub, "graphql_metadata", lambda self, g, i: None)
    monkeypatch.setattr(GitHub, "get", fake_get)
    result = await GitHub.__new__(GitHub).refresh(lib, slim=True)
    assert result.recent_commits is None and result.top_forks is None
    assert result.pulse == lib.pulse


async def test_manual_only_never_due():
    catalog = make_catalog([make_library(1, archived=True)])
    await refresher.rescore(catalog, NOW, signals(catalog))
    state = await refresher.get(1)
    assert state.interval_hours is None and state.next_due is None


def test_budget_follows_reserve():
    limit = ratelimits.Limit(5000, 400, 2_000_000_000, "")
    assert ratelimits.below_reserve(limit)


async def test_postponed_repo_stays_postponed_after_rescore():
    catalog = make_catalog([make_library(1)])
    await make_all_due(catalog, [1])
    await refresher.update(1, last_refreshed=(NOW - timedelta(days=2)).isoformat())
    await refresher.postpone(1, 504, NOW)
    await refresher.rescore(catalog, NOW + timedelta(hours=1), signals(catalog))
    state = await refresher.get(1)
    assert datetime.fromisoformat(state.next_due) >= NOW + timedelta(hours=504)


async def test_rescore_is_atomic(monkeypatch):
    catalog = make_catalog([make_library(1), make_library(2)])
    await refresher.rescore(catalog, NOW, signals(catalog))
    await refresher.update(1, pinned_hours=12.0)
    calls = {"n": 0}
    original = refresher.to_row

    def broken(state):
        calls["n"] += 1
        if calls["n"] == 2:
            raise RuntimeError("crash mid-write")
        return original(state)

    monkeypatch.setattr(refresher, "to_row", broken)
    try:
        await refresher.rescore(catalog, NOW, signals(catalog))
    except RuntimeError:
        pass
    monkeypatch.setattr(refresher, "to_row", original)
    states = await refresher.load_states()
    assert len(states) == 2 and states[1].pinned_hours == 12.0


def test_refresh_runs_stop_instead_of_waiting_for_the_limit():
    from shelf.refresh.scan import rate_wait_budget

    assert rate_wait_budget("refresh-due:library") == 0
    assert rate_wait_budget("stars") == 0
    assert rate_wait_budget("discover") == 300
    assert rate_wait_budget("refresh-all") is None


def test_paused_runs_are_not_kept_and_not_retried_every_minute():
    from shelf.refresh.scan import keep_in_history
    from shelf.refresh.scheduler import next_runs
    from shelf.models import ScanRun

    paused = ScanRun(action="stars", trigger="auto", started="", message="Paused until GitHub's limit resets at 13:00 UTC.")
    assert not keep_in_history(paused)
    assert keep_in_history(ScanRun(action="stars", trigger="auto", started="", message="Updated stars for every repo."))
    catalog = make_catalog([make_library(1)])
    catalog.last_runs["stars"] = datetime.now(UTC).isoformat()
    assert next_runs(catalog)["stars"] > datetime.now(UTC).isoformat()


async def test_each_refresh_is_saved_before_it_counts_as_done():
    from shelf.db.database import database

    catalog = make_catalog([make_library(1), make_library(2)])
    await make_all_due(catalog, [1, 2])
    github, run = FakeGitHub(), ScanRun(action="refresh-due:library", trigger="auto", started="")
    await refresher.run_due(github, catalog, "library", 400, Log(), run, {})
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall("SELECT id FROM repositories ORDER BY id")
    assert [r[0] for r in rows] == [1, 2]


async def test_quiet_refreshes_back_off_until_meaningful_change(monkeypatch):
    catalog = make_catalog([make_library(1), make_library(2)])
    catalog.intervals = {**catalog.intervals, "library": [6, 20]}
    repo_id = 2
    now = datetime.now(UTC)
    await refresher.rescore(catalog, now, signals(catalog))
    github = FakeGitHub()

    async def refresh_once():
        await refresher.queue_now(repo_id, now)
        run = ScanRun(action="refresh-due:library", trigger="auto", started="")
        await refresher.run_due(github, catalog, "library", 4, Log(), run, {})
        assert run.refreshed == 1
        state = await refresher.get(repo_id)
        assert datetime.fromisoformat(state.next_due) - datetime.fromisoformat(
            state.last_refreshed
        ) == timedelta(hours=state.interval_hours)
        return state

    async def gain_one_star(library, *, slim=False):
        github.http.calls += 4
        return make_library(library.id, stars=library.stars + 1)

    monkeypatch.setattr(github, "refresh", gain_one_star)
    # Keep the other repo out of this run.
    await refresher.update(1, next_due=(now + timedelta(days=1)).isoformat())
    first = await refresh_once()
    assert first.interval_hours == 12

    # A quiet repo within the pull-ahead window stays scheduled even with spare budget.
    await refresher.update(
        repo_id, next_due=(now + timedelta(hours=11)).isoformat()
    )
    github.http.limits["graphql"] = ratelimits.Limit(
        5000, 4900, int(now.timestamp()) + 1800, ""
    )
    run = ScanRun(action="refresh-due:library", trigger="auto", started="")
    await refresher.run_due(github, catalog, "library", 4, Log(), run, {})
    assert run.refreshed == 0
    assert github.http.calls == 4

    for expected in [20, 20]:
        state = await refresh_once()
        assert state.interval_hours == expected

    await refresher.rescore(catalog, datetime.now(UTC), signals(catalog))
    rescored = await refresher.get(repo_id)
    assert rescored.quiet_refreshes == 3
    assert rescored.next_due == state.next_due

    async def change_description(library, *, slim=False):
        github.http.calls += 4
        return make_library(library.id, stars=library.stars, description="New description")

    monkeypatch.setattr(github, "refresh", change_description)
    state = await refresh_once()
    assert state.quiet_refreshes == 0
    assert state.interval_hours == 6

    await refresher.update(repo_id, pinned_hours=3)
    state = await refresh_once()
    assert state.interval_hours == 3
