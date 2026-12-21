"""Catalog feature updates for Settings → What's new, newest first. Library releases live in the news feed."""

from __future__ import annotations

from datetime import date, timedelta

LATEST_RELEASE: dict[str, object] = {
    "date": "2026-12-21",
    "title": "New themes, search by description and fairer Health scores",
    "slides": [
        {
            "title": "Try Material 3 or Liquid Glass",
            "mockup": "preview-styles",
            "description": "Material 3 uses your palette to color cards and group related buttons. Liquid Glass lets the page show through menus and navigation. Pick either style here to see its options.",
        },
        {
            "title": "Describe the library you need",
            "mockup": "intent-search",
            "description": "On Home, open Describe what you’re looking for and write it in your own words, like a Python library for a music bot that plays audio in voice channels. Shelf ranks repositories by how well their names, descriptions and topics match.",
        },
        {
            "title": "Move section tabs to the bottom",
            "mockup": "bottom-sections",
            "description": "On a phone, you can now keep tabs like Overview, Health and Activity just above the main navigation. Leave this off to keep them near the top.",
        },
        {
            "title": "Jump straight to libraries, add-ons or forks",
            "mockup": "home-counts",
            "description": "Home now shows the size of each collection below the search box. Tap a total to browse it.",
        },
        {
            "title": "Pull down to peek at your results",
            "mockup": "mobile-sheets",
            "description": "On phones, Filters and Sort open from the bottom. Drag the handle to make room for the list, then pull it back up to keep editing. You can resize repository feature details the same way.",
        },
        {
            "title": "See what changed a library’s Health",
            "mockup": "health-history",
            "description": "Health history names each change in plain words, like Fewer contributors or Development slowed, and the chart holds each score until the next check changes it. Tap a change to see what moved. On a phone, the details open from the bottom.",
        },
        {
            "title": "Take your settings to every device",
            "mockup": "account-activity",
            "description": "Sign in and turn on sync to keep your preferences, comparison and recently viewed repositories the same everywhere. Each one has its own switch, and turning one off deletes its account copy. Account also gathers your favorites, reviews, suggestions and refresh requests, with visit counting and data downloads under Privacy & data.",
        },
    ],
    "items": [
        "Settings now has four sections. Look in Design for Appearance, Catalog for cards and health scores, Sharing for embeds and images, and Account for privacy and data.",
        "Appearance is split into Theme, Text, Cards, Layout and Display. Under Text, choose Style default to follow the theme’s font. Material 3 uses Roboto Flex. The amber bar makes unsaved changes easier to spot.",
        "In Material 3, choose from nine palettes or start with your own color. In Liquid Glass, adjust Glass tint to control how much shows through. Both settings are under Theme.",
        "On wider screens, Material 3 and Discord start with a left sidebar. Liquid Glass keeps the bar at the bottom. Shelf respects any position you’ve already chosen.",
        "When you open a repository, its icon marks Libraries, Add-ons or Forks in the main bar. Extra tabs tuck into More while the current tab stays visible. Inside Activity, the second row scrolls away with the page.",
        "Home has a larger Shelf logo. Discord and Burgundy have new card and navigation designs, and Burgundy adds serif headings.",
        "Page and tab changes share a short fade that skips when reduced motion is on. A progress line appears for slower searches, and the previous results stay readable while you wait.",
        "Choose where Shelf opens under Appearance → Layout → Opening tab: Home, Overview, Libraries, Add-ons, Forks or Languages. Links to a specific page still open that page.",
        "Text size is now a slider with two smaller steps, Tiny and Extra small, for fitting more on screen.",
        "Pinch and double-tap zoom are off by default. To turn them back on, open Appearance → Display and enable Touch zoom.",
        "Tapping controls no longer leaves extra focus outlines. Keyboard focus stays visible, and the arrow keys adjust the height of open panels.",
        "Health scores are stricter about upkeep. Commits from a repository’s first two weeks count as setup, so a repository nobody has touched since then shows Just created. One burst of updates in an otherwise quiet year shows Occasional. Active now needs updates in at least three separate weeks of the last three months.",
        "Forks are judged on their own work. Shelf asks GitHub which commits a fork has that the original doesn’t, and only those count toward its score. A fork with no changes of its own shows Copy. If the original is still active and the fork has fallen well behind, Health suggests the original instead. Releases from before the fork was made belong to the original and no longer count for the fork.",
        "Development pace now notes how many weeks had updates and the usual gap between them. Last commit shows the repository’s own latest change, and Gaining interest needs at least five new stars.",
        "Because of these changes, some scores moved at once. Health history marks that change so you can tell it apart from changes in the repository.",
    ],
}

