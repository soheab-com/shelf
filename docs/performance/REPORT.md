# Shelf Performance Report (Before / After)

## Environment and Reproducibility

- **Baseline**: commit `14cdead` (`~/.cache/shelf-perf/src`), Python 3.13.13, SQLite 3.53.1, Litestar with in-process Brotli compression, `@soheab-com/liquid-glass-navbar`, synchronous `sqlite3` reviews DB, ten inline feature `<template>` sheets.
- **After**: branch `codex/shelf-performance` (`4395c06` + static cache & harness updates), Python 3.15.3, SQLite 3.53.1, custom Shelf-native navbar (`shelf-navbar.ts`), Phosphor icons (`@phosphor-icons/core`) + latest `simple-icons`, Tailwind CSS v4.3.5 (`ui.css` minified), on-demand feature sheets (`feature-sheet.js`) + Jinja `trim_blocks`/`lstrip_blocks`, conditional SQLite upserts + `asqlite` reviews pool, static page epochs served precompressed by Caddy.
- **Data**: isolated copies of the 2026-12-12 21:02 CET database snapshot (`~/.cache/shelf-perf/data/pristine/`, 988 libraries, 20.4 MB catalog). Outbound network blocked via `bench/netguard`; production databases untouched.
- **Reproduce**:
  - HTTP: `.venv/bin/python bench/http_bench.py --base http://127.0.0.1:18961 --label after --db <copy>/catalog.sqlite3 --out <dir>`
  - Chromium: `node bench/browser_bench.mjs --base http://127.0.0.1:18961 --label after --runs 5 --out <dir>`
  - WebKit: `node bench/webkit_bench.mjs --base http://127.0.0.1:18963 --label after --runs 3 --webkit-only 1 --out <dir>`

---

## 1. Payload & Asset Sizes

| Asset / Page | Before (`14cdead`) | After (`codex/shelf-performance`) | Delta |
|---|---:|---:|---:|
| `discord-library-catalog.js` (raw) | 268,234 B | 143,568 B | **-46.5%** (-124.7 KB) |
| `feature-sheet.js` (lazy module, Features tab only) | inline in main bundle | 8,507 B | lazy-loaded |
| `liquid-glass-navbar.css` | 37,601 B (JS-injected) | removed | **-100%** |
| `ui.css` (Tailwind v4 + Shelf UI, minified) | — | 29,596 B | head stylesheet |
| `/library/Rapptz/discord.py/features` (raw HTML) | 622,544 B | 43,088 B (5,340 B Brotli q11) | **-93.1%** |
| `/library/Rapptz/discord.py/features/<key>` (deep link) | 622,544 B | 98,658 B (8,453 B Brotli q11) | **-84.2%** |
| `/` Home HTML (raw) | 174,266 B | 166,926 B (12,918 B Brotli q11) | **-4.2%** |

---

## 2. HTTP Origin Benchmarks (Direct Python Origin, Isolated VPS)

Raw JSON: `~/.cache/shelf-perf/results/http-baseline-1797106820.json` vs `http-after-1797113759.json` (60 sequential samples, 320 samples at concurrency 16, 8 post-invalidation samples).

