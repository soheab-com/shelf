# Dynamic refresh, admin panel and stats

## Mockups

Static mockups of every new screen, in the site's own style, with example data: [open the mockups](mockups/). They show layout and content, not final wording.

## Why

Today every repo (821: 478 libraries, 242 addons, 101 forks) is refreshed in one
run every 12 hours. That spends GitHub calls, storage and bandwidth evenly on
repos nobody looks at. The goal: store less, call GitHub less, and spend
refreshes on what people actually want to see, while pages stay as fast and as
up to date as they are now or better.

## Goals

- Per-repo refresh timing driven by how much each repo matters.
- Separate, much rarer runs for forks and for addons.
- Visitors can request a refresh of a repo; requests are approved automatically
  or left for the owner.
- One admin panel with tabs, replacing the scattered admin pages.
- A stats page with database stats, a read-only table browser and a download
  button for the database file.

## Non-goals

- Changing how a single repo is fetched from GitHub (`GitHub.refresh`) beyond
  skipping heavy fields for low-priority repos.
- Public database or API stats. Those stay admin-only; only refresh timing and scores can be made public (see the toggle).

## Anti-goals

- Any visitor waiting on GitHub. Pages always render from stored data.
- Popular libraries getting staler than today.
- A repo silently never refreshing (except archived repos set to manual).

## Approaches

1. **Priority score + due time per repo** (picked as default). Each repo gets a
   score; the score maps to an interval; a runner refreshes only what is due,
   capped per run.
2. **Fixed groups** (hot / normal / cold / forks / addons on fixed timers).
   Simpler, coarser.
3. **On demand**: refresh when a page is opened and data is older than X.
   Cheapest, but the overview's stars and health go stale.

The owner asked for all three, selectable in the admin panel, with 1 as the
default. Forks and addons always use their own runs whatever the mode.

## Design

### Signals (stored per repo, recalculated after each refresh and once a day)

