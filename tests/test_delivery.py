from unittest.mock import AsyncMock

from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.web.app import application
from shelf.db.database import database
from shelf.refresh.support_server import support_servers


async def test_compressed_assets_support_revalidation_and_head(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    url = application.route_reverse("catalog-asset", asset="base-style")
    async with AsyncTestClient(application) as client:
        brotli = await client.get(url, headers={"Accept-Encoding": "br, gzip"})
        gzip = await client.get(url, headers={"Accept-Encoding": "br;q=0, gzip"})
        plain = await client.get(url, headers={"Accept-Encoding": "identity"})
        assert brotli.headers["Content-Encoding"] == "br"
        assert gzip.headers["Content-Encoding"] == "gzip"
        assert "Content-Encoding" not in plain.headers
        assert brotli.content == gzip.content == plain.content
        assert brotli.headers["ETag"] != gzip.headers["ETag"]
        assert plain.headers["Vary"] == "Accept-Encoding"

        headers = {"Accept-Encoding": "br", "If-None-Match": f'W/{brotli.headers["ETag"]}'}
        assert (await client.get(url, headers=headers)).status_code == 304
        head = await client.head(url, headers={"Accept-Encoding": "br"})
        assert head.status_code == 200 and not head.content
        assert head.headers["Content-Length"] == brotli.headers["Content-Length"]


async def test_unrelated_writes_keep_catalog_revision():
    await database.save_catalog(make_catalog([make_library(51)]))
    revision = await database.catalog_cache_key()
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("INSERT OR REPLACE INTO site_settings VALUES ('delivery-test', '1')")
    assert await database.catalog_cache_key() == revision
    await database.save_library(make_library(51, stars=10))
    assert await database.catalog_cache_key() != revision


async def test_library_pages_defer_support_requests(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    lookup = AsyncMock(return_value=None)
    monkeypatch.setattr(support_servers, "server_for", lookup)
    await database.save_catalog(make_catalog([make_library(52, "example/support")]))
    overview = application.route_reverse("library-overview", owner="example", repo="support")
    async with AsyncTestClient(application) as client:
        response = await client.get(overview)
        assert response.status_code == 200
        assert f'data-support-server-card="{overview}/community-card"' in response.text

        redirect = await client.get(f"{overview}&tab=health?source=test", follow_redirects=False)
        assert redirect.status_code == 301
        assert redirect.headers["Location"] == f"{overview}/health?source=test"
        assert (await client.get(f"{overview}/health")).status_code == 200
        lookup.assert_not_awaited()

        assert (await client.get(f"{overview}/community-card")).status_code == 204
        lookup.assert_awaited_once()


async def test_concurrent_cards_and_search_share_scores(monkeypatch):
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import Mock

    from shelf.web import assessment as common

    await database.save_catalog(make_catalog([make_library(42)]))
    monkeypatch.setattr(common, "_built", None)
    monkeypatch.setattr(common, "_rebuild", None)
    monkeypatch.setattr(common, "_reviews", None)
    monkeypatch.setattr(common, "_score_lock", asyncio.Lock())
    monkeypatch.setattr(common.feedback, "enabled", lambda: True)
    monkeypatch.setattr(common.feedback, "reviews_enabled", AsyncMock(return_value=True))
    monkeypatch.setattr(common.feedback, "health_inputs", lambda *_: ({}, {42: (3, 4.5)}))
    request = SimpleNamespace(cookies={"catalog-health-views": "off"})
    await common.assessed_catalog()
    score = Mock()
    monkeypatch.setattr(common.health_checks, "assess_catalog", score)

    (_, cards), (_, search) = await asyncio.gather(
        common.assessed_catalog(request, card_reviews=True), common.assessed_catalog(request)
    )
    score.assert_called_once()
    assert score.call_args.kwargs["reviews"] == {42: (3, 4.5)}
    assert cards[0]["card_reviews"] == (3, 4.5)
    assert "card_reviews" not in search[0]

    request.cookies["catalog-health-reviews"] = "off"
    _, cards = await common.assessed_catalog(request, card_reviews=True)
    assert cards[0]["card_reviews"] == (3, 4.5)
    score.assert_called_once()


def test_snapshot_git_uses_checkout_credentials(monkeypatch):
    from unittest.mock import Mock
    from shelf.ops import publish

    run = Mock()
    monkeypatch.setattr(publish.subprocess, "run", run)
    monkeypatch.setenv("GITHUB_TOKEN", "scheduler-token")
    monkeypatch.setenv("SHELF_GITHUB_TOKEN", "scheduler-token")
    publish.git("push", "origin", "HEAD:main")
    env = run.call_args.kwargs["env"]
    assert "GITHUB_TOKEN" not in env and "SHELF_GITHUB_TOKEN" not in env
    assert env["GIT_TERMINAL_PROMPT"] == "0"
