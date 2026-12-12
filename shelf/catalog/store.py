"""Loading and saving the catalog, the refresh lock and run logs."""

from __future__ import annotations

try:
    import fcntl
except ModuleNotFoundError:
    fcntl = None  # type: ignore[assignment]
    import msvcrt
import logging
from datetime import UTC, datetime
from typing import TextIO

from shelf.db.database import CATALOG, database
from shelf.models import Catalog

log = logging.getLogger(__name__)


LOCK = CATALOG.with_suffix(".lock")
async def running_scan() -> dict[str, str] | None:
    """The run in progress, if any: {"started": ..., "action": ...}."""
    return await database.get_running_scan()


async def run_log(started: str) -> list[dict[str, str]]:
    return await database.get_scan_log(started)


async def prune_logs(keep: list[str]) -> None:
    await database.prune_scan_logs(keep)


# Raise when the package-file reader changes, so every library's files are read again on its next refresh.
MANIFEST_VERSION = 2
REFRESH_INTERVALS = (6, 12, 24, 48, 72)
DISCOVER_INTERVALS = (1, 3, 7, 14, 30)
HISTORY_LIMIT = 30


def now() -> str:
    return datetime.now(UTC).isoformat()


async def load() -> Catalog:
    return await database.load_catalog()


async def star_history(days: int = 400) -> dict[int, list[tuple[str, int]]]:
    """Daily star counts per library, oldest first, as the catalog recorded them."""
    return await database.star_history(days)


async def first_catalog_days() -> dict[int, str]:
    """First recorded day for entries that appeared after star tracking began."""
    return await database.first_catalog_days()


async def save(catalog: Catalog) -> None:
    await database.save_catalog(catalog)


def acquire() -> TextIO | None:
    LOCK.parent.mkdir(parents=True, exist_ok=True)
    handle = LOCK.open("a+")
    try:
        if fcntl is not None:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        else:
            handle.seek(0)
            msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError:
        handle.close()
        return None
    return handle


