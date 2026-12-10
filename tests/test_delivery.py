from unittest.mock import AsyncMock

from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from discord_libraries.application import application
from discord_libraries.database import database
from discord_libraries.support_server import support_servers


async def test_compressed_assets_support_revalidation_and_head(monkeypatch):
    monkeypatch.setenv("CATALOG_DEV_MODE", "1")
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
    monkeypatch.setenv("CATALOG_DEV_MODE", "1")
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
