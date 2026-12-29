"""How the Discord server design is doing as an experiment: who tries it, stays or leaves, and what they said."""

from __future__ import annotations

from collections import Counter, defaultdict

import msgspec

from shelf.db.database import database
from shelf.web.experiment import EVENTS, MOMENTS, PREFIX
from shelf.web.insights.base import Item, Period

MESSAGE_LIMIT = 50


class ExperimentReport(msgspec.Struct):
    shown: int
    joined: int
    returned: int
    """Days on which someone still used it, after their first."""
    declined: int
    left: int
    answers: dict[str, list[Item]]
    messages: list[tuple[str, str, str, str, list[int]]]
    """(when, question, answer, text, pictures), newest first."""


async def report(period: Period) -> ExperimentReport:
    names = f"{PREFIX}%"
    async with database.suggestions_connection() as conn:
        events = dict(await conn.fetchall(
            "SELECT event, count(*) FROM preview_events WHERE event LIKE ? AND created_at >= ? AND created_at < ? GROUP BY 1",
            (names, *period.stamps)))
        answers = await conn.fetchall(
            "SELECT moment, answer, count(*) FROM preview_feedback"
            " WHERE moment LIKE ? AND answer != '' AND created_at >= ? AND created_at < ? GROUP BY 1, 2", (names, *period.stamps))
        messages = await conn.fetchall(
            "SELECT id, created_at, moment, answer, message FROM preview_feedback"
            " WHERE moment LIKE ? AND (message != '' OR id IN (SELECT feedback_id FROM feedback_pictures)) AND created_at >= ? AND created_at < ? ORDER BY created_at DESC, id DESC LIMIT ?",
            (names, *period.stamps, MESSAGE_LIMIT))
        pictures = defaultdict(list)
        for feedback_id, picture in await conn.fetchall("SELECT feedback_id, id FROM feedback_pictures ORDER BY id"):
            pictures[feedback_id].append(picture)
    counts = Counter({(moment.removeprefix(PREFIX), answer): count for moment, answer, count in answers})
    written = [(at, MOMENTS.get(moment.removeprefix(PREFIX)), answer, text, pictures[key]) for key, at, moment, answer, text in messages]
    return ExperimentReport(
        **{name: events.get(PREFIX + name, 0) for name in EVENTS},
        answers={
            question: given for moment, (question, labels) in MOMENTS.items()
            if (given := [Item(name=label, count=count) for answer, label in labels.items() if (count := counts[moment, answer])])
        },
        messages=[(at, asked[0], asked[1].get(answer, ""), text, shown) for at, asked, answer, text, shown in written if asked],
    )
