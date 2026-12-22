"""The line above a library that isn't a good start for something new, in words its maintainer can live with too."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any, Literal

import msgspec

from shelf.catalog.health import days_since, span


class Caution(msgspec.Struct):
    tone: Literal["bad", "warn"]
    title: str
    text: str


def caution(row: dict[str, Any], now: datetime | None = None) -> Caution | None:
    """None for a library that is fine, new, or still being worked on with a middling score."""
    health = row["health"]
    status = health["status"]
    if status == "archived":
        return Caution("bad", "This project is archived", "The owner made it read-only, so it won’t get fixes or follow changes in Discord.")
    if status == "copy":
        return Caution("bad", "This fork has no changes of its own", "Everything in it is also in the original, so look there first.")
    quiet = days_since(health["last_activity"], now or datetime.now(UTC))
    if status in ("abandoned", "dormant"):
        title = f"No updates for {span(quiet)}" if quiet is not None else "No sign of recent work"
        if status == "abandoned":
            return Caution("bad", title, "It looks like nobody maintains it anymore. For something new, pick a project that is still active.")
        return Caution("bad", title, "It may not be maintained anymore. Look at an active project before you start something new.")
    if status == "slowing":
        title = f"Quiet for {span(quiet)}" if quiet is not None else "Quiet for a while"
        return Caution("warn", title, "It may still work fine. Check whether anyone answers issues before you depend on it.")
    if health["verdict"] == "avoid":
        return Caution("bad", f"Health score {health['score']} out of 100", "Check what pulls it down before you build something new on it.")
    return None
