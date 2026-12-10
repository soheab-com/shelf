# Dynamic refresh scheduler (part 1 of 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 12-hour refresh of all 821 repos with per-repo refresh timing driven by a priority score, separate addon and fork runs, slim storage, a daily stars pass and a budget that follows GitHub's real rate limit.

**Architecture:** Three new modules: `ratelimits.py` records limits and call counts from every response, `priority.py` computes signals and scores as pure functions, and `refresher.py` stores per-repo state and picks what's due. The existing `scheduler()` loop calls the refresher instead of `refresh-all`. `GitHub.refresh` gains a `slim` flag that skips the heavy fetches.

**Tech Stack:** Python 3.12, Litestar, asqlite/SQLite, msgspec, aiohttp. Tests use pytest and pytest-asyncio, added as uv dev dependencies.

**Spec:** `docs/superpowers/specs/2026-12-10-dynamic-refresh-design.md`

Part 2 (admin panel, refresh requests, public toggle, per-repo admin box) and part 3 (stats, database browser, visitors) get their own plans after this one ships. This plan stores everything they need and adds no UI beyond keeping the current updates page working.

## Global Constraints

- Owner's working rule: build every task first, then write and run all tests at the end (Task 8). No test-first.
- Owner's commit rule: show the diff and wait for approval before each commit. One-line message, no body, no co-author line.
- Pages never wait on GitHub. Nothing in this plan runs inside a request handler.
- Default intervals: libraries 6 h to 3 days, addons 7 to 21 days, forks 14 to 30 days. Archived repos are manual-only (setting: manual or every 60 days).
- Slim threshold: score below 35, plus every addon and fork.
- Reserve: 10% of each bucket's limit is kept for manual work.
- Default weights: views 25, overview position 15, stars 10, health 10, reviews 8, last push 12, last release 8, changed last time 6, open suggestions 6.
- Runner wakes every 15 minutes. A repo past its maximum interval goes to the front of the queue.
- The production database is `~/.local/share/discord-libraries/catalog.sqlite3`. Never run tests against it.

## Review Focus

1. **A rate limit hit mid-run:** the run stops cleanly, the remaining due repos stay due, and nothing is marked refreshed that wasn't. Test in Task 6.
2. **A repo that's gone from GitHub (deleted or renamed):** it keeps its state row, isn't retried every 15 minutes, and its next due time is pushed back by its maximum interval. Test in Task 6.
3. **A first run with no `refresh_state` rows:** all 821 repos must not come due at once. Initial due times are spread over each repo's interval. Test in Task 5.
4. **A repo that changes kind** (a library flagged as an addon, or one that becomes archived): the next score pass moves it to the new kind's intervals and slim rule. Test in Task 4.
5. **The daily pass with repos missing from the GraphQL response** (private or deleted): the other repos still update and the missing ones are logged. Test in Task 7.

---

### Task 1: Schema and settings

**Files:**
- Modify: `discord_libraries/schema.sql` (catalog section)
- Modify: `discord_libraries/database.py:240-300` (`load_catalog`, `save_catalog` settings)
- Modify: `discord_libraries/models/catalog.py:47-63`

**Interfaces:**
- Produces tables:
  - `rate_limits(bucket TEXT PRIMARY KEY, limit_total INTEGER, remaining INTEGER, reset_at INTEGER, updated TEXT)`
  - `api_calls(hour TEXT, bucket TEXT, caller TEXT, calls INTEGER, PRIMARY KEY(hour, bucket, caller)) WITHOUT ROWID`
  - `refresh_state(repository_id INTEGER PRIMARY KEY, kind TEXT, score REAL, signals TEXT, interval_hours REAL, last_refreshed TEXT, next_due TEXT, slim INTEGER, pinned_hours REAL, last_calls INTEGER)`. `signals` is JSON of per-signal contributions. `pinned_hours` uses `-1` for manual only.
