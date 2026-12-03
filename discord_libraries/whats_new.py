"""Catalog feature updates for Settings → What's new, newest first. Library releases live in the news feed."""

from __future__ import annotations

LATEST_SLIDES = [
    {
        "title": "Bigger, clearer repository banners",
        "mockup": "banners",
        "description": "Banners now use a repository’s own GitHub social preview when it has one, and fall back to a README image. They show larger on cards and at the top of library pages. Pick Small, Medium or Large under Banner size in Settings → Cards.",
    },
]


FEATURES: list[dict[str, object]] = [
    {
        "date": "2026-12-03",
        "title": "Bigger repository banners with a size setting",
        "items": [slide["description"] for slide in LATEST_SLIDES],
    },
    {
        "date": "2026-12-02",
        "title": "Activity calendar, faster search & clearer library pages",
        "items": [
            "Open Calendar under Activity to browse stars, commits, pull requests, issues, and new forks by month. Select a day to see the recorded activity and open individual entries on GitHub.",
            "Search puts exact library and repository names first. Suggestions show avatars, language colours, and Fork or Add-on badges. They load as you type, keeping the initial home page smaller.",
            "Overview puts quick links and repository stats together. Health gives key facts their own cards, People lines up names and commit counts, and the Discord shortcut opens the library’s server details here.",
        ],
    },
    {
        "date": "2026-12-01",
        "title": "Discord feature tracking & support servers",
        "items": [
            'Each tracked library now has a Discord features tab. Check which Discord features are supported, jump straight to the PR or commit, and open adoption charts. Thanks to the <a href="https://lib-tracking.discord.aitsys.dev/features" target="_blank" rel="noopener noreferrer">Discord Library Development Tracking</a> project.',
            'Libraries with a Discord server now show an invite card on their overview and a dedicated Community tab with live online and member counts, high-res server banners, and a server widget.',
            'The navbar now sits in a single centered row at the top on desktop with smooth hover pills, consistent full-width headers, and updated icons across the site.',
            'Repository banners now fit inside cards without getting stretched or cut off, and Discord server banners load in full high resolution.',
            'The site now has its own vector SVG favicon so it stands out cleanly in browser tabs and bookmarks.',
        ],
    },
    {
        "date": "2026-12-01",
        "title": "Customize your library cards",
        "items": [
            "Open the new Cards tab to choose which icons, text and stats appear. The live preview lets you try your choices on Library, Add-on and Fork cards.",
            "Turn on Compact cards in Settings → Cards for tighter spacing, shorter banners and single-line descriptions.",
            "Turn on Health score in Settings → Cards. The round gauge takes the place of the heart and opens the health summary. Minimal shows just the number beside the heart.",
            "Use Library icon and Repository banner in Settings → Cards to show or hide each image independently.",
            "Health uses non-bot commits and default-branch pull requests with a human author or merger. Bot-only activity and routine branch merges are excluded. Catalog pages also reuse health scores to load faster.",
            "The home page shows recent library releases. Release versions are easier to scan, and the Activities tab shows full commit subjects.",
            "The search bar collapses once it sticks to the top and expands in place.",
            "The Packages tab groups details by manifest section and reads more fields from supported package files. The catalog can also recognise MIT license text when GitHub leaves the license unclassified.",
            "Library pages list people named by the repository and show their roles.",
            "Discovery combines a recent sweep with a deeper crawl, recognises bot frameworks, and skips bot projects and untouched forks. Catalog owners can test a repository against discovery and follow logs for refresh and discovery runs.",
        ],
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
