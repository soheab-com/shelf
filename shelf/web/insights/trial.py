"""How a preview version is doing: who was offered it, who joined and left, and what they said."""

from __future__ import annotations

from collections import Counter

import msgspec

from shelf.db.database import database
from shelf.web.insights.base import Item, Period
from shelf.web.preview import MOMENTS

MESSAGE_LIMIT = 50


class Group(msgspec.Struct):
    """What the people did who got this version on their first visit, chosen by chance."""

    name: str
    visitors: int
    """Counted once a day each."""
    came_back: int
    opened: int
    searched: int
    pages: float
    switched: int
    """How many chose the other version."""


class TrialReport(msgspec.Struct):
    shown: int
    joined: int
    dismissed: int
    opted_out: int
    left: int
    groups: list[Group]
    answers: dict[str, list[Item]]
    """Each question that was answered, with how often each answer was given."""
    messages: list[tuple[str, str, str, str]]
    """(when, question, answer, text), newest first."""


# Names that start with "server-" are of the experiment in shelf/web/experiment.py.
async def report(period: Period) -> TrialReport | None:
    """None when no preview was ever offered."""
    async with database.suggestions_connection() as conn:
        if await conn.fetchone("SELECT 1 FROM preview_events WHERE event NOT LIKE 'server-%' LIMIT 1") is None:
            return None
        events = dict(await conn.fetchall(
            "SELECT event, count(*) FROM preview_events WHERE created_at >= ? AND created_at < ? GROUP BY 1", period.stamps))
        answers = await conn.fetchall(
            "SELECT moment, answer, count(*) FROM preview_feedback"
            " WHERE answer != '' AND created_at >= ? AND created_at < ? GROUP BY 1, 2", period.stamps)
        messages = await conn.fetchall(
            "SELECT created_at, moment, answer, message FROM preview_feedback"
            " WHERE message != '' AND moment NOT LIKE 'server-%' AND created_at >= ? AND created_at < ? ORDER BY created_at DESC, id DESC LIMIT ?",
            (*period.stamps, MESSAGE_LIMIT))
    async with database.catalog_connection() as conn:
        totals = {row[0]: row[1:] for row in await conn.fetchall(
            "SELECT grp, sum(visitors), sum(came_back), sum(opened), sum(searched), sum(views) FROM visit_groups"
            " WHERE day BETWEEN ? AND ? GROUP BY 1", period.bounds)}
    groups = [
        Group(name, visitors, back, opened, searched, round(views / visitors, 1), events.get(switch, 0))
        for key, name, switch in (("new", "New Shelf", "left_assigned"), ("current", "Current Shelf", "joined_assigned"))
        if key in totals for visitors, back, opened, searched, views in (totals[key],) if visitors
    ]
    counts = Counter({(moment, answer): count for moment, answer, count in answers})
    return TrialReport(
        **{name: events.get(name, 0) for name in ("shown", "joined", "dismissed", "opted_out", "left")},
        groups=groups,
        answers={
            question: given for moment, (question, labels) in MOMENTS.items()
            if (given := [Item(name=label, count=count) for answer, label in labels.items() if (count := counts[moment, answer])])
        },
        messages=[
            (at, MOMENTS[moment][0], MOMENTS[moment][1].get(answer, ""), text)
            for at, moment, answer, text in messages if moment in MOMENTS
        ],
    )