- Produces `Catalog` fields (stored in `scan_state` like `refresh_hours`): `refresh_mode: str = "score"` (`score|groups|on_demand`), `intervals: dict[str, list[float]]` = `{"library": [6, 72], "addon": [168, 504], "fork": [336, 720]}`, `archived_hours: float = -1`, `slim_below: float = 35`, `reserve_share: float = 0.1`, `weights: dict[str, float]` (Global Constraints values), `last_stars_pass: str | None`. `intervals` and `weights` are stored as JSON strings.

- [ ] **Step 1:** Add the three tables to `schema.sql` with `CREATE TABLE IF NOT EXISTS`.
- [ ] **Step 2:** Add the fields to `Catalog` and read/write them in `load_catalog`/`save_catalog`. Missing keys fall back to the defaults above.
- [ ] **Step 3:** Start the app against a copy of the production DB (`CATALOG_DATABASE=/tmp/catalog-copy.sqlite3 CATALOG_DEV_MODE=1`). Expected: it starts, and `.tables` shows the three new tables.
- [ ] **Step 4:** Show the diff, then commit: `Add refresh state, rate limit and API call tables`

### Task 2: Rate limit tracking (`ratelimits.py`)

**Files:**
- Create: `discord_libraries/ratelimits.py`
- Modify: `discord_libraries/http.py:38-70` (constructor), `:113-121` (`remember_limit`), `:170-195` (response handling)

**Interfaces:**
- Produces:
  - `HTTPClient(..., caller: str = "manual")`. Callers: `libraries`, `addons`, `forks`, `stars`, `discovery`, `requests`, `manual`.
  - `async def record(db, bucket: str, limit: int, remaining: int, reset_at: int) -> None` upserts `rate_limits`.
  - `async def count_call(db, bucket: str, caller: str) -> None` increments `api_calls` for the current UTC hour (`YYYY-MM-DDTHH`). Rows older than 90 days are deleted once per hour.
  - `async def snapshot(db) -> dict[str, Limit]`, where `Limit = msgspec.Struct(limit:int, remaining:int, reset_at:int, updated:str)`. Bucket names are `core`, `graphql` and `search`, from the `X-RateLimit-Resource` header.
  - `def run_budget(limit: Limit, now: float, period_s: float = 900, reserve_share: float = 0.1) -> int` returns the calls this run may spend: `max(0, remaining - reserve) * period_s / max(period_s, reset_at - now)`, rounded down, where `reserve = ceil(limit * reserve_share)`. When the reset is in the past it returns `limit - reserve`.
  - `def below_reserve(limit: Limit, reserve_share: float = 0.1) -> bool`
- Consumes: `database` connection as used in `http.py` (`self.db`).

- [ ] **Step 1:** Implement the module.
- [ ] **Step 2:** In `HTTPClient`, call `count_call` for every response that reached GitHub (not cache hits served without a request; a 304 counts). Call `record` whenever the limit headers are present, and from `prime_limits()` for every resource it returns.
- [ ] **Step 3:** Dev run against the DB copy with a real token: `uv run python -c "import asyncio; from discord_libraries.catalog import ...; ..."` priming limits. Expected: `rate_limits` has `core`, `graphql` and `search` rows, and `api_calls` has a row for caller `manual`.
- [ ] **Step 4:** Show the diff, then commit: `Track GitHub rate limits and calls per caller`

### Task 3: Slim refreshes

**Files:**
- Modify: `discord_libraries/catalog.py:1530-1900` (`GitHub.inspect`), `:1924-1987` (`GitHub.refresh`)

**Interfaces:**
- Produces: `async def refresh(self, library: Library, *, slim: bool = False) -> Library | None` and the matching `inspect(..., slim: bool = False)`.
- With `slim=True`, skip `recent_commits`, `recent_activity` (issues and pulls), `repository_forks`, `people_commit_history` and `star_weeks`, and call `graphql_repository(..., details=False)`. Set `recent_commits`, `recent_pulls`, `recent_issues`, `recent_forks` and `top_forks` to `None`, and keep `pulse` from the GraphQL response or the previous value. `pulse` is the small summary health reads (`maintenance_commits`, release dates, committers), so health keeps working.
- The carry-over block in `refresh` (`if refreshed.x is None: refreshed.x = library.x`) must not run for the five dropped fields when `slim=True`. That's how slimming frees the space.

