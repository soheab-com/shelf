# Admin panel, refresh requests, stats and visitors (parts 2 and 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** One tabbed admin panel to manage refresh, refresh requests, reviews, runs, stats, visitors and tools. Visitors can request refreshes, scores can optionally be shown publicly, and the admin sees database and visitor stats.

**Architecture:** Each tab keeps its own route under `/admin/<tab>` and shares one tab bar component, so existing forms and redirects keep working. Old URLs redirect to the new tabs. New data lives in the catalog database (`refresh_requests`, `db_sizes`, `visits_daily`, `visit_terms`, `visitor_days`). Visits are counted by a middleware that buffers in memory and writes every minute.

**Tech Stack:** Litestar, Jinja, SQLite (asqlite), the existing settings CSS. Charts are plain HTML/CSS bars with hover labels, matching the mockups.

**Spec:** `docs/superpowers/specs/2026-12-10-dynamic-refresh-design.md`. Mockups: `~/.local/share/dl-refresh-spec/mockups/`.

## Global Constraints

- The owner said go ahead without asking: build, commit, push the feature branch and deploy (back up the live database first).
- Build first, tests at the end of each part.
- Site copy reads as written by a person: short, plain, no AI tone.
- Never public: who sent requests, API limits and calls, database stats and browser, pinned intervals (shown publicly only as "set by the owner").
- Visitors: counts only, no IPs stored. Unique visitors use a hash with a salt that changes every day. The opt-out cookie `catalog-health-views=off` skips counting. Bots are counted separately.
- The download and browser cover the catalog database only.

## Review Focus

1. **Refresh requests from people who aren't signed in, or for archived or unknown repos:** rejected with a clear message and nothing queued. Test in Task 4.
2. **Auto-approval limits per person and site-wide on a day boundary (UTC midnight):** the counts reset. Test in Task 4.
3. **A table name in the browser URL that isn't a catalog table** (including SQL in the name): 404, nothing executed. Test in Task 7.
4. **Visit counting on non-HTML responses** (assets, POSTs, 404s, admin pages): not counted. Test in Task 8.
5. **Public "Full" mode on a pinned repo:** shows "set by the owner" and no pin details. Test in Task 5.

---

