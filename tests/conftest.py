"""Each test gets an empty catalog database; nothing touches the live one."""

from __future__ import annotations

import asyncio
import os
import tempfile
from pathlib import Path

_DIR = Path(tempfile.mkdtemp(prefix="shelf-tests-"))
os.environ["SHELF_DATABASE"] = str(_DIR / "catalog.sqlite3")
os.environ["SHELF_SITE_DIR"] = str(_DIR / "site")
os.environ["SHELF_ORIGIN"] = "http://testserver.local"
os.environ["SHELF_ACCESS_LOG"] = str(_DIR / "access.log")
for _name in ("SHELF_REVIEWS", "SHELF_GITHUB_TOKEN", "SHELF_PATH"):
    os.environ.pop(_name, None)

from typing import Any  # noqa: E402

import msgspec  # noqa: E402
import pytest  # noqa: E402

from shelf.db.database import database  # noqa: E402
from shelf.models import Catalog, Library  # noqa: E402

FIXTURE = (Path(__file__).parent / "fixtures" / "library.json").read_bytes()


def make_library(key: int, repository: str = "", **changes: Any) -> Library:
    lib = msgspec.json.decode(FIXTURE, type=Library)
    lib.id = key
    lib.repository = repository or f"owner{key}/repo{key}"
    lib.parents = []
    lib.fork = False
    lib.archived = False
    for name, value in changes.items():
        setattr(lib, name, value)
    return lib


def make_catalog(libraries: list[Library]) -> Catalog:
    return Catalog(libraries={lib.id: lib for lib in libraries})


@pytest.fixture(autouse=True)
async def empty_tables():
    from shelf.catalog import store
    from shelf.refresh import refresher
    from shelf.web import assessment, edge

    refresher._last_rescore = None
    edge._window = edge._Window()  # The tests are one visitor and would run into the limit together.
    database.forget_revision()
    # Each test has its own catalog, so nothing cached from an earlier test may be served.
    store._snapshot_lock = asyncio.Lock()
    store._snapshot = None
    store._known.clear()
    assessment._built = None
    assessment._rebuild = None
    assessment._display.clear()
    assessment._views = None
    assessment._reviews = None
    assessment._scoring.clear()
    assessment._score_lock = asyncio.Lock()  # An earlier test can end while its scores are still being worked out.
    async with database.catalog_transaction(immediate=True) as conn:
        for table in ("edits", "exclusions", "refresh_state", "api_calls", "rate_limits", "repositories", "scan_state", "star_counts", "health_history", "refresh_requests", "theme_applications", "visits_daily", "visitor_days", "visit_terms", "visit_term_hashes", "comparisons_daily", "comparison_hashes", "descriptions_daily", "settings_daily", "visit_groups"):
            await conn.execute(f"DELETE FROM {table}")
    yield


class FakeResponse:
    def __init__(self, status: int = 200, headers: dict[str, str] | None = None, payload: Any = None):
        self.status = status
        self.headers = headers or {}
        self.payload = payload or {}

    async def json(self, content_type: Any = None) -> Any:
        return self.payload

    def raise_for_status(self) -> None:
        pass


class FakeSession:
    """A transport that answers each request with the next queued response."""

    closed = False

    def __init__(self, responses: list[FakeResponse]):
        self.responses = responses

    async def send(self, method: str, url: str, **kwargs: Any) -> Any:
        from shelf.refresh.http import Response

        fake = self.responses.pop(0)
        return Response(fake.status, fake.headers, msgspec.json.encode(fake.payload), url)

    async def close(self) -> None:
        self.closed = True