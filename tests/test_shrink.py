import msgspec

from shelf.db import packing
from shelf.refresh import refresher
from shelf.ops import shrink
from shelf.db.database import database
from shelf.models import Library
from conftest import make_catalog, make_library
from test_refresher import NOW, signals


async def setup_two(slim_ids):
    catalog = make_catalog([make_library(1), make_library(2)])
    await database.save_catalog(catalog)
    await refresher.rescore(catalog, NOW, signals(catalog))
    for key in (1, 2):
        await refresher.update(key, slim=int(key in slim_ids))
    async with database.catalog_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM github_http_cache")
        await conn.execute(
            "INSERT INTO github_http_cache VALUES (?, '', NULL, NULL, ?, '', julianday('now'))",
            (b"k", b'{"plain": true}' * 50),
        )


async def stored(key):
    async with database.catalog_transaction() as conn:
        row = await conn.fetchone("SELECT metadata FROM repositories WHERE id = ?", (key,))
    return msgspec.json.decode(row[0], type=Library)


async def test_shrink_keeps_full_repos_full():
    await setup_two(slim_ids={2})
    await shrink.shrink()
    assert (await stored(1)).recent_commits


async def test_shrink_slims_only_slim_repos():
    await setup_two(slim_ids={2})
    await shrink.shrink()
    lib = await stored(2)
    assert lib.recent_commits is None and lib.top_forks is None and lib.pulse is not None


async def test_compressed_and_plain_cache_rows_both_read():
    await setup_two(slim_ids=set())
    assert (await database.get_http_cache(b"k"))[2].startswith(b'{"plain"')
    await shrink.shrink()
    async with database.catalog_transaction() as conn:
        raw = (await conn.fetchone("SELECT body FROM github_http_cache WHERE key = ?", (b"k",)))[0]
    assert raw[:2] == packing.MARK
    assert (await database.get_http_cache(b"k"))[2].startswith(b'{"plain"')


async def test_dry_run_changes_nothing():
    await setup_two(slim_ids={1, 2})
    await shrink.shrink(dry_run=True)
    assert (await stored(1)).recent_commits and (await stored(2)).recent_commits
