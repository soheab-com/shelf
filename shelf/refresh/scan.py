"""Running a refresh or discovery pass and recording what changed."""

from __future__ import annotations

import asyncio

import logging
import time
import traceback
from datetime import UTC, datetime
from typing import TextIO

from shelf import config
from shelf import memory
from shelf.catalog.detection import display
from shelf.catalog.store import HISTORY_LIMIT, load, now, prune_logs, save, star_history
from shelf.db.database import database
from shelf.models import (
    Catalog,
    Change,
    HealthSnapshot,
    Library,
    ScanRun,
)
from shelf.refresh.github import GitHub
from shelf.refresh.http import HTTPClient, HTTPError

log = logging.getLogger(__name__)


class RunLog:
    """Timestamped lines about one run, written as they happen so the owner can follow a run live.
    Runtime-only: the published snapshot drops this table."""

    LIMIT = 600

    def __init__(self, started: str) -> None:
        self.started = started
        self.count = 0

    async def add(self, text: str, level: str = "info") -> None:
        if self.count >= self.LIMIT:
            return
        self.count += 1
        if self.count == self.LIMIT:
            text, level = "Log full: later lines were left out.", "warn"
        log.info("%s", text)
        await database.append_scan_log(
            self.started,
            self.count,
            datetime.now(UTC).isoformat(timespec="seconds"),
            level,
            text[:500],
        )


def compare(before: Library, after: Library, run: ScanRun) -> bool:
    """Record changes and report whether they warrant keeping the normal refresh cadence."""
    run.star_change += after.stars - before.stars
    commit_before = before.latest_commit.sha if before.latest_commit else ""
    commit_after = after.latest_commit.sha if after.latest_commit else ""
    if commit_after and commit_after != commit_before:
        run.new_commits += 1
    # A release is news only when it was published after the previous check. A version that merely
    # wasn't found last time (lookup failed, release source changed) is not a new release.
    released_since = bool(
        after.released and after.released > (before.checked or before.released or "")
    )
    new_release = bool(
        after.release and after.release != before.release and released_since
    )
    if new_release:
        run.new_releases.append(f"{after.name} {after.release}")
    fields = (
        "stars",
        "release",
        "pushed",
        "description",
        "archived",
        "open_items",
        "fork_count",
        "license",
    )
    if (commit_after != commit_before) or any(
        getattr(before, f) != getattr(after, f) for f in fields
    ):
        run.updated += 1
    items: list[str] = []
    if new_release:
        items.append(
            f"{before.release} → {after.release}"
            if before.release
            else f"First release {after.release}"
        )
    if commit_after and commit_after != commit_before:
        message = after.latest_commit.message if after.latest_commit else ""
        items.append(f"New commit: {message[:80]}" if message else "New commit")
    if after.archived != before.archived:
        items.append("Archived" if after.archived else "No longer archived")
    if after.description != before.description:
        items.append("Description changed")
    if after.license != before.license and after.license:
        items.append(f"License {before.license or 'none'} → {after.license}")
    if (
        before.open_items is not None
        and after.open_items is not None
        and after.open_items != before.open_items
    ):
        items.append(
            f"Open issues and PRs {before.open_items:,} → {after.open_items:,}"
        )
    meaningful_change = bool(items)
    if (
        before.fork_count is not None
        and after.fork_count is not None
        and after.fork_count != before.fork_count
    ):
        diff = after.fork_count - before.fork_count
        meaningful_change |= abs(diff) > 1
        items.append(f"{diff:+,} fork{'s' if abs(diff) != 1 else ''}")
    if after.pushed != before.pushed and not (
        commit_after and commit_after != commit_before
    ):
        items.append("Pushed to a branch")
        meaningful_change = True
    stars = after.stars - before.stars
    if stars:
        items.append(f"{stars:+,} star{'s' if abs(stars) != 1 else ''}")
    if items:
        release = after.release if new_release else ""
        run.changes.append(
            Change(
                id=after.id,
                repository=after.repository,
                name=after.name,
                items=items,
                release=release,
            )
        )

    return meaningful_change or abs(stars) > 1


