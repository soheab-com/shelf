from discord_libraries import ratelimits
from discord_libraries.database import database
from discord_libraries.http import HTTPClient
from conftest import FakeResponse, FakeSession

NOW = 1_000_000.0


def limit(remaining, reset_in, total=5000):
    return ratelimits.Limit(total, remaining, int(NOW + reset_in), "")


def test_run_budget_spreads_until_reset():
    assert ratelimits.run_budget(limit(3500, 3600), NOW) == 750


def test_run_budget_reset_passed():
    assert ratelimits.run_budget(limit(10, -5), NOW) == 4500


def test_run_budget_never_negative():
    assert ratelimits.run_budget(limit(100, 3600), NOW) == 0


def test_below_reserve():
    assert ratelimits.below_reserve(limit(499, 600), now=NOW)
    assert not ratelimits.below_reserve(limit(500, 600), now=NOW)
    assert not ratelimits.below_reserve(limit(0, -1), now=NOW)


async def test_client_records_calls_and_limits():
    headers = {"X-RateLimit-Remaining": "4321", "X-RateLimit-Reset": "1999999999",
               "X-RateLimit-Limit": "5000", "X-RateLimit-Resource": "core"}
    session = FakeSession([FakeResponse(200, headers), FakeResponse(200, headers)])
    async with HTTPClient("token", session=session, caller="libraries") as http:
        for _ in range(2):
            async with http.request("GET", "/repos/a/b", headers=http.authorization):
                pass
        assert http.calls == 2
    snap = await ratelimits.snapshot(database)
    assert snap["core"].remaining == 4321
    async with database.catalog_transaction() as conn:
        rows = await conn.fetchall("SELECT bucket, caller, calls FROM api_calls")
    assert [tuple(r) for r in rows] == [("core", "libraries", 2)]


async def test_non_github_requests_are_not_counted():
    session = FakeSession([FakeResponse(200)])
    async with HTTPClient("token", session=session) as http:
        async with http.request("GET", "https://img.shields.io/x"):
            pass
        assert http.calls == 0