FEATURES: list[dict[str, object]] = [
    LATEST_RELEASE,
    {
        "date": "2026-12-18",
        "title": "A new Home and side-by-side repository comparisons",
        "slides": [
            {
                "title": "Start with a search or follow a suggestion",
                "mockup": "search-first-home",
                "description": "Type a few letters on Home to jump straight to a repository. The suggestions change on reload, and the repository pick comes from Overview’s default filters. Open Overview in navigation to browse the full results.",
            },
            {
                "title": "Compare what matters to you",
                "mockup": "repository-comparison",
                "description": "Add up to four repositories from their pages or search for them in Compare. Check health, activity, releases, and documentation side by side. Turn on Differences only to hide matching rows.",
            },
            {
                "title": "Find a repository for an embed or image",
                "mockup": "sharing-repository-picker",
                "description": "In Discord Embeds or Share Images, search by name or owner/repository. Picking a match updates the preview and keeps the design you selected.",
            },
            {
                "title": "Turn off decorative gradients across Shelf",
                "mockup": "decorative-gradients",
                "description": "The Decorative gradients switch in Appearance now applies to Home, catalog cards, and repository panels. Turn it off for flat backgrounds. Repository artwork stays as supplied.",
            },
        ],
        "items": [
            "The floating Compare button keeps your selection within reach while you browse. Use Clear comparison to start over.",
            "On phones, repository names stay visible as you scroll. Sort by name, stars, health score, or last push, or switch to Stacked view.",
            "Favorites now shows the latest releases from repositories you’ve saved.",
            "Repository tabs have a compact header on phones. The Health tab puts its update button there, so the score starts right below.",
        ],
    },
    {
        "date": "2026-12-14",
        "title": "A fresh look and four ways to browse Shelf",
        "slides": [
            {
                "title": "DM Sans is Shelf’s new default font",
                "mockup": "font-settings",
                "description": "Meet DM Sans, Shelf’s new default font. Want to make it your own? Try Saira or Atkinson Hyperlegible Next and find a text size that feels right in Typography.",
            },
            {
                "title": "Four ways to view the catalog",
                "mockup": "catalog-layouts",
                "description": "Try Cards for the full picture, List for details in a single column, Strips for a quick scan, or Tiles for a compact grid. Pick a view above the results, then set the column count in Cards or Tiles.",
            },
            {
                "title": "Preview your appearance changes",
                "mockup": "appearance-live-preview",
                "description": "Now you can see your choices on a sample card as you go. Try square corners, bold or accent-colored borders, and different shadows. Found a look you love? Choose Apply changes.",
            },
            {
                "title": "Page titles are centered on phones",
                "mockup": "mobile-page-titles",
                "description": "Titles like Overview now sit in the center at the top of the page on phones.",
            },
            {
                "title": "A clearer look at Discord communities",
                "mockup": "community-activity",
                "description": "The Community tab puts server details, features, and Discord activity in sections you can expand. If the server shares activity publicly, you can browse Discord’s member sample and tap a member to see their status and available activity.",
            },
        ],
        "items": [
            "Settings now has its own navigation for jumping between Appearance, Cards, Health, and the other settings pages.",
            "Repository refresh requests now show that they’re queued for the next scheduled refresh.",
        ],
    },
    {
        "date": "2026-12-13",
        "title": "Health history, brand colors, and keeping your place",
        "slides": [
            {
                "title": "Reloading keeps your place",
                "mockup": "remember-scroll",
                "description": "Reloading a page brings you back to where you were, even in a long list. You can turn this off in Settings → Appearance.",
            },
            {
                "title": "Languages in their own colors",
                "mockup": "language-pills",
                "description": "Language badges now use each language’s own logo colors, like Python’s blue and yellow. Tap a badge to see every library in that language.",
            },
            {
                "title": "Scores on every card",
                "mockup": "score",
                "description": "Library cards now show the round health score by default, so you can compare libraries at a glance. Prefer the heart or just the number? Change it in Settings → Cards.",
            },
            {
                "title": "A clearer Health card",
                "mockup": "health",
                "description": "The Health card on a library’s overview now shows the score next to a short summary, plus the last commit, releases and contributors from the past year, and whether more updates are likely. Tap Details for the full breakdown.",
            },
            {
                "title": "See how a library’s health changes",
                "mockup": "health-history",
                "description": "The Health tab now keeps a history of each library’s score. Each change is listed with the reason behind it, like fewer releases or slower maintenance. Tap Check for updates to get the latest score without waiting for the next refresh.",
            },
        ],
        "items": [
            "Health history only lists readings where the score changed, so repeated checks don’t fill it up.",
            "Tap a language badge on a card or a library’s overview to filter the catalog by that language.",
            "Added <strong>Remember scroll position</strong> to <a href=\"/settings/look\">Settings → Appearance</a>.",
        ],
    },
    {
        "date": "2026-12-13",
        "title": "A fresh layout, live search, and faster pages",
        "slides": [
            {
                "title": "Cleaner library pages",
                "mockup": "repo-redesign",
                "description": "A library’s overview now puts the banner, title, links, and main stats together at the top without extra boxes around them. Other tabs have their own headers that update right away when you switch, and the action buttons line up in a two-column grid on phones.",
            },
            {
                "title": "A simpler layout for Discord features",
                "mockup": "features-redesign",
                "description": "Discord feature pages now split preview images and code samples into separate boxes, with compact tiles for each library’s status. Clicking a feature from a library page takes you straight there, with a Back button to return.",
            },
            {
                "title": "Search updates the list as you type",
                "mockup": "live-search",
                "description": "Typing in the search bar now filters the cards right below instead of popping up a separate dropdown. Your filters, sort order, and URL stay in sync the whole time.",
            },
            {
                "title": "Pick your corners, borders, and icon colors",
                "mockup": "appearance-controls",
                "description": "Open Settings → Appearance to change corner roundness (Sharp, Default, Round, or Extra) and card borders (None, Subtle, or Crisp) across the whole site. Stat and section icons also have subtle colors now, which you can turn off on the same page.",
            },
            {
                "title": "Faster pages, native navbar, and a new contact page",
                "mockup": "shelf-layout-perf",
                "description": "Shared pages are now pre-rendered for faster loads, icons switched to Phosphor, and link previews and Discord embeds render directly in Shelf. Pages share the same width and header size, secondary links moved to the footer, and there is a new Contact & feedback page.",
            },
        ],
        "items": [
            "Shared pages are pre-rendered, catalog rows update in the background, and link previews, share images, and Discord embeds now render directly in Shelf.",
            "Replaced the old navbar and icon set with a native Shelf bar and Phosphor icons, with consistent active highlights on desktop and mobile.",
            "Added a <a href=\"/contact\">Contact &amp; feedback</a> page in the footer with Discord contact info and a quick form to send ideas, bug reports, or missing data.",
            "Widened the desktop filter sidebar and tidied up the dropdowns and Reset / Clear all buttons so labels don’t get cut off.",
            "Gradients only show up when Background gradient is turned on in <a href=\"/settings/look\">Settings → Appearance</a>.",
            "Releases, Suggest a library, Site reviews, About, Favorites, and Settings now use multi-column layouts on wider screens and fit better on phones.",
        ],
    },
    {
        "date": "2026-12-10",
        "title": "What’s new on Shelf",
        "slides": [
            {
                "title": "Every Discord feature in one place",
                "mockup": "discord-features",
                "description": "Discord features now has its own page. See each new Discord feature, how many libraries have released it, and which ones are still working on it. Open More on the home page to find it.",
            },
            {
                "title": "Keep your favorite repositories handy",
                "mockup": "favorites",
                "description": "Sign in with Discord, then tap the star on any library, add-on or fork to save it. The star updates in place and a short confirmation appears. Open Favorites from the home page to see your private list on any device. Tap the star again to remove a repository. Don’t need favorites? Turn them off in Settings → Discord.",
            },
            {
                "title": "Meet Shelf",
                "mockup": "shelf-brand",
                "description": "Shelf now lives at shelf.soheab.com, with a new name, icon and sharing banner. Links from the old address redirect to the same pages.",
            },
            {
                "title": "A clearer navbar and About page",
                "mockup": "about-tabs",
                "description": "The Liquid Glass navbar has been refreshed. About now has seven sections on how Shelf finds, reads and updates repositories, and all seven tabs are visible on phones.",
            },
            {
                "title": "Request a repository refresh",
                "mockup": "refresh-request",
                "description": "Shelf checks repositories on different schedules based on visits, health, reviews and GitHub stars. Add-ons and forks refresh less often. To ask for an update, choose Request refresh in Freshness on a library page and sign in with Discord.",
            },
        ],
        "items": [
            "Favorites can be turned off in <a href=\"/settings/account#favorites-setting\">Settings → Discord</a>. That hides the stars and the Favorites tab, and keeps your saved list.",
            "News is now called Releases. Its Activity and New tabs show what changed and which repositories were added or removed.",
            "Search suggestions stay open until you tap or scroll outside them.",
            "The admin panel has dedicated tabs for refresh settings, incoming requests, run history and stats.",
        ],
    },
    {
        "date": "2026-12-09",
        "title": "Review Shelf",
        "items": [
            "Choose Review the site on Shelf to leave a rating and tell us what would make Shelf better for you.",
        ],
    },
    {
        "date": "2026-12-06",
        "title": "More detail on Discord feature support",
        "items": [
            "Open a feature in a library’s Discord features tab to see its support status, related pull requests and commits, and any available documentation or screenshots.",
            "Changes to Discord feature support also appear in the library’s activity calendar.",
        ],
    },
    {
        "date": "2026-12-06",
        "title": "Find actively maintained Discord libraries",
        "slides": [
            {
                "title": "Recent activity comes first",
                "mockup": "catalog-recommendations",
                "description": "Shelf tabs default to active or maintained repositories pushed within the last 90 days. Recommended sorting uses health, push recency, and GitHub stars. Tap a Health, Status, or Pushed in pill to change it, or open Filters for more options. Try Healthy (score 60+) when choosing a library for a new project, Last 30 days for recent activity, or a custom number of days.",
            },
            {
                "title": "Choose how many cards you see",
                "mockup": "catalog-preview-size",
                "description": "The overview starts with up to 10 cards each for libraries, add-ons, and forks. Use Cards per section under Layout in Filters to choose a limit from 3 to 30. Each section shows how many cards it contains.",
            },
        ],
    },
    {
        "date": "2026-12-06",
        "title": "Burgundy and a fresh look for every style",
        "slides": [
            {
                "title": "Try the refreshed styles",
                "mockup": "style-refresh",
                "description": "Open Settings → Appearance to try Burgundy, inspired by the iPhone 18 Pro finish. All eight styles have more distinct colours, card shapes and controls, especially in Light mode. The picker previews both modes, and Background gradient adds an optional wash of colour.",
            },
        ],
    },
    {
        "date": "2026-12-04",
        "title": "Repository reviews and a fuller picture of contributors",
        "title_without_reviews": "A fuller picture of contributors",
        "slides": [
            {
                "title": "Read and write repository reviews",
                "mockup": "library-reviews",
                "description": "Open Reviews on a library, add-on, or fork to read what the community has shared. Sort by Latest or Most liked, or vote on a review. To write your own, choose Add my review on the overview and sign in with Discord. Ratings support half stars.",
            },
            {
                "title": "See who helped build the repository",
                "mockup": "people-history",
                "description": "People now counts commits from the past year on the default branch. Scanning the full year gives a more complete picture of contributors, including people who haven’t committed recently.",
            },
        ],
        "items": [
            "You can have one active review per repository and publish up to two new reviews there per UTC day. You can edit each review once and delete it whenever you want.",
            "Hide reviews in Settings → Appearance. In Settings → Health, you can separately choose whether review ratings and recent visits to the Shelf page count toward the Health score.",
        ],
    },
    {
        "date": "2026-12-03",
        "title": "Styles and banners that adapt to dark mode",
        "slides": [
            {
                "title": "Pick a style",
                "mockup": "styles",
                "description": "Settings → Appearance now has Styles: Default, Matte, Discord, Nord, Solarized, Rosé Pine and Midnight. Each has a light and a dark version and follows your theme. Matte is flat and low-glare with a red accent, and an accent colour you pick still replaces a style’s own.",
            },
        ],
        "items": [
            "What’s new is split into week tabs, with a large heading for each day.",
            "The card preview in Settings → Cards stays pinned at the top on phones, and you can hide it.",
            "Banner size in Settings → Cards is laid out like the other choices, so its label no longer gets squeezed.",
        ],
    },
    {
        "date": "2026-12-03",
        "title": "Bigger banners and new Discord embeds",
        "slides": [
            {
                "title": "Bigger, clearer repository banners",
                "mockup": "banners",
                "description": "Banners now use a repository’s own GitHub social preview when it has one, and fall back to a README image. They show larger on cards and at the top of library pages. Pick Small, Medium or Large under Banner size in Settings → Cards.",
            },
            {
                "title": "Share a library’s health in Discord",
                "mockup": "embeds",
                "description": "Three new embed designs show a library’s health: Health score, Health breakdown with every signal, and a one-line Health badge. Embeds now show the repository banner too, with a new Banner card design. Pick one in Settings → Embeds.",
            },
        ],
    },
    {
        "date": "2026-12-02",
        "title": "Activity calendar, faster search & clearer library pages",
        "slides": [
            {
                "title": "A calendar for library activity",
                "mockup": "activity-calendar",
                "description": "Open Calendar under Activity to browse stars, commits, pull requests, issues, and new forks by month. Select a day to see the recorded activity and open individual entries on GitHub.",
            },
            {
                "title": "Faster search with richer suggestions",
                "mockup": "catalog-search",
                "description": "Search puts exact library and repository names first. Suggestions show avatars, language colours, and Fork or Add-on badges. They load as you type, keeping the initial home page smaller.",
            },
            {
                "title": "Library pages are easier to scan",
                "mockup": "library-refresh",
                "description": "Overview puts quick links and repository stats together. Health gives key facts their own cards, People lines up names and commit counts, and the Discord shortcut opens the library’s server details here.",
            },
        ],
    },
    {
        "date": "2026-12-01",
        "title": "Discord feature tracking & support servers",
        "slides": [
            {
                "title": "Discord feature tracking",
                "mockup": "feature-tracking",
                "description": 'Each tracked library now has a Discord features tab. Check which Discord features are supported, jump straight to the PR or commit, and open adoption charts. Thanks to the <a href="https://lib-tracking.discord.aitsys.dev/features" target="_blank" rel="noopener noreferrer">Discord Library Development Tracking</a> project.',
            },
            {
                "title": "Support servers",
                "mockup": "community",
                "description": 'Libraries with a Discord server now show an invite card on their overview and a dedicated Community tab with live online and member counts, high-res server banners, and a server widget.',
            },
            {
                "title": "A centered navbar",
                "mockup": "navbar",
                "description": 'The navbar now sits in a single centered row at the top on desktop with smooth hover pills, consistent full-width headers, and updated icons across the site.',
            },
            {
                "title": "Banners that fit",
                "mockup": "banners",
                "description": 'Repository banners now fit inside cards without getting stretched or cut off, and Discord server banners load in full high resolution.',
            },
            {
                "title": "A new favicon",
                "mockup": "favicon",
                "description": 'The site now has its own vector SVG favicon so it stands out cleanly in browser tabs and bookmarks.',
            },
        ],
    },
    {
        "date": "2026-12-01",
        "title": "Customize your library cards",
        "slides": [
            {
                "title": "Customize your cards",
                "mockup": "customize",
                "description": "Open the new Cards tab to choose which icons, text and stats appear. The live preview lets you try your choices on Library, Add-on and Fork cards.",
            },
            {
                "title": "Compact cards",
                "mockup": "compact",
                "description": "Turn on Compact cards in Settings → Cards for tighter spacing, shorter banners and single-line descriptions.",
            },
            {
                "title": "Health score on cards",
                "mockup": "score",
                "description": "Turn on Health score in Settings → Cards. The round gauge takes the place of the heart and opens the health summary. Minimal shows just the number beside the heart.",
            },
            {
                "title": "Icons and banners",
                "mockup": "artwork",
                "description": "Use Library icon and Repository banner in Settings → Cards to show or hide each image independently.",
            },
            {
                "title": "Fairer health scores",
                "mockup": "health",
                "description": "Health uses non-bot commits and default-branch pull requests with a human author or merger. Bot-only activity and routine branch merges are excluded. Shelf pages also reuse health scores to load faster.",
            },
            {
                "title": "Recent releases",
                "mockup": "releases",
                "description": "The home page shows recent library releases. Release versions are easier to scan, and the Activities tab shows full commit subjects.",
            },
            {
                "title": "A search bar that gets out of the way",
                "mockup": "search",
                "description": "The search bar collapses once it sticks to the top and expands in place.",
            },
            {
                "title": "Richer package details",
                "mockup": "packages",
                "description": "The Packages tab groups details by manifest section and reads more fields from supported package files. Shelf can also recognise MIT license text when GitHub leaves the license unclassified.",
            },
            {
                "title": "People and roles",
                "mockup": "people",
                "description": "Library pages list people named by the repository and show their roles.",
            },
            {
                "title": "Smarter discovery",
                "mockup": "discovery",
                "description": "Discovery combines a recent sweep with a deeper crawl, recognises bot frameworks, and skips bot projects and untouched forks. Shelf owners can test a repository against discovery and follow logs for refresh and discovery runs.",
            },
        ],
    },
    {
        "date": "2026-11-29",
        "title": "Library health",
        "slides": [
            {
                "title": "A health score for every library",
                "mockup": "health",
                "description": "Every library gets a health score with a status (active, maintained, slowing down, dormant, abandoned or archived) and a verdict.",
            },
        ],
        "items": [
            "The new Health tab explains why: reasons to use it or not, what updates to expect, how often it releases, who works on it, and how the score is made.",
            "Tap the heart on a card for a quick summary.",
            "Sort and filter Shelf by health.",
            "Hide any part of it in Settings → Health.",
        ],
    },
    {
        "date": "2026-11-29",
        "title": "Star history",
        "items": [
            "A Stars tab in each library's activities shows new stars week by week, with a bar for every day.",
            "The Changes tab lists daily star gains from GitHub next to Shelf's own checks.",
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
            "Latest commits, top forks and a history of Shelf checks for every library.",
        ],
    },
    {
        "date": "2026-11-25",
        "title": "Library pages",
        "slides": [
            {
                "title": "Repository artwork",
                "mockup": "artwork",
                "description": "Repository artwork on cards and language labels.",
            },
        ],
        "items": [
            "Tabs for packages and GitHub activity on every library.",
            "Suggest a library or an edit, reviewed before it goes live.",
        ],
    },
]