def record_health_changes(
    catalog: Catalog,
    run: ScanRun,
    previous: dict[int, HealthSnapshot | None],
    stars: dict[int, list[tuple[str, int]]],
) -> None:
    from shelf.catalog.health import assess_catalog

    rows = [
        display(lib, catalog.edits.get(lib.id, {}))
        for lib in catalog.libraries.values()
    ]
    day = run.finished[:10]
    for row in rows:
        series = stars.setdefault(row["id"], [])
        if series and series[-1][0] == day:
            series[-1] = (day, row["stars"])
        else:
            series.append((day, row["stars"]))
    assess_catalog(rows, stars, now=datetime.fromisoformat(run.finished))
    changes = {change.id: change for change in run.changes}
    for row in rows:
        key = row["id"]
        if key not in previous:
            continue
        report = row["health"]
        before = previous[key]
        current = HealthSnapshot(
            report["score"],
            report["status_label"],
            report["verdict_label"],
            {signal["key"]: signal["score_value"] for signal in report["signals"]},
            (before.recorded if before and before.score == report["score"] and before.recorded
             else run.finished),
        )
        catalog.libraries[key].health_snapshot = current
        if before is None:
            continue
        entries = [
            f"{label} {old} → {new}"
            for label, old, new in (
                ("Health score", before.score, current.score),
                ("Health status", before.status, current.status),
                ("Health verdict", before.verdict, current.verdict),
            )
            if old != new
        ]
        if not entries:
            continue
        if before.status != current.status or before.verdict != current.verdict:
            entries.append(report["status_hint"])
        signals = [
            (signal, before.signals[signal["key"]])
            for signal in report["signals"]
            if signal["key"] in before.signals
            and before.signals[signal["key"]] != signal["score_value"]
        ]
        signals.sort(
            key=lambda pair: abs(pair[0]["score_value"] - pair[1]) * pair[0]["weight"],
            reverse=True,
        )
        entries.extend(
            f"{signal['label']} {old:g} → {signal['score_value']:g} · {signal['detail']}"
            for signal, old in signals[:3]
        )
        change = changes.get(key)
        if change is None:
            change = Change(id=key, repository=row["repository"], name=row["name"])
            run.changes.append(change)
        change.health = entries


def is_dev_mode() -> bool:
    """Whether SHELF_DEV_MODE turns off GitHub refresh and discovery."""
    return config.flag("DEV_MODE")


