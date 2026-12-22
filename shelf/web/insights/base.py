"""The parts every insights page uses: a period, filters that live in the address, and ranked lists."""

from __future__ import annotations

from collections.abc import Callable, Container, Iterable, Mapping
from datetime import UTC, date, datetime, timedelta
from typing import Any
from urllib.parse import urlencode

import msgspec

# Older visits are deleted, so there is nothing to choose before this.
OLDEST = 400
RANGES = {"today": "Today", "yesterday": "Yesterday", "7": "7 days", "30": "30 days", "90": "90 days", "365": "12 months"}
LIST_LIMIT = 60


class Period(msgspec.Struct, frozen=True):
    """Whole UTC days, the first and the last included."""

    key: str
    start: date
    end: date

    @property
    def days(self) -> int:
        return (self.end - self.start).days + 1

    @property
    def before(self) -> Period:
        """As many days, right before this one."""
        return Period("", self.start - timedelta(days=self.days), self.start - timedelta(days=1))

    @property
    def unit(self) -> str:
        return "hour" if self.days == 1 else "week" if self.days > 92 else "day"

    @property
    def ongoing(self) -> bool:
        return self.end >= datetime.now(UTC).date()

    @property
    def bounds(self) -> tuple[str, str]:
        """For a column with days: `day BETWEEN ? AND ?`."""
        return self.start.isoformat(), self.end.isoformat()

    @property
    def stamps(self) -> tuple[str, str]:
        """For a column with timestamps: `at >= ? AND at < ?`."""
        return self.start.isoformat(), (self.end + timedelta(days=1)).isoformat()

    def list_days(self) -> list[str]:
        return [(self.start + timedelta(days=i)).isoformat() for i in range(self.days)]

    def series(self, counts: Mapping[str, int]) -> list[tuple[str, int]]:
        """Counts by day (or by "00" to "23" within one day) as bars. A year of days is too many bars to
        tell apart, so those are weeks, of which the newest is always whole."""
        if self.unit == "hour":
            return [(f"{hour:02}:00", counts.get(f"{hour:02}", 0)) for hour in range(24)]
        days = [(day, counts.get(day, 0)) for day in self.list_days()]
        if self.unit == "day":
            return days
        return [(days[i][0], sum(count for _, count in days[i : i + 7])) for i in range(len(days) % 7, len(days), 7)]


def _day(value: str) -> date | None:
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def period_of(query: Mapping[str, str]) -> Period:
    """The period an address asks for. Dates win from a named range; anything else means 30 days."""
    today = datetime.now(UTC).date()
    first, last = _day(query.get("from", "")), _day(query.get("to", ""))
    if first or last:
        end = min(last or today, today)
        start = max(first or end - timedelta(days=29), today - timedelta(days=OLDEST))
        start, end = sorted((min(start, today), max(end, today - timedelta(days=OLDEST))))
        return Period("custom", start, end)
    key = query.get("range", "")
    if key in ("today", "yesterday"):
        day = today - timedelta(days=key == "yesterday")
        return Period(key, day, day)
    key = key if key in RANGES else "30"
    return Period(key, today - timedelta(days=int(key) - 1), today)


class Filters:
    """What an insights page is narrowed to. Every choice is part of the address, so it can be kept or shared."""

    def __init__(self, query: Mapping[str, str], fields: Mapping[str, str], defaults: Mapping[str, str] | None = None,
                 choices: Mapping[str, Container[str]] | None = None) -> None:
        """`fields` says what each is called, or "" for one that arranges the page instead of narrowing it."""
        self.period = period_of(query)
        self.fields = fields
        self.defaults = {"range": "30", **(defaults or {})}
        self.values = {key: query.get(key, "").strip()[:200] or self.defaults.get(key, "") for key in fields}
        for key, allowed in (choices or {}).items():
            if self.values[key] not in allowed:
                self.values[key] = self.defaults.get(key, "")

    def __getitem__(self, key: str) -> str:
        return self.values[key]

    def address(self, **changes: str) -> str:
        """This page with something else chosen. An empty value is no filter."""
        dates = {"from": self.period.start.isoformat(), "to": self.period.end.isoformat()}
        now = {**(dates if self.period.key == "custom" else {"range": self.period.key}), **self.values}
        if "range" in changes:
            now = {key: value for key, value in now.items() if key not in dates}
        chosen = {key: value for key, value in {**now, **changes}.items() if value and value != self.defaults.get(key)}
        return "?" + urlencode(chosen)

    def active(self, names: Mapping[str, Callable[[str], str]] | None = None) -> list[tuple[str, str, str]]:
        """(what, chosen, the address without it) for each filter in use."""
        return [
            (label, (names or {}).get(key, str)(self.values[key]), self.address(**{key: ""}))
            for key, label in self.fields.items()
            if label and self.values[key] and self.values[key] != self.defaults.get(key)
        ]


class Item(msgspec.Struct):
    """A row in a ranked list."""

    name: str
    count: int
    key: str = ""
    """The value to filter by, when the list belongs to a filter."""
    href: str = ""
    shown: str = ""
    """The count in other words, like "+12" or "4.5 MB"."""


def items(rows: Iterable[Any], name: Callable[[str], str] = str) -> list[Item]:
    return [Item(name=name(row[0]), count=row[1], key=str(row[0])) for row in rows if row[1]]


def change(now: int, before: int) -> int | None:
    return round(100 * (now - before) / before) if before else None
