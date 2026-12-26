import pytest

from shelf.catalog import priority
from shelf.models.catalog import DEFAULT_INTERVALS, DEFAULT_WEIGHTS
from conftest import make_library

pytestmark = pytest.mark.no_database

TOP = priority.Signals(views=5000, position=0, total=10, stars=100000, health=100, reviews=20,
                       pushed_days=0, released_days=0, changes=10, open_items=1)
NONE = priority.Signals(position=9, total=10)


def interval(standing, kind="library", mode="score", **kw):
    args = dict(archived=False, archived_hours=-1, pinned_hours=None) | kw
    return priority.interval_hours(standing, kind, mode, DEFAULT_INTERVALS, **args)


def test_contributions_sum_to_score_and_stay_in_range():
    assert round(sum(priority.contributions(TOP, DEFAULT_WEIGHTS).values())) == 100
    assert priority.score(NONE, DEFAULT_WEIGHTS) == 0
    assert all(v >= 0 for v in priority.contributions(NONE, DEFAULT_WEIGHTS).values())


def test_interval_score_mode():
    assert interval(100) == 6
    assert interval(0) == 72
    assert interval(50, "addon") == 336


def test_interval_groups_mode():
    assert interval(60, mode="groups") == 6
    assert interval(25, mode="groups") == 39
    assert interval(24, mode="groups") == 72


def test_interval_archived_manual_and_pinned():
    assert interval(100, archived=True) is None
    assert interval(100, archived=True, archived_hours=1440) == 1440
    assert interval(0, pinned_hours=12) == 12
    assert interval(100, pinned_hours=-1) is None


def test_on_demand_uses_longest():
    assert interval(100, mode="on_demand") == 72


def test_standings_rank_within_kind():
    result = priority.standings({1: 10, 2: 50, 3: 5, 4: 1}, {1: "library", 2: "library", 3: "addon", 4: "addon"})
    assert result == {1: 0, 2: 100, 4: 0, 3: 100}


def test_kind_change_moves_intervals():
    lib = make_library(1)
    assert priority.kind_of(lib) == "library"
    lib.parents = ["discord.py"]
    assert priority.kind_of(lib) == "addon"
    assert priority.is_slim("addon", 100, 35)
    lib.fork = True
    assert priority.kind_of(lib) == "fork"