async def run_scan(
    token: str,
    action: str,
    library_id: int,
    handle: TextIO,
    trigger: str = "manual",
    *,
    popular_min_stars: int | None = None,
) -> None:
    if is_dev_mode() and action != "refresh-features":
        handle.close()
        log.info("Skipping GitHub %s scan in dev mode (SHELF_DEV_MODE).", action)
        return

    from shelf.refresh import (
        refresher,  # refresher imports health, which imports this module
    )
    from shelf.refresh.discovery import Discovery
    from shelf.refresh.feature_tracking import tracking

    discovery_actions = ("discover", "discover-popular")
    discovery_wait_seconds = 300
    with handle:
        catalog = await load()
        if action == "discover-popular" and popular_min_stars is not None:
            catalog.popular_min_stars = popular_min_stars
        run = ScanRun(action=action, trigger=trigger, started=now(), library=library_id)
        runlog = RunLog(run.started)
        clock = time.monotonic()
        # Lets the owner open this run's log while it's still going.
        await database.set_running_scan(run.started, action)
        waits: list[str] = []

        async def report_wait(message: str) -> None:
            waits.append(message)
            await runlog.add(message, "warn")
            await database.set_scan_message(message)

        names = {
            "auto": "Automatic update",
            "refresh-all": "Refresh of every library",
            "refresh-features": "Discord feature refresh",
            "refresh": "Refresh",
            "discover": "Discovery",
            "discover-popular": "Popular discovery",
            "refresh-due:library": "Library refresh",
            "refresh-due:addon": "Add-on refresh",
            "refresh-due:fork": "Fork refresh",
            "stars": "Daily stars update",
        }
        await runlog.add(
            f"{names.get(action, action)} started ({'scheduled' if trigger == 'auto' else 'started by the owner'})."
        )
        github = None
        health_before: dict[int, HealthSnapshot | None] = {}
        messages = []
        if action == "refresh-features" or (
            not library_id and action in ("refresh-all", "auto")
        ):
            catalog.last_feature_refresh = now()
            try:
                feature_refresh = await tracking.refresh()
            except Exception:
                message = "Could not refresh Discord features. Existing data was kept."
                if action == "refresh-features":
                    run.failed += 1
                await runlog.add(message, "warn")
                for line in traceback.format_exc().splitlines():
                    if line.strip():
                        await runlog.add(line, "detail")
            else:
                message = (
                    f"Cached {feature_refresh.entries} Discord feature records "
                    f"across {feature_refresh.repositories} repositories."
                )
                if feature_refresh.initial_import:
                    message += " First import established the baseline for activity."
                else:
                    message += f" Feature activity entries recorded: {feature_refresh.activity_entries}."
                await runlog.add(message, "detail")
            messages.append(message)
        try:
            if action != "refresh-features":
                caller = (
                    {"library": "libraries", "addon": "addons", "fork": "forks"}[action.split(":")[1]]
                    if action.startswith("refresh-due:")
                    else "stars"
                    if action == "stars"
                    else "discovery"
                    if action in discovery_actions
                    else trigger
                    if trigger in ("requests",)
                    else "manual"
                )
                async with HTTPClient(
                    token, db=database, timeout=15.0, on_wait=report_wait, caller=caller
                ) as http:
                    github = GitHub(http)
                    if action in discovery_actions:
                        http.rate_wait_budget = discovery_wait_seconds
                    await github.prime_limits()
                    if rate_wait_budget(action) == 0:
                        http.rate_wait_budget = 0
                    if action.startswith("refresh-due:") or action == "stars":
                        from shelf.refresh import ratelimits, refresher

                        kind = action.split(":")[1] if ":" in action else ""
                        limit = http.limits.get("graphql")
                        if limit is not None and ratelimits.below_reserve(
                            limit, catalog.reserve_share
                        ):
                            reset = datetime.fromtimestamp(limit.reset_at, UTC).strftime("%H:%M")
                            text = f"Paused until GitHub's limit resets at {reset} UTC."
                            await runlog.add(text, "warn")
                            messages.append(text)
                        elif action == "stars":
                            await refresher.stars_pass(github, catalog, runlog)
                            catalog.last_stars_pass = now()
                            messages.append("Updated stars for every repo.")
                        else:
                            budget = (
                                min(
                                    refresher.RUN_CAP,
                                    ratelimits.run_budget(
                                        limit,
                                        time.time(),
                                        refresher.PERIODS[kind],
                                        catalog.reserve_share,
                                    ),
                                )
                                if limit is not None
                                else refresher.RUN_CAP
                            )
                            await refresher.run_due(
                                github, catalog, kind, budget, runlog, run, health_before
                            )
                            messages.append(
                                f"Refreshed {run.refreshed} of {run.total} due {kind} repos."
                            )
                    if action in ("refresh-all", "refresh", "auto"):
                        targets = (
                            [catalog.libraries[library_id]]
                            if library_id
                            else list(catalog.libraries.values())
                        )
                        run.total = len(targets)
                        await runlog.add(
                            f"Refreshing {run.total} {'library' if run.total == 1 else 'libraries'}."
                        )
                        results = await asyncio.gather(
                            *(github.refresh(lib) for lib in targets),
                            return_exceptions=True,
                        )
                        for before, result in zip(targets, results):
                            if isinstance(result, Library):
                                meaningful_change = compare(before, result, run)
                                health_before[result.id] = before.health_snapshot
                                catalog.libraries[result.id] = result
                                run.refreshed += 1
                                await refresher.mark_refreshed(
                                    catalog, result, datetime.now(UTC), 0,
                                    meaningful_change=meaningful_change,
                                )
                            elif result is None:
                                run.gone.append(before.repository)
                                await runlog.add(
                                    f"{before.repository} is gone from GitHub (deleted, made private or renamed away).",
                                    "warn",
                                )
                            else:
                                run.failed += 1
                                log.warning("GitHub library refresh failed: %s", result)
                                await runlog.add(
                                    f"Could not refresh {before.repository}: {type(result).__name__} {result}".strip(),
                                    "warn",
                                )
                        for change in run.changes[:200]:
                            await runlog.add(
                                f"{change.repository}: {'; '.join(change.items)}", "detail"
                            )
                        await runlog.add(
                            f"Refreshed {run.refreshed} of {run.total}: {run.updated} changed, {run.new_commits} with new commits, "
                            f"{len(run.new_releases)} new releases, {run.star_change:+,} stars in total."
                            + (f" {run.failed} failed." if run.failed else "")
                        )
                        messages.append(
                            f"Refreshed {run.refreshed} of {run.total} libraries."
                        )
                    if action in (*discovery_actions, "auto"):
                        http.rate_wait_budget = discovery_wait_seconds
                        outcome = await Discovery(github, catalog, runlog).run(
                            popular=action == "discover-popular"
                        )
                        run.added = outcome.added
                        run.failed += outcome.failed
                        added = len(run.added)
                        text = (
                            f"Found {added} new {'library' if added == 1 else 'libraries'}."
                        )
                        if outcome.failed:
                            text += f" GitHub could not check {outcome.failed} candidates; they're tried again next time."
                        if http.rate_wait_exceeded:
                            limit_message = "Skipped requests that exceeded the 5-minute GitHub rate-limit wait budget."
                            await runlog.add(limit_message, "warn")
                            text += f" {limit_message}"
                        messages.append(text)
                    catalog.updated = now()
                    await github.prune_cache(catalog)
            catalog.message = " ".join(messages)
        except (HTTPError, TimeoutError, ValueError, KeyError) as exc:
            log.warning("GitHub catalog scan failed: %s", exc)
            await runlog.add(
                f"The run stopped: {type(exc).__name__} {exc}".strip(), "warn"
            )
            catalog.message = (
                "GitHub scan failed. Existing library data was kept. You can retry."
            )
        if waits:
            # Each wait is in the log; the result only says that the run had to wait.
            catalog.message += f" Waited for GitHub's rate limit {len(waits)} time{'s' if len(waits) != 1 else ''}; the log has the details."
        if github is not None:
            stats = github.stats
            await runlog.add(
                f"GitHub requests: {stats['core']:,} REST ({stats['cached']:,} answered from cache), "
                f"{stats['graphql']:,} GraphQL ({stats['points']:,} points), {stats['search']:,} searches."
            )
        await runlog.add(f"Finished in {time.monotonic() - clock:.0f} s.")
        run.finished = now()
        if action == "stars":
            # Reassess aging signals daily even for projects without a new commit.
            for key, library in catalog.libraries.items():
                health_before.setdefault(key, library.health_snapshot)
        if health_before:
            stars = await star_history()
            await asyncio.to_thread(
                record_health_changes, catalog, run, health_before, stars
            )
        run.message = catalog.message
        catalog.last_runs[action] = run.started
        if keep_in_history(run):
            catalog.history.insert(0, run)
        await save(catalog)
        await database.clear_running_scan()
        await prune_logs([item.started for item in catalog.history[:HISTORY_LIMIT]])
        if action == "stars":
            # Once a day, let the collector look at the frozen catalog data again (see shelf.memory).
            memory.release()


def rate_wait_budget(action: str) -> float | None:
    """Seconds a run may wait for GitHub's rate limit. Due refreshes and the stars pass stop
    instead (their repos stay due), so they never hold the catalog lock for up to an hour."""
    if action.startswith("refresh-due:") or action == "stars":
        return 0
    if action in ("discover", "discover-popular"):
        return 300
    return None


def keep_in_history(run: ScanRun) -> bool:
    """Runs that did nothing (nothing due, or paused for the rate limit) would push real runs out
    of the 30-run history."""
    if (run.message or "").startswith("Paused until GitHub"):
        return False
    return not (run.action.startswith("refresh-due:") and run.total == 0 and not run.failed)


def publish_snapshot() -> None:
    from shelf.ops.publish import publish

    try:
        publish()
    except (
        SystemExit,
        Exception,
    ) as exc:  # Publishing is best effort; the live database is the source of truth.
        log.warning("Could not publish the catalog snapshot: %s", exc)