- [ ] **Step 1:** Implement the flag.
- [ ] **Step 2:** Against the DB copy, refresh one addon slim and one top library full, then print each repo's metadata size. Expected: the addon is under 3 KB with `pulse` present, and the library has its full fields.
- [ ] **Step 3:** Show the diff, then commit: `Let refreshes skip heavy activity data for slim repos`

### Task 4: Priority score (`priority.py`)

**Files:**
- Create: `discord_libraries/priority.py`

**Interfaces:**
- Produces:
  - `KIND_LIBRARY, KIND_ADDON, KIND_FORK = "library", "addon", "fork"`
  - `def kind_of(library: Library) -> str`: `fork` if `library.fork`, else `addon` if `library.parents`, else `library`.
  - `class Signals(msgspec.Struct)`: `views: int, position: int, total: int, stars: int, health: float | None, reviews: int, pushed_days: float | None, released_days: float | None, changes: int, open_items: int`.
  - `def contributions(s: Signals, weights: dict[str, float]) -> dict[str, float]` returns points per signal, summing to the score (0 to 100). Each signal is normalised to 0..1 first:
    - views: `log1p(views) / log1p(2000)`, capped at 1
    - position: `1 - position / max(1, total - 1)`
    - stars: `log1p(stars) / log1p(50000)`, capped
    - health: `health / 100`, or 0 when None
    - reviews: `min(reviews / 10, 1)`
    - push: ramp over days `(0→1, 30→0.5, 365→0)`, 0 when None
    - release: ramp `(0→1, 90→0.5, 730→0)`, 0 when None
    - changes: `min(changes / 5, 1)`
    - open_items: `1 if open_items else 0`

    Points = `100 * weight * normalised / sum(weights)`. Reuse `health.ramp`.
  - `def interval_hours(score: float, kind: str, mode: str, intervals: dict[str, list[float]], *, archived: bool, archived_hours: float, pinned_hours: float | None) -> float | None`. Pinned wins (`-1` gives None). Archived gives `None` when `archived_hours < 0`, else `archived_hours`. In `score` mode, `hi - (hi - lo) * score / 100`. In `groups` mode, `lo` if score ≥ 60, the midpoint if ≥ 25, else `hi`. In `on_demand` mode, `hi`. None means manual only.
  - `def is_slim(kind: str, score: float, slim_below: float) -> bool`
  - `async def gather_signals(catalog: Catalog) -> dict[int, Signals]`. Views and reviews come from `feedback.health_inputs(True, True)`. Position is the rank by stars, the overview's default order. Health comes from `health.assess` on the `display()` rows, the same way the catalog page computes it. `changes` comes from the last `compare()` count, and `open_items` from open suggestions and edits.
- Consumes: `health.ramp`, `health.assess`, `feedback.health_inputs`, `suggestions` (open items per repo).

- [ ] **Step 1:** Implement the module.
- [ ] **Step 2:** Against the DB copy, print the top 10 and bottom 10 scores. Expected: discord.js and discord.py near the top, archived repos at the bottom, and every score between 0 and 100.
- [ ] **Step 3:** Show the diff, then commit: `Add priority score for refresh timing`

### Task 5: Refresh state and due selection (`refresher.py`, part 1)

**Files:**
- Create: `discord_libraries/refresher.py`