def feature_updates(
    reviews_enabled: bool, favorites_enabled: bool = True,
) -> list[dict[str, object]]:
    """FEATURES without what's turned off: library reviews, and favorites (Admin → Tools)."""
    updates = FEATURES
    if not reviews_enabled:
        updates = [
            {
                "date": entry["date"],
                "title": entry["title_without_reviews"],
                "slides": [
                    slide for slide in entry["slides"] if slide["mockup"] != "library-reviews"
                ],
            }
            if "title_without_reviews" in entry
            else entry
            for entry in updates
        ]
    if not favorites_enabled:
        updates = [
            {
                **entry,
                **({"slides": [s for s in entry["slides"] if s["mockup"] != "favorites"]} if "slides" in entry else {}),
                **({"items": [item for item in entry["items"] if "favorite" not in item.lower()]} if "items" in entry else {}),
            }
            for entry in updates
        ]
    return updates


def weeks(today: date, updates: list[dict[str, object]]) -> list[dict[str, object]]:
    """FEATURES grouped by week (Monday first) and then by day, newest first, for What's new tabs."""
    this_monday = today - timedelta(days=today.weekday())
    grouped: dict[date, dict[str, list[dict[str, object]]]] = {}
    for entry in updates:
        day = date.fromisoformat(str(entry["date"]))
        monday = day - timedelta(days=day.weekday())
        grouped.setdefault(monday, {}).setdefault(day.isoformat(), []).append(entry)
    result = []
    for monday, days in grouped.items():
        sunday = monday + timedelta(days=6)
        offset = (this_monday - monday).days // 7
        if offset == 0:
            label = "This week"
        elif offset == 1:
            label = "Last week"
        elif monday.month == sunday.month:
            label = f"{monday.day}–{sunday.day} {sunday:%b}"
        else:
            label = f"{monday.day} {monday:%b} – {sunday.day} {sunday:%b}"
        result.append(
            {
                "key": monday.isoformat(),
                "label": label,
                "range": f"{monday.day} {monday:%B} – {sunday.day} {sunday:%B}",
                "days": [
                    {"date": key, "label": f"{date.fromisoformat(key):%A} {date.fromisoformat(key).day} {date.fromisoformat(key):%B}", "entries": entries}
                    for key, entries in days.items()
                ],
                "count": sum(len(entries) for entries in days.values()),
            }
        )
    return result
