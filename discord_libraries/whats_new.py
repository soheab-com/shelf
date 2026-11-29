"""Catalog feature updates for Settings → What's new, newest first. Library releases live in the news feed."""

from __future__ import annotations

FEATURES: list[dict[str, object]] = [
    {
        "date": "2026-11-29",
        "title": "Library health",
        "mockup": "health",
        "blurb": "See at a glance whether a library is still alive, and why.",
        "items": [
            "Every library gets a health score with a status (active, maintained, slowing down, dormant, abandoned or archived) and a verdict.",
            "The new Health tab explains why: reasons to use it or not, what updates to expect, how often it releases, who works on it, and how the score is made.",
            "Tap the heart on a card for a quick summary.",
            "Sort and filter the catalog by health.",
            "Hide any part of it in Settings → Health.",
        ],
    },
    {
        "date": "2026-11-29",
        "title": "Star history",
        "mockup": "stars",
        "blurb": "Follow a library's new stars week by week.",
        "items": [
            "A Stars tab in each library's activities shows new stars week by week, with a bar for every day.",
            "The Changes tab lists daily star gains from GitHub next to the catalog's own checks.",
        ],
    },
    {
        "date": "2026-11-28",
        "title": "Easier browsing",
        "mockup": "browsing",
        "blurb": "Sort both ways, swipe on phones and page through add-ons and forks.",
        "items": [
            "Sort in either direction.",
            "Swipe controls on phones, and the navbar lens can jump to the top or bottom.",
            "Add-ons and forks are paginated, and activity tabs moved into the bottom bar.",
            "Recent commits show in a library's activities, with links to issue and pull request authors.",
        ],
    },
    {
        "date": "2026-11-28",
        "title": "A Liquid Glass redesign",
        "mockup": "glass",
        "blurb": "Search, filters and navigation float on a glass layer.",
        "items": [
            "A new glass control layer for search, filters and navigation.",
            "What's new now covers discovery runs and partial refreshes correctly.",
        ],
    },
    {
        "date": "2026-11-26",
        "title": "Themes and settings",
        "mockup": "themes",
        "blurb": "Light, dark or your device's look, with your own accent colour.",
        "items": [
            "Pick light, dark or your device's look, and an accent colour.",
            "Latest commits, top forks and a history of catalog checks for every library.",
        ],
    },
    {
        "date": "2026-11-25",
        "title": "Library pages",
        "mockup": "pages",
        "blurb": "Packages, activity and artwork for every library.",
        "items": [
            "Tabs for packages and GitHub activity on every library.",
            "Repository artwork on cards and language labels.",
            "Suggest a library or an edit, reviewed before it goes live.",
        ],
    },
]


# Changes whenever a new entry is added, so the home screen shows the tour again.
LATEST = f"{FEATURES[0]['date']}:{FEATURES[0]['title']}"