**Interfaces:**
- Produces:
  - `class RefreshState(msgspec.Struct)` mirrors the `refresh_state` columns (`signals: dict[str, float]`).
  - `async def rescore(catalog: Catalog, now: datetime) -> dict[int, RefreshState]` recomputes kind, score, signals, interval and slim for every repo and upserts. A new row (no `last_refreshed`) gets `next_due = now + interval * fraction`, where fraction is `(repository_id % 97) / 97`, so the first run doesn't make everything due at once. An existing row keeps `last_refreshed`, and `next_due = last_refreshed + interval`. Rows for repos no longer in the catalog are deleted.
  - `async def due(kind: str, now: datetime, limit: int) -> list[RefreshState]`: rows of that kind with `next_due <= now` and a non-null interval. Overdue rows come first (`now - last_refreshed > hi`), then score descending.
  - `async def mark_refreshed(repository_id: int, now: datetime, calls: int) -> None` sets `last_refreshed` and `last_calls`, and `next_due = now + interval`.
  - `async def postpone(repository_id: int, hours: float) -> None`
  - `async def queue_now(repository_id: int) -> None` sets `next_due` to now. Used by on-demand views now, and by requests in part 2.
- Consumes: Task 4 (all of it), Task 1 tables.

- [ ] **Step 1:** Implement it. Rescoring runs at the start of every runner pass if the last rescore is more than 1 hour old, and after each repo refresh for that repo alone.
- [ ] **Step 2:** Against the DB copy, run `rescore` and then `due("library", now, 50)`. Expected: 821 rows, fewer than 20 due, and no addon or fork in the library list.
- [ ] **Step 3:** Show the diff, then commit: `Store refresh state per repo and pick what's due`

### Task 6: Runners and scheduler (`refresher.py`, part 2)

**Files:**
- Modify: `discord_libraries/refresher.py`
- Modify: `discord_libraries/catalog.py:2149-2320` (`run_scan` gains actions `refresh-due:library`, `refresh-due:addon` and `refresh-due:fork`), `:2341-2400` (`next_runs`, `scheduler`)
- Modify: `discord_libraries/feedback.py:164-178` (`record_view`)

**Interfaces:**
- Produces:
  - `async def run_due(github: GitHub, catalog: Catalog, kind: str, budget: int, runlog: RunLog, run: ScanRun) -> None`. It refreshes due repos one at a time in `due()` order with `slim=state.slim`, measuring calls as the client's call counter before and after. It stops when the spent calls reach `budget`, or on `RateLimitBudgetExceeded`, in which case unrefreshed repos stay due. On success it updates `catalog.libraries`, `compare()`, `mark_refreshed` and rescores that repo. When the result is `None` (gone), it postpones by the kind's `hi` and logs a warning, the same way the current `gone` handling does. Other errors count as failed, and the repo is postponed by 1 hour.
  - Scheduler loop: every 60 s as now. The library runner fires when 15 minutes have passed since its last run. The addon and fork runners fire when 6 hours have passed. The stars pass fires once a day after 04:00 UTC. Discovery and feature refresh keep their current timing. Before each runner it reads `snapshot()`. If the bucket is `below_reserve`, it skips and writes the scan message "Paused until GitHub's limit resets at HH:MM UTC.". Otherwise `budget = run_budget(...)` for `graphql` (refreshes use GraphQL first), capped at 400 per run.
  - `next_runs` returns keys `refresh-due:library`, `refresh-due:addon`, `refresh-due:fork`, `stars`, `discover` and `refresh-features`. The current updates page template is changed to list those instead of `refresh-all`.
  - Pull forward: when the due list is empty, the reset is under 60 minutes away and more than half the budget is left, take repos due within the next 12 hours, highest score first.
  - "Refresh all" stays as a manual owner action, unchanged.
  - `record_view`: when `catalog.refresh_mode == "on_demand"` and the repo's `last_refreshed` is older than its kind's `lo`, call `queue_now`.
- Consumes: Tasks 2, 3 and 5.

- [ ] **Step 1:** Implement it.
- [ ] **Step 2:** Run the scheduler against the DB copy with a real token for 20 minutes (`CATALOG_DEV_MODE` off, `CATALOG_DATABASE` set to the copy). Expected: one library run with at most 400 calls, `api_calls` rows under caller `libraries`, the refreshed repos' `next_due` moved forward, and no addon or fork refreshed.
- [ ] **Step 3:** Show the diff, then commit: `Refresh repos when they're due instead of all every 12 hours`

