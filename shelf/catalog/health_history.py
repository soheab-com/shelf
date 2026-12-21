"""Turn stored Health history entries into readable events.

Each stored entry is a list of strings written by ``record_health_changes``:
``"Health score A → B"`` first, then optional status and verdict changes, the
explanation of a scoring change, a status hint and up to three factor changes
in the form ``"<factor> A → B · <detail>"``.
"""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any

from shelf.catalog.health import MODEL_CHANGES, SIGNALS, STATUS_CAPS, STATUSES

_FACTOR_NAMES = {label for label, _ in SIGNALS.values()}
_FACTOR_ICONS = {label: icon for label, icon in SIGNALS.values()}
_CHANGE = re.compile(r"^(?P<name>.+?) (?P<old>-?[\d.]+) → (?P<new>-?[\d.]+)$")
_LABEL_CHANGE = re.compile(r"^Health (?P<kind>status|verdict) (?P<old>.+?) → (?P<new>.+)$")
_MODEL_NOTES = set(MODEL_CHANGES.values())
_CAPS = {STATUSES[key][0]: cap for key, cap in STATUS_CAPS.items()}
# Row titles say what happened in plain words: (when the factor rose, when it fell).
_FACTOR_TITLES = {
    "Last maintenance activity": ("Fresh maintenance", "Longer since an update"),
    "Development pace": ("Development picked up", "Development slowed"),
    "Contributors": ("More contributors", "Fewer contributors"),
    "Adoption": ("Adoption grew", "Adoption fell"),
    "Releases": ("New release", "Longer since a release"),
    "Issue handling": ("Issue handling improved", "Issue handling slipped"),
    "Star trend": ("Stars picking up", "Stars slowing"),
    "License & docs": ("License or docs improved", "License or docs got worse"),
    "Shelf page views": ("More Shelf views", "Fewer Shelf views"),
    "Community reviews": ("Reviews improved", "Reviews dropped"),
}
_STATUS_TITLES = {"Copy": "Now a copy", "Just created": "Marked as just created", "Archived": "Archived on GitHub"}


def _first_sentence(text: str) -> str:
    """Factor details end with a note on method; the first sentence holds the facts."""
    head, _, rest = text.partition(". ")
    return head if rest else text.rstrip(".")


def _factor(entry: str) -> dict[str, Any] | None:
    change, _, detail = entry.partition(" · ")
    match = _CHANGE.match(change)
    if not match or match["name"] not in _FACTOR_NAMES:
        return None
    delta = float(match["new"]) - float(match["old"])
    return {
        "name": match["name"],
        "icon": _FACTOR_ICONS[match["name"]],
        "delta": delta,
        "shown": f"{delta:+.0f}" if abs(delta) >= 1 else ("slightly up" if delta > 0 else "slightly down"),
        "detail": _first_sentence(detail) if detail else "",
    }


def describe(history: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Newest first, like ``Database.health_history``."""
    events = []
    for index, entry in enumerate(history):
        older = history[index + 1] if index + 1 < len(history) else None
        reasons = entry["reasons"] or []
        previous = older["score"] if older else None
        if reasons and (match := _CHANGE.match(reasons[0])) and match["name"] == "Health score":
            previous = int(float(match["old"]))
            reasons = reasons[1:]
        status = verdict = None
        model = None
        factors, notes = [], []
        for reason in reasons:
            if reason in _MODEL_NOTES:
                model = reason
            elif label := _LABEL_CHANGE.match(reason):
                pair = (label["old"], label["new"])
                if label["kind"] == "status":
                    status = pair
                else:
                    verdict = pair
            elif factor := _factor(reason):
                factors.append(factor)
            else:
                notes.append(reason)
        delta = entry["score"] - previous if previous is not None else 0
        cap = _CAPS.get(status[1]) if status else None
        if cap is not None and entry["score"] == cap and delta < 0:
            notes.append(f"{status[1]} repositories score at most {cap}, however good the other signals look.")
        if previous is None:
            title = "First score"
        elif model:
            title = "Health measured differently"
        elif status:
            title = _STATUS_TITLES.get(status[1], f"Now {status[1].lower()}")
        elif verdict:
            title = f'Now rated "{verdict[1]}"'
        elif factors:
            same_way = [factor for factor in factors if (factor["delta"] > 0) == (delta > 0)]
            top = max(same_way or factors, key=lambda factor: abs(factor["delta"]))
            rose, fell = _FACTOR_TITLES.get(top["name"], (f"{top['name']} improved", f"{top['name']} dropped"))
            title = rose if top["delta"] > 0 else fell
        else:
            title = "Score went up" if delta > 0 else "Score went down"
        events.append({
            "at": entry["at"],
            "day": datetime.fromisoformat(entry["at"]),
            "score": entry["score"],
            "previous": previous,
            "delta": delta,
            "title": title,
            "subtitle": f"{status[0]} → {status[1]}" if status and model else "",
            "status": status,
            "verdict": verdict,
            "model": model,
            "factors": factors,
            "notes": notes,
        })
    return events
