from datetime import UTC, datetime, timedelta
from uuid import uuid4

import hmac
import msgspec
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.db.database import database
from shelf.refresh import refresher
from shelf.refresh.github_webhooks import DEBOUNCE, pending_kinds, queue_delivery
from shelf.web.app import application


async def test_signed_webhook_only_queues_relevant_public_repository_changes(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_GITHUB_WEBHOOK_SECRET", "test-secret")
    catalog = make_catalog([make_library(101), make_library(102)])
    catalog.excluded = [102]
    await database.save_catalog(catalog)

    def push(repo, branch):
        return msgspec.json.encode({
            "installation": {"id": 9},
            "repository": {"id": repo, "default_branch": "main"},
            "ref": f"refs/heads/{branch}",
        })

    async with AsyncTestClient(application) as client:
        async def send(body, *, secret="test-secret", delivery=None):
            signature = hmac.digest(secret.encode(), body, "sha256").hex()
            return await client.post("/hooks/github", content=body, headers={
                "x-hub-signature-256": f"sha256={signature}",
                "x-github-event": "push",
                "x-github-delivery": str(delivery or uuid4()),
            })

        assert (await send(push(101, "main"), secret="invalid")).status_code == 403
        assert (await send(push(101, "feature"))).status_code == 204
        assert (await send(push(102, "main"))).status_code == 204
        assert (await send(push(999, "main"))).status_code == 204
        delivery = uuid4()
        assert (await send(push(101, "main"), delivery=delivery)).status_code == 204
        assert (await send(push(101, "main"), delivery=delivery)).status_code == 204
        monkeypatch.delenv("SHELF_GITHUB_WEBHOOK_SECRET")
        assert (await send(push(101, "main"))).status_code == 404

    async with database.catalog_connection() as conn:
        assert [row[0] for row in await conn.fetchall("SELECT repository_id FROM github_webhook_queue")] == [101]
        assert [row[0] for row in await conn.fetchall("SELECT delivery FROM github_webhook_deliveries")] == [str(delivery)]


async def test_queue_coalesces_events_and_preserves_delivery_during_refresh():
    library = make_library(101)
    catalog = make_catalog([library])
    await database.save_catalog(catalog)
    start = datetime.now(UTC)
    await refresher.rescore(catalog, start)
    state = await refresher.get(library.id)
    assert state is not None
    await refresher.update(library.id, next_due=(start + timedelta(days=2)).isoformat())

    await queue_delivery(library.id, str(uuid4()), start)
    await queue_delivery(library.id, str(uuid4()), start + timedelta(seconds=30))
    assert await pending_kinds(start.isoformat()) == set()

    ready = start + DEBOUNCE
    assert await pending_kinds(ready.isoformat()) == {state.kind}
    due = await refresher.due(state.kind, ready, 10, longest=72)
    assert [row.repository_id for row in due] == [library.id]

    await queue_delivery(library.id, str(uuid4()), ready + timedelta(seconds=1))
    done = ready + timedelta(seconds=2)
    await refresher.mark_refreshed(catalog, library, done, 1, meaningful_change=True, refresh_started=ready)
    assert await pending_kinds(done.isoformat()) == {state.kind}
    await refresher.mark_refreshed(catalog, library, done, 1, meaningful_change=True, refresh_started=done)
    assert await pending_kinds(done.isoformat()) == set()