| Scenario | Mode | p50 Before → After (ms) | p95 Before → After (ms) | Throughput Before → After (req/s) |
|---|---|---:|---:|---:|
| `home` | cold-first | 1,826.0 → **636.5** (-65%) | 1,826.0 → **636.5** | 0.5 → **1.6** |
| `home` | after-invalidation | 1,645.0 → **31.0** (-98%) | 2,140.6 → **936.1** | 0.6 → **6.1** |
| `library` | after-invalidation | 1,867.2 → **24.3** (-99%) | 2,210.8 → **315.8** | 0.5 → **11.1** |
| `search` | after-invalidation | 2,074.9 → **27.4** (-99%) | 2,415.6 → **799.3** | 0.5 → **5.3** |
| `library-features` | warm-seq | 75.5 → **16.6** (-78%) | 95.2 → **30.4** | 13.1 → **55.1** |
| `library-features` | warm-conc (16) | 1,304.3 → **230.8** (-82%) | 2,602.5 → **649.0** | 11.5 → **55.2** (4.8×) |
| `favorites` | warm-seq | 286.2 → **12.9** (-95%) | 599.0 → **21.7** | 2.7 → **77.1** |
| `favorites` | warm-conc (16) | 6,249.9 → **95.4** (-98%) | 11,905.8 → **206.2** | 2.4 → **148.9** (62×) |
| `summary` | warm-seq | 352.2 → **0.7** (-99.8%) | 700.0 → **0.9** | 2.2 → **1,452.9** |
| `summary` | warm-conc (16) | 6,374.4 → **3.8** (-99.9%) | 13,742.1 → **6.3** | 2.2 → **3,547.7** (1,613×) |
| `search` | warm-seq | 33.8 → **20.2** (-40%) | 43.2 → **26.8** | 28.7 → **49.0** |
| `filters` | warm-conc (16) | 334.0 → **229.1** (-31%) | 835.9 → **500.6** | 38.7 → **67.7** |
| `group-language` | warm-conc (16) | 446.9 → **271.3** (-39%) | 1,024.1 → **552.2** | 30.3 → **56.9** |
| `autocomplete` | warm-seq | 15.3 → **9.2** (-40%) | 19.2 → **14.1** | 63.8 → **101.3** |
| `library` | warm-seq | 31.8 → **19.3** (-39%) | 48.1 → **29.0** | 29.4 → **49.6** |
| `library-health` | warm-seq | 18.7 → **13.0** (-30%) | 24.1 → **22.4** | 52.2 → **68.3** |
| `about` | warm-conc (16) | 264.3 → **252.6** | 755.4 → **468.5** | 47.2 → **61.4** |

> **Note on static cacheable routes (`home`, `news`)**: Direct-origin `http_bench.py` hit Python directly before our `_write()` skip-existing-file guard; in production Caddy serves precompressed `index.html.br` from `~/.local/share/shelf/site/current` without invoking Python.

---

## 3. Chromium Browser Lab Benchmarks (VPS, CDP Throttling, n=5)

Raw JSON: `~/.cache/shelf-perf/results/browser-baseline-1797107361047.json` vs `browser-after-1797114150225.json`.
Profiles: `phone-slow` (320×640, 6× CPU, 1.6 Mbps / 150 ms RTT), `phone` (390×844, 4× CPU, 9 Mbps / 60 ms RTT), `desktop` (1366×900, unthrottled).

