"""Catalog feature updates for Settings → What's new, newest first. Library releases live in the news feed."""

from __future__ import annotations

LATEST_SLIDES = [
    {
        "title": "Make library cards your own",
        "mockup": "customize",
        "description": "Open the new Cards tab to choose which icons, text and stats appear. The live preview lets you try your choices on Library, Add-on and Fork cards.",
    },
    {
        "title": "Compact cards",
        "mockup": "compact",
        "description": "Turn on Compact cards in Settings → Cards for tighter spacing, shorter banners and single-line descriptions.",
    },
    {
        "title": "Health scores on cards",
        "mockup": "score",
        "description": "Turn on Health score in Settings → Cards. The round gauge takes the place of the heart and opens the health summary. Minimal shows just the number beside the heart.",
    },
    {
        "title": "Repository artwork",
        "mockup": "artwork",
        "description": "Use Library icon and Repository banner in Settings → Cards to show or hide each image independently.",
    },
    {
        "title": "How health is scored",
        "mockup": "health",
        "description": "Health uses non-bot commits and default-branch pull requests with a human author or merger. Bot-only activity and routine branch merges are excluded. Catalog pages also reuse health scores to load faster.",
    },
    {
        "title": "Recent releases and commits",
        "mockup": "releases",
        "description": "The home page shows recent library releases. Release versions are easier to scan, and the Activities tab shows full commit subjects.",
    },
    {
        "title": "Search stays within reach",
        "mockup": "search",
        "description": "The search bar collapses once it sticks to the top and expands in place.",
    },
    {
        "title": "Package details and licenses",
        "mockup": "packages",
        "description": "The Packages tab groups details by manifest section and reads more fields from supported package files. The catalog can also recognise MIT license text when GitHub leaves the license unclassified.",
    },
    {
        "title": "People and their roles",
        "mockup": "people",
        "description": "Library pages list people named by the repository and show their roles.",
    },
    {
        "title": "Library discovery",
        "mockup": "discovery",
        "description": "Discovery combines a recent sweep with a deeper crawl, recognises bot frameworks, and skips bot projects and untouched forks. Catalog owners can test a repository against discovery and follow logs for refresh and discovery runs.",
    },
]


FEATURES: list[dict[str, object]] = [
    {
        "date": "2026-12-01",
        "title": "Customize your library cards",
        "items": [slide["description"] for slide in LATEST_SLIDES],
    },
    {
        "date": "2026-11-29",
        "title": "Library health",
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
        "items": [
            "A Stars tab in each library's activities shows new stars week by week, with a bar for every day.",
            "The Changes tab lists daily star gains from GitHub next to the catalog's own checks.",
        ],
    },
    {
        "date": "2026-11-28",
        "title": "Easier browsing",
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
        "items": [
            "A new glass control layer for search, filters and navigation.",
            "What's new now covers discovery runs and partial refreshes correctly.",
        ],
    },
    {
        "date": "2026-11-26",
        "title": "Themes and settings",
        "items": [
            "Pick light, dark or your device's look, and an accent colour.",
            "Latest commits, top forks and a history of catalog checks for every library.",
        ],
    },
    {
        "date": "2026-11-25",
        "title": "Library pages",
        "items": [
            "Tabs for packages and GitHub activity on every library.",
            "Repository artwork on cards and language labels.",
            "Suggest a library or an edit, reviewed before it goes live.",
        ],
    },
]


# Changes whenever a new entry is added, so the home screen shows the tour again.
LATEST = f"{FEATURES[0]['date']}:{FEATURES[0]['title']}"
