"""A preview version of Shelf that visitors can choose, running beside the live one.

`SHELF_PREVIEW` says which side this process is on: "offer" on the live version, which invites people, "trial"
on the preview, which asks them what they think, and empty when there is no preview. The cookie makes
Caddy send someone to the preview.
"""

from __future__ import annotations

import re

import msgspec

from shelf import config

COOKIE = "shelf-preview"
COOKIE_AGE = 90 * 86400
# The version Caddy picked on their first visit, "new" or "current". It stays when they switch.
GROUP_COOKIE = "shelf-group"
MESSAGE_LIMIT = 1000
# The pages someone opened, which their browser remembers and sends along when they leave.
PAGES_KEPT = 60
PAGES_LISTED = 25
PAGE_ADDRESS = re.compile(r"/[\w./@+~%-]{0,199}")
# What people can write at any time, without a question.
ANYTIME = "anytime"
# Every question: its text and its answers.
MOMENTS: dict[str, tuple[str, dict[str, str]]] = {
    "first-look": ("How is the new Shelf so far?", {"better": "Better", "same": "About the same", "worse": "Worse"}),
    # For who got the new Shelf by chance, and has nothing to compare it with.
    "fresh-look": ("What do you think of Shelf so far?", {"good": "Good", "okay": "Okay", "bad": "Not great"}),
    "design": ("Does this design work for you?", {"yes": "Yes", "almost": "Almost", "no": "No"}),
    "releases": ("Is the new Releases page easier to follow?", {"yes": "Yes", "same": "About the same", "no": "No"}),
    "compare": ("Did Compare help you choose?", {"yes": "Yes", "partly": "Partly", "no": "No"}),
    "leaving": ("What made you go back?", {
        "looks": "The looks", "slow": "Too slow", "broken": "Something broke",
        "lost": "Couldn’t find things", "curious": "Just looking",
    }),
    ANYTIME: ("Tell us what you think", {}),
}


def mode() -> str:
    value = config.get("PREVIEW").strip().lower()
    return value if value in ("offer", "trial") else ""


def accepts(moment: str, answer: str, message: str) -> bool:
    """Whether this is feedback the page could have sent: a known answer, or only text at any time."""
    if moment not in MOMENTS or len(message) > MESSAGE_LIMIT or "\x00" in message:
        return False
    if moment == ANYTIME:
        return not answer and bool(message)
    return answer in MOMENTS[moment][1]


def visited(sent: str) -> list[tuple[str, int]]:
    """The pages in `[["/news", 2], …]`, in the order they were first opened. Only addresses on Shelf, without what was
    searched for; anything else in it is left out."""
    try:
        pages = msgspec.json.decode(sent, type=list[tuple[str, int]])
    except msgspec.DecodeError:
        return []
    return [(path, count) for path, count in pages if PAGE_ADDRESS.fullmatch(path) and 0 < count < 10_000][:PAGES_KEPT]


def describe(pages: list[tuple[str, int]]) -> str | None:
    if not pages:
        return None
    views = sum(count for _, count in pages)
    lines = [f"{views} view{'s' * (views != 1)} of {len(pages)} page{'s' * (len(pages) != 1)}"]
    lines += [f"- `{path}`" + (f" × {count}" if count > 1 else "") for path, count in pages[:PAGES_LISTED]]
    if len(pages) > PAGES_LISTED:
        lines.append(f"- and {len(pages) - PAGES_LISTED} more")
    return "\n".join(lines)