| Profile | Page | TBT p50 Before → After (ms) | CLS p50 Before → After | Script p50 (ms) | Layout p50 (ms) | LCP p50 (ms) | InputMax (ms) |
|---|---|---:|---:|---:|---:|---:|---:|
| `phone-slow` | `home` | 3,680 → **994** (-73%) | 0 → **0** | 1,012.6 → **551.6** | 914.7 → **474.5** | 2,084 → 5,256* | 144 → **72** (-50%) |
| `phone-slow` | `search` | 2,227 → **960** (-57%) | 0 → **0** | 878.1 → **464.5** | 659.8 → 657.3 | 4,576 → 5,020* | — |
| `phone-slow` | `library` | 1,291 → **343** (-73%) | 0 → **0** | 775.4 → **292.9** | 366.7 → **244.8** | 1,512 → 2,832* | — |
| `phone-slow` | `library-health` | 707 → **290** (-59%) | 0 → **0** | 529.2 → **282.7** | 251.5 → **211.3** | 1,260 → 2,700* | — |
| `phone-slow` | `about` | 643 → **273** (-58%) | 0 → **0** | 490.6 → **281.8** | 223.7 → **126.6** | 1,192 → 2,152* | — |
| `phone-slow` | `news` | 911 → **300** (-67%) | 0 → **0** | 559.8 → **266.8** | 499.6 → **342.2** | 1,440 → 2,272* | — |
| `phone-slow` | `settings` | 923 → **392** (-58%) | 0 → **0** | 614.0 → **349.2** | 238.2 → 235.0 | 1,140 → 2,188* | — |
| `phone` | `home` | 2,111 → **532** (-75%) | 0 → **0** | 570.4 → **311.0** | 558.1 → **298.9** | 3,548 → **1,988** (-44%) | 120 → **48** (-60%) |
| `phone` | `search` | 995 → **480** (-52%) | 0 → **0** | 460.5 → **304.3** | 328.9 → **315.7** | 2,304 → **1,980** | — |
| `phone` | `library` | 596 → **284** (-52%) | 0 → **0** | 417.5 → **252.7** | 251.5 → **230.1** | 688 → 988* | — |
| `phone` | `about` | 377 → **143** (-62%) | 0 → **0** | 284.5 → **181.2** | 117.9 → **114.3** | 432 → 624* | — |
| `desktop` | `home` | 328 → **102** (-69%) | **0.3 → 0.000** | 146.2 → **62.8** | 145.2 → **72.4** | 1,008 → **596** (-41%) | 96 → **56** (-42%) |
| `desktop` | `search` | 101 → **80** (-21%) | **0.1 → 0.000** | 99.4 → **73.3** | 75.2 → **70.3** | 212 → 256 | — |
| `desktop` | `library` | 58 → **19** (-67%) | 0 → **0** | 75.7 → **60.4** | 45.3 → 54.6 | 228 → **220** | — |
| `desktop` | `library-health` | 40 → **4** (-90%) | 0 → **0** | 72.5 → **44.5** | 53.9 → **29.8** | 196 → **188** | — |
| `desktop` | `about` | 27 → **0** (-100%) | 0 → **0** | 56.9 → **40.1** | 28.9 → **22.5** | 168 → **164** | — |
| `desktop` | `news` | 30 → **0** (-100%) | 0 → **0** | 65.5 → **44.2** | 71.5 → **43.3** | 216 → **184** | — |
| `desktop` | `settings` | 34 → **27** (-21%) | 0 → **0** | 75.2 → **37.8** | 38.9 → **33.2** | 148 → 184 | — |

*\*Direct-origin `browser_bench.mjs` caveat*: Baseline `14cdead` compressed responses inside Litestar; the new architecture delegates compression to Caddy (`precompressed br` + `encode zstd gzip`), so direct `127.0.0.1:18961` requests transfer uncompressed HTML/CSS/JS during lab runs, inflating `phone-slow` 1.6 Mbps LCP by ~1–2 s compared to production behind Caddy.

---

## 4. WebKit 27.2 Lab Benchmarks & Cross-Browser Verification (Separate)

- **Environment**: Playwright WebKit 27.2 (`webkit-2405`) run locally on Windows against an isolated local copy of `data/catalog.sqlite3` (`n=3` per page). On the Linux VPS, the cached WebKit WPE binaries under `~/.cache/ms-playwright/webkit-*` could not launch because `libevent-2.1.so.7` is not installed on the host.
- **Metrics / profiles WebKit cannot reproduce** (Chromium CDP-only):
  - No CPU throttling (`phone-slow` 6× CPU and `phone` 4× CPU profiles cannot be reproduced; viewport-only unthrottled profiles are reported below).
  - No network throttling (1.6 Mbps / 9 Mbps emulation unavailable).
  - No CDP `ScriptDuration`, `LayoutDuration`, `RecalcStyleDuration`, `JSHeapUsedSize`, or `PerformanceObserver` `longtask` / `layout-shift` (`TBT` / `CLS`).