- Library page views: reuse the existing `library_views` table in
  `feedback.py`, which already keeps 30 days, respects the opt-out cookie and
  feeds health. Recording is switched on in production too. Bots are excluded
  by user agent. *(Builder's call.)*
- Position on the overview (default sort, by stars).
- Stars, health score, number of reviews.
- Days since the last push and the last release.
- Archived: manual-only by default. A setting changes this to a long interval.
- How much the repo changed on its last refresh (from `compare()`).
- Open suggestions or edits for the repo raise it.
- Time since the last refresh: an upper limit per type, so nothing except
  archived repos goes stale forever.

### Scheduling

- New table `refresh_state(repository_id, kind, score, interval_hours,
  last_refreshed, next_due, slim)`. `kind` is library, addon or fork.
- Mode setting: `score` (default), `groups`, `on_demand`.
  - score: the interval is interpolated between a minimum and a maximum per
    kind. Starting defaults: libraries 6 h to 3 days, addons 7 to 21 days,
    forks 14 to 30 days.
  - groups: hot, normal and cold by score cut-offs, each with a fixed
    interval.
  - on_demand: a library page view of a repo past its interval queues a
    background refresh. A lighter overview-only refresh (stars and push date)
    keeps the overview correct.
- The runner wakes every 15 minutes and refreshes due repos, highest score
  first, up to a call budget per run. It replaces the 12-hour refresh-all.
  Separate runners handle the addon and fork queues, each with its own
  schedule and budget.
- Pages never wait. The page renders stored data, and a stale repo is
  queued.

### Shared rules *(builder's calls)*

- All runners share one GitHub call budget per hour. Owner "refresh now" and
  approved requests skip the budget. When a run hits its budget, the remaining
  due repos wait for the next run. A repo past its maximum interval jumps to
  the front of the queue, so it can't starve.
- A cheap daily stars-and-push pass covers every repo. It uses batched GraphQL,
  about 9 calls for 821 repos. This keeps `star_counts`, the overview and star
  history free of gaps in every mode, and it's also the "lighter overview
  refresh" that on-demand mode relies on.
- Forks and addons use the same signals where they exist (views, stars, push).
  Missing signals count as zero, so their interval mostly comes from time.

### Tracking the GitHub rate limit

Today `http.py` reads the rate-limit headers on every response but only keeps
them in memory for the current run. The change:

- Each response's limit, remaining count and reset time is saved per bucket
  (REST core, GraphQL, search) in a `rate_limits` table. A `api_calls` table
  keeps hourly counts per bucket and per caller (library, addon or fork
  runner, daily pass, discovery, requests, manual). Hourly rows are kept 90
  days.
- **The budget follows the real limit** instead of a fixed number. Before a
  run starts, the runner reads what's left, keeps a reserve for manual work
  (default 10%), and spreads the rest evenly over the time until the reset.
  If plenty is left near a reset, it pulls tomorrow's due repos forward. If
  the limit is low, it refreshes only the highest scores and the overdue
  ones.
- **Automatic reactions:** if the remaining count drops below the reserve,
  automatic runs and auto-approval of requests pause until the reset, and the
  admin Overview shows a warning. Secondary rate-limit hits back the runners
  off and are logged.
- **Shown to the admin:** the Overview tab has a live gauge per bucket
  (remaining, limit, time to reset). The Stats tab has calls per hour and per
  day by caller, and how close each day came to the limit.

### Storing less

Repos below a score threshold, and all forks and addons, are stored "slim":
no `recent_commits`, `recent_pulls`, `recent_issues`, `recent_forks`,
`top_forks` or `pulse`. Those fields are about 97% of each record. The
library page shows a "detailed activity isn't tracked for this repo" note in
those sections. *(Builder's calls, below.)*

- Slim repos skip the GitHub calls for those fields, not just the storage.
- A slim record keeps a small summary: commit count over 90 days, merged PR
  count, latest release date. Health is computed from that summary, so slim
  repos keep a real health score and aren't stuck at low priority.
- Existing heavy data is removed on the repo's next refresh. A one-off
  "slim now" admin action reclaims the space immediately and runs `VACUUM`.
- When a repo rises above the threshold, its next refresh fills the fields in
  again.

### Showing the score (admin only)

- **Refresh tab**: a sortable table of every repo with kind, score, interval,
  last refresh, next due and slim or full. Clicking a row opens its breakdown.
- **Per repo**: when the owner is signed in, each library page shows a small
  admin box. It has the score, each signal's contribution (views, position,
  stars, health, reviews, push, release, archived, changes, open items,
  staleness), the interval, next due, and a "refresh now" button. Visitors
  never see it.

### Showing it publicly (toggle)

A setting on the Refresh tab, with three levels:

- **Off** (default): visitors see only "Last updated", as today.
- **Basic**: the library page also shows the next planned refresh and how
  often the repo is refreshed ("about every 8 hours").
- **Full**: the score and what each signal added, plus a public
  "How refreshing works" section on the About page with refresh totals
  (refreshes per day, median freshness, repos per kind).

Never public, at any level: who sent refresh requests, API limits and call
counts, the database stats and browser, and the owner's pinned intervals,
which show only as "set by the owner".

### Refresh requests

- A "Request refresh" button on the library page. It needs a signed-in Discord
  account, the same way reviews do.
- Auto-approve when all of these hold: not archived, last refresh older than
  6 h, the requester has sent fewer than 5 requests today, and fewer than 50
  have been approved site-wide today. Every threshold is an admin setting.
- Everything else goes to a queue in the admin panel for approve or deny.
- An approved request runs the refresh at the front of the queue.

### Admin panel

One page at `/admin` with tabs:

- **Overview**: run status, next runs, API budget left, pending items.
- **Refresh**: mode, intervals per kind, thresholds, the queue of due repos,
  per-repo score breakdown, manual refresh, pause.
- **Requests**: refresh requests and suggestions.
- **Reviews**: repo and site reviews.
- **Visitors**: below.
- **Runs**: run history and logs (today's updates page).
- **Stats**: below.
- **Tools**: the remaining tools.

Existing admin URLs redirect to the matching tab.

### Stats tab

- Database: file size, size and row count per table (from `dbstat`), growth
  over time (a daily size snapshot is kept), slim vs full repo counts.
- GitHub API: see "Tracking the GitHub rate limit".
- Refresh: repos per kind and interval, median staleness, request approval
  rate.
- Views: per day, top repos.
- Database browser: read-only paged view of each catalog table, and a
  download button that streams a consistent copy of the catalog database made
  with SQLite's backup API. The feedback database (sessions, tokens, Discord
  IDs) is never browsable or downloadable. *(Owner's decision.)*

### Visitors tab

Counts only, chosen by the owner. No IPs or raw requests are stored.

- soheab.com's proxy forwards the same visitor details it already sends for
  review forms (country, browser, platform, device, referrer host) on every
  page request.
- A new `visits_daily(day, page, referrer_host, country, browser, device,
  new_visitor, bot, total)` table holds daily totals. Pages are grouped by
  route: catalog, library page, tab, news, about, settings.
- Unique visitors are counted with a hash of IP, user agent and a salt that
  changes every day. The salt is thrown away at midnight UTC, so nobody can be
  followed across days. "Returning" means the visitor has the existing
  first-party opt-out/preferences cookie from an earlier day.
- Catalog search terms are counted the same way: daily totals, lowercased,
  cut to 60 characters, with how many led to a click on a result. Only terms
  used by at least 2 visitors are shown.
- The opt-out cookie skips all counting. Bots are counted separately and left
  out of every other figure.
- The tab shows visitors and page views per day, top pages, top libraries,
  referrers, countries, browsers, devices, new vs returning, and search
  terms, all filtered by a date range. Totals are kept 13 months.
- Library views for the refresh score keep using `library_views`.

## Constraints

- Litestar, Jinja templates and SQLite, as the project uses today.
- The live database is `~/.local/share/discord-libraries/catalog.sqlite3`.
- Built in this order: scheduler, admin panel, stats. Each step ships on its
  own.

## After this: rebrand (separate project)

Once the scheduler, admin panel and stats have shipped: a new name, logo,
banner and slogan for the site. This gets its own design round. It isn't part
of this build. The owner's starting idea for the slogan was "Fastest & Smartest
Discord libraries tracked out there", toned down.

## Left to the builder

- The exact score formula and weights. These should be visible in the Refresh
  tab so the owner can tune them.
- The bot filter list for views.
- The tab styling, matching the site's current look.
