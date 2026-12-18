"""When scheduled refreshes and discovery run, and the scheduler loop."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Awaitable, Callable
from datetime import UTC, datetime, timedelta

from shelf.catalog.store import acquire, load_settings, now
from shelf.db.database import database
from shelf.models import Catalog
from shelf.refresh.github_webhooks import pending_kinds
from shelf.refresh.refresher import PERIODS
from shelf.refresh.scan import is_dev_mode, run_scan

log = logging.getLogger(__name__)


def last_run(catalog: Catalog, actions: tuple[str, ...]) -> str:
    started = next(
        (
            run.started
            for run in catalog.history
            if run.action in actions and run.finished
        ),
        "",
    )
    recorded = max((catalog.last_runs.get(action, "") for action in actions), default="")
    return max(started, recorded, catalog.schedule_anchor or "")


def next_runs(catalog: Catalog) -> dict[str, str]:
    """When the scheduler will next refresh and discover; an empty string means it's due now."""

    def due(actions: tuple[str, ...], wait: timedelta) -> str:
        last = last_run(catalog, actions)
        return (datetime.fromisoformat(last) + wait).isoformat() if last else ""

    feature_anchor = max(
        catalog.last_feature_refresh or "", catalog.schedule_anchor or ""
    )
    next_features = (
        (
            datetime.fromisoformat(feature_anchor)
            + timedelta(hours=catalog.feature_refresh_hours)
        ).isoformat()
        if feature_anchor
        else ""
    )
    stars_day = (catalog.last_stars_pass or "")[:10]
    today = datetime.now(UTC).date()
    stars_next = (
        datetime.combine(
            today + timedelta(days=1) if stars_day == today.isoformat() else today,
            datetime.min.time(),
            UTC,
        )
        + timedelta(hours=4, minutes=10)
    ).isoformat()
    return {
        **{
            f"refresh-due:{kind}": due((f"refresh-due:{kind}",), timedelta(seconds=period))
            for kind, period in PERIODS.items()
        },
        # A paused stars run tries again after 15 minutes, not every minute.
        "stars": max(
            stars_next,
            (
                datetime.fromisoformat(catalog.last_runs["stars"]) + timedelta(minutes=15)
            ).isoformat()
            if catalog.last_runs.get("stars")
            else "",
        ),
        "discover": due(("discover", "auto"), timedelta(days=catalog.discover_days)),
        "refresh-features": next_features,
    }


async def scheduler(
    token: str,
    *,
    on_change: Callable[[], Awaitable[object]] | None = None,
) -> None:
    """Refresh every library and look for new ones on the owner's intervals."""
    if is_dev_mode():
        log.info("Dev mode (SHELF_DEV_MODE): the GitHub scheduler is off.")
        return
    while True:
        await asyncio.sleep(60)
        try:
            catalog = await load_settings()
            if catalog.paused:
                continue
            current = now()
            queued = await pending_kinds(current)
            for action, when in next_runs(catalog).items():
                if action != "refresh-features" and not await database.has_libraries():
                    continue
                if when and when > current:
                    kind = action.removeprefix("refresh-due:")
                    if kind not in queued:
                        continue
                    last = last_run(catalog, (action,))
                    if last and datetime.fromisoformat(last) + timedelta(minutes=10) > datetime.fromisoformat(current):
                        continue
                handle = acquire()
                if handle is None:
                    break
                await run_scan(token, action, 0, handle, trigger="auto")
                if on_change is not None:
                    await on_change()
                break
        except Exception:
            log.exception("Scheduled catalog run failed")