### Task 1: Admin shell and tabs
- Tabs: Overview `/admin`, Refresh `/admin/refresh`, Requests `/admin/requests` (refresh requests plus the suggestions inbox), Reviews `/admin/reviews` (site reviews), Visitors `/admin/visitors`, Runs `/admin/runs` (today's updates page), Stats `/admin/stats`, Tools `/admin/tools`.
- Route names stay the same (`admin-review`, `admin-updates`, `admin-site-reviews`, `admin-tools`) with new paths. `/admin/review`, `/admin/updates` and `/admin/site-reviews` redirect with their query strings.
- `components/admin-tabs.html.jinja2`, included at the top of every admin page. Counts for pending requests and suggestions. The navbar owner row becomes one "Admin" link.
- Commit: `Put the admin pages under one set of tabs`

### Task 2: Overview tab
- Tiles: scheduler state and mode, due now, refreshed today, waiting for you.
- Gauges per bucket from `ratelimits.snapshot` with the reserve line, "Next runs" from `next_runs`, today's calls per hour from `api_calls`, and the last 6 history entries.
- When a bucket is below the reserve: a warning notice with the reset time.
- Commit: `Add the admin overview`

### Task 3: Refresh tab
- Settings form: mode, intervals per kind (hours, with day input allowed), archived (manual or every 60 days), slim below (percentile), weights, reserve share, public visibility (`off|basic|full`, new `Catalog.public_refresh`). POST `action=refresh-settings`, then rescore.
- Repo table: kind, score bar, standing, interval, last refreshed, next due, stored slim or full. Filters `kind`, `state` (`due|overdue|slim|archived|pinned`) and `q`. Sort by `score|next|last|name`, 50 per page.
- Per-repo actions (also used by the library admin box): `pin` (hours or `-1` for manual, empty to clear) and `refresh-now` (the existing single refresh).
- Commit: `Add the refresh tab with scores and settings`

### Task 4: Refresh requests
- Table `refresh_requests(id, library, repository, discord_id, username, name, avatar, context, created, status, reason, decided)` in the catalog database. `status` is one of `pending|approved|auto|denied`.
- `POST /request-refresh/{library}` needs a signed-in Discord account (`visitors.signed_in`). Rules (settings on the Requests tab, defaults): auto-approve on; not archived; last refresh older than 6 h; under 5 per person per day; under 50 site-wide per day (UTC); API above the reserve. All pass: `auto`, `queue_now`. Any fail: `pending` with the first failing rule as the reason.
- Approve: `queue_now`. Deny: status only.
- Requests tab: waiting, rules, earlier (last 50), then the existing suggestions.
- Tests: `test_request_needs_sign_in`, `test_request_auto_approved_when_rules_hold`, `test_request_pending_with_reason`, `test_daily_limits_reset_at_utc_midnight`, `test_unknown_or_archived_repo_rejected`.
- Commit: `Let visitors request a refresh`

### Task 5: Library page: admin box, public refresh info, request button
- Owner: the "Refresh" box with score, standing, each signal's points, interval, last and next refresh, stored size, requests in 30 days, "Refresh now", and the pin select.
- Public `basic`: "Refreshed about every N · next in M". `full`: plus the score and signal points. A pinned repo shows "set by the owner".
- "Request refresh" next to "Last updated" (sign-in prompt when signed out), with the confirmation sheet and the result message.
- About page: "How refreshing works" section when `full`.
- Test: `test_public_full_hides_pin_details`.
- Commit: `Show refresh timing and the request button on library pages`

### Task 6: Stats tab
- Table `db_sizes(day PRIMARY KEY, bytes, tables TEXT)`, written once a day by the scheduler (and on first load if today is missing).
- Tiles: database size against 7 days ago, slim count, API calls today against the 7-day average, median staleness (all and top 50).
- Charts: database size for 30 days, calls per day for 30 days. Table: calls by caller over 7 days. Table: each table's rows, size and 7-day growth, with a Browse link. Views over 30 days plus the top 5 libraries.
- `GET /admin/stats/download` streams a backup-API copy of the catalog database (`catalog-YYYY-MM-DD.sqlite3`). `POST action=shrink` runs `shrink()` under the lock in the background.
- Commit: `Add the stats tab with database and API stats`

### Task 7: Table browser
- `GET /admin/stats/table/{name}?offset=&q=`, where `name` must be in an allowlist of catalog tables. 50 rows per page. Blobs are shown as size and, for JSON or packed JSON, the first 200 characters. `q` filters on the table's first text column with LIKE.
- Test: `test_browser_rejects_unknown_table`, `test_browser_pages_rows`.
- Commit: `Add a read-only table browser`

### Task 8: Visitors
- Middleware on GET requests that return 200 HTML, outside `/admin` and `/manage`. It records page group (catalog, library, library tab, releases, about, settings, other), library id, referrer host (or Direct), country (`CF-IPCountry` or `X-Country` if the proxy sends one, else Unknown), browser, device (desktop, phone, tablet), new or returning (cookie `catalog-visited` with the first day), and bot (UA regex). It buffers in memory and flushes every 60 s to `visits_daily(day, page, library, referrer, country, browser, device, returning, bot, views)`. Unique visitors go to `visitor_days(day, hash)`, where hash = sha256(salt_of_day + ip + ua)[:16]. The salt is random per day and kept only in memory and in `scan_state` for today, and rows older than today are deleted, so visitors can't be linked across days. Search terms go to `visit_terms(day, term, searches, visitors, clicks)`, where a library page whose referrer has `?q=` counts a click. Data is kept 13 months.
- Visitors tab: range (`today|30|90|365`), tiles (visitors with change, page views per visitor, returning %, bots), visitors per day chart, top pages, libraries, referrers, countries, browsers, devices, search terms (2 or more visitors).
- Tests: `test_only_html_pages_counted`, `test_opt_out_not_counted`, `test_bot_counted_separately`, `test_unique_hash_changes_each_day`, `test_search_click_counted`.
- Commit: `Count visitors and add the visitors tab`

### Task 9: Tests, review, deploy
- `uv run pytest -q` all pass. A fresh reviewer checks parts 2 and 3. Fix the important findings, then deploy (backup, fast-forward, restart) and push.

### Task 10: Rewrite the About page
- Rework the About page (`templates/pages/about.html.jinja2` and `controllers/about.py`) so it's accurate for how the catalog works now: due-based refreshes, slim storage, the daily stars pass, refresh requests, health, reviews, discovery, visitor stats and privacy.
- Split it into tabs, shown as a bottom tab bar on phones and a top bar on wider screens, using the existing navbar component: Overview, How it works, Health, Data and privacy, Updates, Credits. Each tab gets proper sections with short headings and short paragraphs or lists.
- The copy must read as written by a person: plain words, short sentences, no filler or AI tone. Check it with the humanizer skill.
- Keep the anchors existing links use (for example `#about-updates` and `#refreshing`) working, or redirect them to the right tab.
- Commit: `Rewrite the About page with tabs`