### Task 7: Daily stars pass

**Files:**
- Modify: `discord_libraries/refresher.py`
- Modify: `discord_libraries/catalog.py` (`run_scan` action `stars`)

**Interfaces:**
- Produces: `async def stars_pass(github: GitHub, catalog: Catalog, runlog: RunLog) -> int` returns the number of repos updated. One GraphQL query per 100 repos, with aliases `r{i}: repository(owner:..., name:...) { databaseId stargazerCount pushedAt isArchived }`. It updates `stars`, `pushed` and `archived` on each `Library`, then `save()`, which writes today's `star_counts` rows. Null aliases (repo gone or private) are logged and skipped. A changed `archived` triggers `rescore`. Caller: `stars`.
- Consumes: `GitHub` HTTP client, `save`, Task 5 `rescore`.

- [ ] **Step 1:** Implement it.
- [ ] **Step 2:** Run the `stars` action once against the DB copy. Expected: 9 GraphQL calls in `api_calls`, today's `star_counts` has 821 rows (fewer only for gone repos), and the log line "Updated stars for N repos".
- [ ] **Step 3:** Show the diff, then commit: `Update stars and last push for every repo once a day`

### Task 8: Tests, then slim the live data

**Files:**
- Modify: `pyproject.toml` (`[dependency-groups] dev = ["pytest>=8", "pytest-asyncio>=0.24"]`)
- Create: `tests/conftest.py` (a temporary catalog DB per test via `CATALOG_DATABASE`, plus a fake `HTTPClient` that returns canned responses and headers)
- Create: `tests/test_priority.py`, `tests/test_ratelimits.py`, `tests/test_refresher.py`

**Tests (names and assertions):**

```python
# test_priority.py
def test_contributions_sum_to_score_and_stay_in_range():  # all-max Signals -> sum == 100; all-zero -> 0
def test_interval_score_mode():  # score 100 lib -> 6; score 0 lib -> 72; score 50 addon -> 336
def test_interval_groups_mode():  # 60 -> lo, 25 -> midpoint, 24 -> hi
def test_interval_archived_manual_and_pinned():  # archived, archived_hours=-1 -> None; pinned 12 beats score; pinned -1 -> None
def test_kind_change_moves_intervals():  # Review Focus 4: library gains parents -> kind_of == "addon", is_slim True
# test_ratelimits.py
def test_run_budget_spreads_until_reset():  # limit 5000, remaining 3500, reset in 3600 s -> (3500-500)*900/3600 == 750
def test_run_budget_reset_passed():  # reset_at < now -> 4500
def test_below_reserve():  # remaining 499 of 5000 -> True; 500 -> False
async def test_client_records_calls_and_limits():  # fake response with headers -> api_calls +1 for caller, rate_limits row updated
# test_refresher.py
async def test_first_rescore_spreads_due_times():  # Review Focus 3: 821 fake repos -> < 5% due at now
async def test_due_puts_overdue_first():  # overdue low score before fresh high score
async def test_run_stops_at_budget_and_keeps_rest_due():  # budget 10, 4 calls each -> 2 refreshed, rest still due
async def test_rate_limit_mid_run_marks_nothing_extra():  # Review Focus 1: RateLimitBudgetExceeded on 3rd -> exactly 2 marked
async def test_gone_repo_postponed_by_max_interval():  # Review Focus 2: refresh returns None -> next_due == now + hi
async def test_stars_pass_skips_missing_repos():  # Review Focus 5: one alias null -> others updated, warning logged
async def test_slim_refresh_drops_heavy_fields():  # slim=True -> recent_commits is None, pulse kept
```

- [ ] **Step 1:** Write the tests.
- [ ] **Step 2:** Run `uv run pytest -q`. Expected: all pass.
- [ ] **Step 3:** Back up the live DB (`sqlite3 ~/.local/share/discord-libraries/catalog.sqlite3 ".backup /tmp/catalog-before-slim.sqlite3"`), deploy, and let the slim repos slim over their next refreshes. Record the file size on day 0 and day 7 for the stats baseline.
- [ ] **Step 4:** Show the diff, then commit: `Add tests for refresh scheduling and rate limits`