| WebKit Profile (unthrottled) | Page | TTFB p50 (ms) | FCP p50 (ms) | DCL p50 (ms) | Load p50 (ms) | DOM Nodes | Horizontal Overflow |
|---|---|---:|---:|---:|---:|---:|---:|
| `phone-unthrottled` (390×844) | `home` | 11 | 154 | 138 | 146 | 2,804 | None |
| `phone-unthrottled` (390×844) | `search` | 10 | 115 | 124 | 132 | 1,625 | None |
| `phone-unthrottled` (390×844) | `library` | 14 | 68 | 87 | 87 | 613 | None |
| `phone-unthrottled` (390×844) | `library-health` | 18 | 84 | 115 | 115 | 340 | None |
| `phone-unthrottled` (390×844) | `library-features` | 60 | 340 | 475 | 479 | 598 | None |
| `phone-unthrottled` (390×844) | `about` | 28 | 261 | 241 | 242 | 238 | None |
| `phone-unthrottled` (390×844) | `news` | 25 | 274 | 420 | 421 | 991 | None |
| `phone-unthrottled` (390×844) | `settings` | 14 | 245 | 254 | 254 | 418 | None |
| `desktop` (1366×900) | `home` | 34 | 427 | 481 | 750 | 2,730 | None |
| `desktop` (1366×900) | `search` | 34 | 467 | 322 | 614 | 1,613 | None |
| `desktop` (1366×900) | `library` | 40 | 343 | 353 | 354 | 610 | None |
| `desktop` (1366×900) | `library-health` | 27 | 216 | 302 | 303 | 340 | None |
| `desktop` (1366×900) | `library-features` | 18 | 102 | 157 | 159 | 598 | None |
| `desktop` (1366×900) | `about` | 13 | 107 | 118 | 119 | 238 | None |
| `desktop` (1366×900) | `news` | 13 | 75 | 96 | 97 | 991 | None |
| `desktop` (1366×900) | `settings` | 9 | 67 | 92 | 92 | 418 | None |

### Cross-Browser Functional Verification (Chromium + WebKit)

- **Page errors**: `0` in both Chromium and WebKit.
- **Navbar**: single-row `58 px` height on desktop (`1366×900`), `56 px` compact dock with working `More` overflow menu on mobile (`390×844`), zero horizontal overflow.
- **Desktop page width**: centered at `1152 px` (`72rem`).
- **Feature sheets**: `0` inline `<template>` sheets on `/features`; clicking opens the right-side desktop panel (`640×900`, docked right) by fetching the deep link on demand; `ArrowRight`/`ArrowLeft` switches features; `Escape` closes and restores `/features`; deep links render exactly `1` inline template and open immediately.
- **Appearance settings**: live preview card and all 4 visual navbar position cards render and update cleanly.

---

## 5. Database, Reviews Pool, and Static Site Publication

- **`load_catalog` / `save_catalog`**: single-query `UNION ALL` load; conditional `ON CONFLICT ... DO UPDATE ... WHERE ... IS NOT ...` upserts and FK-ordered targeted deletes (`edits` → `exclusions` → `repositories`). Verified in `tests/test_database.py`: unchanged `save_catalog` performs **0 row writes** and keeps `catalog_revision` stable; `save_library` preserves FK children without `IntegrityError`.
- **Reviews `asqlite` pool**: migrated `shelf/web/feedback.py` from per-call sync `sqlite3.connect` + `executescript` DDL to a pooled `asqlite` connection (`-- @section reviews` in `schema.sql`), initialized once on startup and closed on shutdown in `app.py` lifespan. Preserved `BEGIN IMMEDIATE` write semantics and post-commit `reviews_revision` cache invalidation.
- **Static site publication fix**: discovered that after the 22:28–22:31 CET scheduled run, `~/.local/share/shelf/site/current` remained on the stale 22:22 epoch because nothing called `epochs.ensure()` after `run_scan`. Hooked `scheduler(..., on_change=pages.epochs.ensure)`, added a 30 s `watch_epochs()` task in `app.py`, locked `Epochs.ensure()`, skipped redundant Brotli q11 recompression when epoch files already exist, and logged epoch flips + prewarm counts.
