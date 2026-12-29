"""Catalog feature updates for Settings → What's new, newest first. Library releases live in the news feed."""

from __future__ import annotations

from datetime import date, timedelta

# Each slide's `skin` is the design its picture is drawn in. `wide` ones take a whole row, and `more` ones are only on the
# page: the pop-up tour keeps to the changes most visitors notice first.
LATEST_RELEASE: dict[str, object] = {
    "date": "2026-12-26",
    "title": "Every page redesigned, four new designs and fairer Health scores",
    "film": True,
    "slides": [
        {
            "title": "Every page redesigned",
            "mockup": "redesigned",
            "skin": "default",
            "wide": True,
            "description": "Home, lists, library pages, Health, Releases and Settings were taken apart and rebuilt from the same cards, bars and sheets. They now work alike, fit phones better and follow the design you choose.",
        },
        {
            "title": "Pick a design with its own character",
            "mockup": "preview-styles",
            "wide": True,
            "description": "Material 3 colors every surface from your palette, Liquid Glass lets the page shine through, Discord uses Discord’s own controls, and Burgundy is bound in satin cloth and gold foil. Each has its own icons and font.",
        },
        {
            "title": "Tabs remember where you were",
            "mockup": "tab-places",
            "skin": "glass",
            "description": "Open a library, go to Settings, and Libraries brings you straight back to it. Its icon stays on the tab so you can tell. Tap the tab again for the whole list. You can turn this off under Display.",
        },
        {
            "title": "Turn Liquid Glass holographic",
            "mockup": "holographic",
            "skin": "glass",
            "more": True,
            "description": "Foil shimmers behind the glass, on its edges and on buttons. With a mouse, cards lean as you move over them and catch the light. The switch sits under Theme when Liquid Glass is on, next to Glass tint.",
        },
        {
            "title": "An experiment: Shelf as a Discord server",
            "mockup": "discord-server",
            "skin": "server",
            "more": True,
            "description": "Libraries are servers, their pages are channels, and every library has a member list with profiles. Choose Discord server under Theme, with Discord’s own themes. Tell what doesn’t match Discord yet in the menu under the server’s name, with screenshots if you like.",
        },
        {
            "title": "One slider for speed, presets for the rest",
            "mockup": "performance",
            "skin": "default",
            "description": "Drag Performance from Full to Fastest and Shelf drops the heaviest effects first. Below it are presets like Essentials only, More on screen and Easier to read. Switch one off and your own choices come back.",
        },
        {
            "title": "Libraries stand on a shelf on Home",
            "mockup": "home-books",
            "skin": "burgundy",
            "description": "Every visit puts other active libraries on the shelf, and each design binds the books its own way. Tap one to open it. The totals below the search box take you straight to libraries, add-ons or forks. You can turn off the books, or only their animations.",
        },
        {
            "title": "Describe the library you need",
            "mockup": "intent-search",
            "skin": "material",
            "description": "Open Describe what you’re looking for on Home and start with one word: Shelf finishes the sentence and marks the words it looks for. It then ranks repositories by how well their names, descriptions and topics match. Under Display you can make this and the search box one, on Home or everywhere, and hide the search bar on other pages.",
        },
        {
            "title": "Search understands what you mean",
            "mockup": "search-meaning",
            "skin": "discord",
            "description": "“Keep trolls out” now finds moderation tools, even though it never says so. AI reads your description and Shelf sorts its results again, with libraries in the language you ask for higher up. It only gets your sentence, and you can turn it off under Display.",
        },
        {
            "title": "Pages move the way their design does",
            "mockup": "page-motion",
            "skin": "discord",
            "more": True,
            "description": "Open a library and its icon, name and banner travel from the card to the page. Burgundy turns pages like a book, and Discord slides them in from the side. Every kind of animation has a switch, and Shelf turns them off by itself on a device that can’t keep up.",
        },
        {
            "title": "A warning before you pick an old library",
            "mockup": "library-caution",
            "skin": "burgundy",
            "description": "Archived, inactive and very low scoring libraries now say so at the top of their page, along with active ones to look at instead.",
        },
        {
            "title": "Steady work beats one busy week",
            "mockup": "health-pace",
            "skin": "default",
            "more": True,
            "description": "Active now needs updates in at least three separate weeks of the last three months. One burst in a quiet year shows Occasional. Commits from a repository’s first two weeks count as setup, so one that nobody has touched since shows Just created.",
        },
        {
            "title": "Forks are scored on their own work",
            "mockup": "fork-commits",
            "skin": "material",
            "more": True,
            "description": "Only commits that the original doesn’t have count toward a fork’s score, and releases from before the fork no longer do. A fork without changes of its own shows Copy. If it has fallen far behind an active original, Health points you there.",
        },
        {
            "title": "See what changed a library’s Health",
            "mockup": "health-history",
            "skin": "discord",
            "description": "Health history names each change in plain words, like Fewer contributors or Development slowed, and the chart holds a score until the next check changes it. Tap a change to see what moved.",
        },
        {
            "title": "Meet the people behind a library",
            "mockup": "people-commits",
            "skin": "glass",
            "description": "Tap someone under People to see their latest commits without leaving the page. The library overview and its Discord page have a new layout too.",
        },
        {
            "title": "See what each release changed",
            "mockup": "release-notes",
            "skin": "burgundy",
            "description": "Releases sums up every new version in one line, warns about breaking changes and shows how many Discord features it added. Pick a language to narrow the list. Activity goes through the past week day by day, and New lists what was added to Shelf.",
        },
        {
            "title": "Swipe through a library’s days",
            "mockup": "calendar-days",
            "skin": "default",
            "more": True,
            "description": "A library’s calendar colors its busy days and marks its releases. Open a day to see the release, commits, pull requests and issues, then swipe to the next one, also into another month.",
        },
        {
            "title": "Every row in Compare explains itself",
            "mockup": "compare-hints",
            "skin": "discord",
            "more": True,
            "description": "Point at a row’s name, or tap it on a phone, to read what it means and which library comes out ahead.",
        },
        {
            "title": "Go back to a comparison you made",
            "mockup": "compare-history",
            "skin": "glass",
            "description": "Compare lists your last 12 comparisons with the icons of each repository. Tap one to open it again, or remove the ones you’re done with. The list stays in this browser.",
        },
        {
            "title": "Compare what you just looked at",
            "mockup": "compare-viewed",
            "skin": "burgundy",
            "more": True,
            "description": "The libraries you opened last are listed under Recently viewed on Compare. Tap one to add it, so you don’t have to look up its name. This list stays in your browser too, and Clear empties it.",
        },
        {
            "title": "Menus open from the bottom on phones",
            "mockup": "mobile-sheets",
            "skin": "material",
            "description": "Filters, sorting, menus, details and sharing all open as sheets within reach of your thumb. Drag the handle to make one smaller and see the list behind it, or pull it down to close it.",
        },
        {
            "title": "Keep section tabs at the bottom",
            "mockup": "bottom-sections",
            "skin": "glass",
            "more": True,
            "description": "On a phone, tabs like Overview, Health and Activity can sit right above the main navigation. Leave this off to keep them near the top.",
        },
        {
            "title": "Settings are easier to find, and to undo",
            "mockup": "settings-sections",
            "skin": "default",
            "more": True,
            "description": "Presets, Design, Catalog, Sharing and Account each have a tab, and Design is split into Theme, Text, Cards, Layout and Display. Reset all settings is at the bottom of every settings page.",
        },
        {
            "title": "Take your settings to every device",
            "mockup": "account-activity",
            "skin": "burgundy",
            "description": "Sign in and turn on sync to keep your preferences, comparison and recently viewed repositories the same everywhere. Each one has its own switch, and turning one off deletes its account copy.",
        },
        {
            "title": "Set the text size with a slider",
            "mockup": "text-size",
            "skin": "material",
            "more": True,
            "description": "There are two smaller steps, Tiny and Extra small, for fitting more on screen. Choose Style default as the font to follow the design you’re using.",
        },
        {
            "title": "Choose where Shelf opens",
            "mockup": "opening-tab",
            "skin": "discord",
            "more": True,
            "description": "Start on Home, Overview, Libraries, Add-ons, Forks or Languages. Links to a specific page still open that page.",
        },
        {
            "title": "The bar shows which library is open",
            "mockup": "bar-mark",
            "skin": "glass",
            "more": True,
            "description": "Open a repository and its icon marks Libraries, Add-ons or Forks in the main bar. Tabs that don’t fit move into More, and the current one always stays in view.",
        },
        {
            "title": "Look around a support server first",
            "mockup": "support-server",
            "skin": "discord",
            "more": True,
            "description": "A library’s Community tab shows its server the way Discord does, with the banner, who’s online and the open voice channels, so you know what you’re joining.",
        },
        {
            "title": "Maintainers can edit their own listing",
            "mockup": "maintainers",
            "skin": "default",
            "more": True,
            "description": "Sign in with GitHub and Shelf checks that you have the Maintain or Admin role on the repository. After that you can change the name, description and links, or take the listing off Shelf.",
        },
    ],
    # Smaller changes, with a small picture each.
    "minor": [
        {
            "title": "How search works, explained",
            "mockup": "search-explained",
            "skin": "default",
            "description": "About has a Search tab. It shows how Shelf finds and ranks libraries, and which related words it looks for.",
        },
        {
            "title": "Nine palettes and a tint",
            "mockup": "palettes",
            "skin": "material",
            "description": "Pick a palette or your own color in Material 3. In Liquid Glass, Glass tint sets how much shows through.",
        },
        {
            "title": "A sidebar on wide screens",
            "mockup": "sidebar",
            "skin": "discord",
            "description": "Material 3 and Discord start with one, and Liquid Glass keeps its bar at the bottom. A position you chose earlier stays.",
        },
        {
            "title": "Pace in plain numbers",
            "mockup": "pace-notes",
            "skin": "default",
            "description": "Development pace notes how many weeks had updates and the usual gap between them. Gaining interest needs at least five new stars.",
        },
        {
            "title": "Why some scores jumped",
            "mockup": "score-jump",
            "skin": "burgundy",
            "description": "The new Health rules moved some scores at once. Health history marks that day, so you can tell it apart from changes in the repository.",
        },
        {
            "title": "Reload and stay put",
            "mockup": "kept-tab",
            "skin": "glass",
            "description": "The tab you were on is still open after a reload, on every page.",
        },
        {
            "title": "Pages open faster",
            "mockup": "fast-pages",
            "skin": "discord",
            "description": "A tap gets an answer right away and only the part that changes is replaced. Liquid Glass gained the most. A line shows progress on slower searches, and the old results stay readable.",
        },
        {
            "title": "Empty pages that help",
            "mockup": "empty-pages",
            "skin": "burgundy",
            "description": "Pages that are empty or don’t exist say what happened and where to go next.",
        },
        {
            "title": "Info icons on library pages",
            "mockup": "info-icons",
            "skin": "material",
            "description": "They explain terms and buttons. On a phone, the explanation opens from the bottom.",
        },
        {
            "title": "Pinch to zoom is a choice",
            "mockup": "touch-zoom",
            "skin": "glass",
            "description": "Pinch and double-tap zoom are off by default. Turn them on with Touch zoom, under Design and then Display.",
        },
        {
            "title": "Outlines only for keyboards",
            "mockup": "focus-outline",
            "skin": "default",
            "description": "Tapping no longer leaves an outline behind. Keyboard focus stays visible, and the arrow keys resize open panels.",
        },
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
            "Choose Review Shelf to leave a rating and tell us what would make Shelf better for you.",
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
    reviews_enabled: bool, favorites_enabled: bool = True, maintainers_enabled: bool = True, ai_enabled: bool = True,
) -> list[dict[str, object]]:
    """FEATURES without what's turned off: library reviews, favorites (Admin → Tools), listings run by maintainers
    and descriptions read by AI (Admin → AI)."""
    updates = FEATURES
    switched_off = {mockup for mockup, on in (("maintainers", maintainers_enabled), ("search-meaning", ai_enabled)) if not on}
    if switched_off:
        updates = [
            {**entry, "slides": [s for s in entry["slides"] if s["mockup"] not in switched_off]} if "slides" in entry else entry
            for entry in updates
        ]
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
