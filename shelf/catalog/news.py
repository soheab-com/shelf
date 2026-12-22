"""What the Releases, Activity and New pages list. Dates are GitHub's own, not those of Shelf's checks."""

from __future__ import annotations

import re
from collections import Counter
from collections.abc import Iterable
from datetime import date, timedelta
from typing import Any

from shelf.catalog.activity_calendar import commit_days, feature_change
from shelf.models import Catalog

Row = dict[str, Any]

ACTIVITY_DAYS = 7
_MONTHS = ("January", "February", "March", "April", "May", "June", "July", "August", "September",
           "October", "November", "December")
# "v3.0.0", "package@3.0", but not "0.3.0" or a date such as "2026.12.0".
_MAJOR = re.compile(r"(?:^|[^\d.])([1-9]\d{0,2})\.0(?:\.0)?$")


def is_major(release: str) -> bool:
    return bool(_MAJOR.search(release))


def _version(text: str) -> str:
    return text.rsplit("@", 1)[-1].lstrip("vV")


def languages(rows: Iterable[Row]) -> list[tuple[str, int]]:
    return Counter(row["language"] for row in rows if row["language"]).most_common()


def released(rows: Iterable[Row]) -> list[Row]:
    return sorted(
        (row for row in rows if row["released"] and row["release"]),
        key=lambda row: (row["released"], row["id"]),
        reverse=True,
    )


def shipped_features(changes: Iterable[tuple[str, str, str]]) -> dict[tuple[str, str], list[str]]:
    """(repository, version) to the Discord features that version brought."""
    found: dict[tuple[str, str], list[str]] = {}
    for repository, _, description in changes:
        change = feature_change(description)
        if change and change["status"] == "Released" and change["version"]:
            found.setdefault((repository, _version(change["version"])), []).append(change["name"])
    return found


def features_in(row: Row, shipped: dict[tuple[str, str], list[str]]) -> list[str]:
    return list(dict.fromkeys(shipped.get((row["repository"].casefold(), _version(row["release"])), [])))


def periods(rows: Iterable[Row], today: date) -> list[tuple[str, list[Row]]]:
    """Releases, newest first, under "Past 7 days", "Past 30 days" and then their month."""
    week, month = (today - timedelta(days=days) for days in (7, 30))
    groups: dict[str, list[Row]] = {}
    for row in rows:
        day = date.fromisoformat(row["released"][:10])
        title = ("Past 7 days" if day > week else "Past 30 days" if day > month
                 else f"{_MONTHS[day.month - 1]} {day.year}")
        groups.setdefault(title, []).append(row)
    return list(groups.items())


def activity(rows: Iterable[Row], changes: Iterable[tuple[str, str, str]], today: date) -> list[tuple[str, list[Row]]]:
    """Per day of the past week, what happened in each library: releases first, then the busiest."""
    first = (today - timedelta(days=ACTIVITY_DAYS - 1)).isoformat()
    by_repository = {row["repository"].casefold(): row for row in rows}
    entries: dict[tuple[str, int], Row] = {}

    def entry(day: str, row: Row) -> Row:
        return entries.setdefault((day[:10], row["id"]), {
            "row": row, "release": "", "commits": 0, "pulls": 0, "features": [], "message": "",
        })

    for row in by_repository.values():
        if row["release"] and row["released"] >= first:
            entry(row["released"], row)["release"] = row["release"]
        for day, commits in commit_days(row).items():
            made = [commit for commit in commits if not commit.get("bot") and not commit.get("branch_merge")]
            if day >= first and made:
                item = entry(day, row)
                item["commits"] = len(made)
                item["message"] = made[0]["message"]
        for pull in row.get("recent_pulls") or []:
            if (pull.get("created") or "") >= first and not pull["author"].endswith("[bot]"):
                item = entry(pull["created"], row)
                item["pulls"] += 1
                item["message"] = item["message"] or pull["title"]
    for repository, detected, description in changes:
        row, change = by_repository.get(repository), feature_change(description)
        if row and change and detected >= first:
            entry(detected, row)["features"].append(change)

    days: dict[str, list[Row]] = {}
    for (day, _), item in entries.items():
        if day <= today.isoformat():
            days.setdefault(day, []).append(item)
    for items in days.values():
        items.sort(key=lambda item: (
            not item["release"], -len(item["features"]), -item["commits"] - item["pulls"], -item["row"]["stars"], item["row"]["id"],
        ))
    return sorted(days.items(), reverse=True)


def additions(catalog: Catalog, rows: Iterable[Row], first_days: dict[int, str]) -> list[tuple[str, list[Row]]]:
    """Libraries by the day Shelf added them, the best known first."""
    added: dict[str, str] = {}
    for run in sorted(catalog.history, key=lambda run: run.finished or "", reverse=True):
        for repository in run.added if run.finished else ():
            added[repository.casefold()] = run.finished
    days: dict[str, list[Row]] = {}
    for row in rows:
        when = added.get(row["repository"].casefold()) or row.get("manually_added") or first_days.get(row["id"], "")
        if when:
            days.setdefault(when[:10], []).append(row)
    for items in days.values():
        items.sort(key=lambda row: (-row["stars"], row["id"]))
    return sorted(days.items(), reverse=True)


def removals(catalog: Catalog) -> list[tuple[str, str]]:
    """(repository, day) of what GitHub no longer has. Each one once, although a later check can miss it again."""
    listed = {library.repository.casefold() for library in catalog.libraries.values()}
    gone: dict[str, tuple[str, str]] = {}
    for run in sorted(catalog.history, key=lambda run: run.finished or ""):
        for repository in run.gone if run.finished else ():
            if repository.casefold() not in listed:
                gone.setdefault(repository.casefold(), (repository, run.finished[:10]))
    return sorted(gone.values(), key=lambda item: item[1], reverse=True)
