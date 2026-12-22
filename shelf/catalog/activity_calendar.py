"""A library's activity calendar: what happened on each day, and one month of it."""

from __future__ import annotations

import re
from calendar import Calendar
from collections.abc import Iterable
from datetime import date
from typing import Any

Event = dict[str, Any]
# A kind of event, the days it happened on and what happened. Of stars there is only a number.
Days = dict[str, dict[str, Any]]

# (kind, icon, one, many), in the order a day shows them.
KINDS = (
    ("commits", "git-commit", "commit", "commits"),
    ("pulls", "git-pull-request", "PR", "PRs"),
    ("issues", "issue-open", "issue", "issues"),
    ("features", "sparkles", "Discord feature", "Discord features"),
    ("changes", "history", "other change", "other changes"),
    ("forks", "git-fork", "fork", "forks"),
    ("stars", "star", "star", "stars"),
)
# What has its own place on the calendar, or changes all the time.
_SHOWN_ELSEWHERE = re.compile(r"New commit\b|Open issues and PRs |[+-][0-9][0-9,]* forks?$")
_FEATURE = re.compile(
    r"^Discord feature: (?P<name>.+) \([^()]+ → (?P<status>[^(),]+)(?:, version (?P<version>[^()]+))?\)$")


def feature_change(description: str) -> dict[str, str] | None:
    """The name, status and version in a line of the feature tracker, or None when only the tracker itself changed."""
    found = _FEATURE.match(description)
    if not found:
        return None
    version = found["version"] or ""
    return {"name": found["name"], "status": found["status"], "version": "" if version == "removed" else version}


def commit_days(row: Event) -> dict[str, list[Event]]:
    """Commits by day. The newest have a message. Of the others, up to 100 from the past year, Shelf keeps the date."""
    commits = row.get("recent_commits")
    if commits is None:
        commits = [row["latest_commit"]] if row.get("latest_commit") else []
    known = {commit["sha"] for commit in commits}
    dated = (row.get("pulse") or {}).get("maintenance_commits") or []
    older = [{"sha": sha, "date": when, "message": ""} for sha, when in dated if sha not in known]
    return _by_day([*commits, *older], "date")


def release_days(row: Event, history: Iterable[Any]) -> dict[str, list[Event]]:
    """Releases by day. Of an older one there may only be a date."""
    pulse = row.get("pulse") or {}
    tags = pulse.get("release_tags") or []
    base = f"https://github.com/{row['repository']}/"
    everything = {"tags": base + "tags", "changelog": row.get("changelog") or base}.get(
        pulse.get("release_dates_from") or "", base + "releases")
    days: dict[str, list[Event]] = {}
    for index, day in enumerate(pulse.get("releases") or []):
        days.setdefault(day[:10], []).append(
            {"version": tags[index] if index < len(tags) else "", "url": everything, "summary": "", "breaking": False})
    if row["release"] and row["released"]:
        latest = {"version": row["release"], "url": row["release_url"] or everything,
                  "summary": row.get("release_summary") or "", "breaking": bool(row.get("release_breaking"))}
        items = days.setdefault(row["released"][:10], [])
        same = next((index for index, item in enumerate(items) if item["version"] in ("", latest["version"])), None)
        items[slice(0, 0) if same is None else slice(same, same + 1)] = [latest]
    # A check that found a release knows what it was called: it is the last one from before that check.
    named = {item["version"] for items in days.values() for item in items}
    for run in history:
        for change in run.changes if run.finished else ():
            if change.id != row["id"] or not change.release or change.release in named:
                continue
            day = max((day for day in days if day <= run.finished[:10]), default="")
            if nameless := next((item for item in days.get(day, []) if not item["version"]), None):
                nameless["version"] = change.release
                named.add(change.release)
    for items in days.values():
        for item in items:
            if item["version"] and item["url"] == base + "releases":
                item["url"] = f"{base}releases/tag/{item['version']}"
    return days


def happened(row: Event, history: Iterable[Any], stars: dict[str, int], tracked: dict[str, list[str]],
             forks: Iterable[Event]) -> Days:
    """`tracked` has the lines of the feature tracker by day, `forks` the forks that Shelf lists itself."""
    history = [run for run in history if run.finished]
    releases = release_days(row, history)
    named = {item["version"] for items in releases.values() for item in items}

    changes: dict[str, list[tuple[str, str]]] = {}
    for run in sorted(history, key=lambda run: run.finished, reverse=True):
        day = run.finished[:10]
        for change in run.changes:
            if change.id != row["id"]:
                continue
            release = change.release or ""
            for text in [*change.items, *change.health]:
                known = _SHOWN_ELSEWHERE.match(text) or (day in stars and text.endswith((" star", " stars")))
                announced = release in named and (text.endswith(f" → {release}") or text == f"First release {release}")
                if not known and not announced:
                    changes.setdefault(day, []).append((text, release))

    every_fork = {fork["repository"].casefold(): fork for fork in [*forks, *(row.get("recent_forks") or [])] if fork.get("created")}
    features = {day: [change for text in lines if (change := feature_change(text))] for day, lines in tracked.items()}
    return {
        "releases": releases,
        "commits": commit_days(row),
        "pulls": _by_day(row.get("recent_pulls"), "created"),
        "issues": _by_day(row.get("recent_issues"), "created"),
        "features": features,
        "changes": changes,
        "forks": _by_day(every_fork.values(), "created"),
        "stars": stars,
    }


def month_view(happened: Days, month: str, today: date) -> dict[str, Any] | None:
    """The calendar of a month such as "2026-12", or of the newest one with activity."""
    active = sorted({day for days in happened.values() for day, events in days.items() if events})
    if not active:
        return None
    month = month if any(day[:7] == month for day in active) else active[-1][:7]
    first = date.fromisoformat(month + "-01")
    days = {}
    for key in (day for day in active if day[:7] == month):
        events = {kind: found.get(key) or [] for kind, found in happened.items()}
        sizes = {kind: _size(found) for kind, found in events.items()}
        # Stars and forks happen to a library, so they don't make it a busy day.
        work = sum(sizes[kind] for kind in ("commits", "pulls", "issues", "features", "changes"))
        days[key] = {
            **events,
            "date": date.fromisoformat(key),
            "level": sum(work >= step for step in (1, 3, 6, 10)),
            "marks": [(icon, sizes[kind], one, many) for kind, icon, one, many in KINDS if sizes[kind]],
        }
    totals = [(icon, sum(_size(day[kind]) for day in days.values()), one, many)
              for kind, icon, one, many in (("releases", "tag", "release", "releases"), *KINDS)]
    return {
        "month": first,
        "today": today,
        "dates": list(Calendar().itermonthdates(first.year, first.month)),
        "days": days,
        "totals": [total for total in totals if total[1]],
        # The nearest days with activity in another month.
        "earlier": max((day for day in active if day[:7] < month), default=""),
        "later": min((day for day in active if day[:7] > month), default=""),
    }


def _size(events: Any) -> int:
    return events if isinstance(events, int) else len(events)


def _by_day(events: Iterable[Event] | None, field: str) -> dict[str, list[Event]]:
    days: dict[str, list[Event]] = {}
    for event in events or ():
        if when := event.get(field):
            days.setdefault(when[:10], []).append(event)
    return days