---

## Part 1b: Shrinking the database

Added 2026-12-10 at the owner's request, after the scheduler went live. Measured on a copy of the live catalog database (68.8 MB, 988 repos):

| What | Size | After |
|---|---|---|
| `github_http_cache` bodies (4,723 rows, raw JSON) | 45.5 MB | about 5.5 MB compressed |
| `repositories` metadata | 13.6 MB | about 7 MB once the slim repos have slimmed |
| `library_feature_tracking` | 3.6 MB | compressed |
| Everything else (scan logs, discovery, stars, ...) | under 2 MB | trimmed by age |

The reviews and suggestions databases are under 75 KB each, so this is only about the catalog. Target: under 15 MB.

### Task 9: Compress the HTTP cache

**Files:**
- Modify: `discord_libraries/database.py` (the `github_http_cache` read and write helpers, `prune_http_cache`)

**Interfaces:**
- Bodies are stored as `b"z1" + zlib.compress(body, 6)`. Reads decompress anything starting with `b"z1"` and return other bodies as they are, so old rows keep working until rewritten.
- `prune_http_cache` also deletes rows not accessed for 30 days.

- [ ] **Step 1:** Implement it.
- [ ] **Step 2:** Against a copy, run a library refresh twice. Expected: the second run is answered from the cache (`cached` count in the run log), and new rows start with `z1`.
- [ ] **Step 3:** Show the diff, then commit: `Compress cached GitHub responses`

### Task 10: Compress feature tracking

**Files:**
- Modify: `discord_libraries/lala_library_tracking.py` (where `features` is written and read)

**Interfaces:**
- Same `z1` prefix scheme as Task 9, with a shared `compress(data: bytes) -> bytes` and `decompress(data: bytes) -> bytes` in a new `discord_libraries/packing.py`. Task 9 uses them too.

- [ ] **Step 1:** Implement it.
- [ ] **Step 2:** Run `refresh-features` on a copy. Expected: same entry count as before and smaller rows.
- [ ] **Step 3:** Show the diff, then commit: `Compress stored Discord feature data`

### Task 11: One-off shrink command

**Files:**
- Create: `discord_libraries/shrink.py` (`uv run python -m discord_libraries.shrink [--dry-run]`)

**Interfaces:**
- `async def shrink(dry_run: bool) -> dict[str, tuple[int, int]]` returns before and after bytes per table. It:
  1. Drops the heavy fields (`recent_commits`, `recent_pulls`, `recent_issues`, `recent_forks`, `top_forks`) from every repo whose `refresh_state.slim` is set, without calling GitHub.
  2. Rewrites every cache and feature row compressed.
  3. Trims `discovery_seen` and `scan_logs` to what the code still reads: logs for the 30 kept runs, and discovery rows from the last 90 days.
  4. Runs `VACUUM` and `PRAGMA wal_checkpoint(TRUNCATE)`.
- Must hold `acquire()` for the whole run and refuse to start if a scan is running.
- Part 3's Stats tab button ("Slim now and compact") calls this same function.

- [ ] **Step 1:** Implement it.
- [ ] **Step 2:** Run it on a copy, then open the site on the copy: catalog, a slim addon page, a full library page and the admin updates page all load. Expected: the file is under 15 MB and the printed table shows each saving.
- [ ] **Step 3:** Tests: `test_shrink_keeps_full_repos_full`, `test_shrink_slims_only_slim_repos`, `test_compressed_and_plain_cache_rows_both_read`, `test_dry_run_changes_nothing`. Run `uv run pytest -q`.
- [ ] **Step 4:** Show the diff, then commit: `Add a command that shrinks the catalog database`
- [ ] **Step 5:** Back up the live database, stop the service, run the shrink on the live database, start the service again. Record the before and after sizes.
