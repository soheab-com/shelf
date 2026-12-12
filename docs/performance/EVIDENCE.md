# Evidence log

All local numbers: isolated server (`bench/serve.sh`), copies of the live databases taken
2026-12-12 21:02 CET (988 libraries, catalog 20.4 MB), commit 14cdead, Python 3.13.13,
SQLite 3.53.1, 6 vCPU VPS shared with other services (load average ~1). Raw JSON in
`~/.cache/shelf-perf/results` (private, not committed).

## Environment facts

- Request path today: Cloudflare → Caddy → soheab.com app (:8000/:8002, new aiohttp session per
  request, share-metadata SQLite reads, Discord webhook event per home/library view, UA parsing)
  → Shelf (:8096, uvicorn without uvloop/httptools).
- asqlite 2.0.0: one worker thread per pooled connection, `journal_mode=wal`, `foreign_keys=ON`,
  autocommit, `sqlite3.Row`; LIFO pool; every awaited call is a loop↔thread hop.
- SQLite compile options: FTS5, DBSTAT, math, percentile; `DEFAULT_WAL_SYNCHRONOUS=2` (FULL).
- Python 3.15.3 is released; every runtime dependency has cp315 wheels (checked with
  `--only-binary :all:`): aiohttp 3.14.5, msgspec 0.23.0, litestar 2.25.0, uvloop 0.24.0,
  httptools 0.9.0, brotli 1.2.1, pillow 13.0.0, asqlite 2.0.0.
- Cloudflare zone is on the Free plan; all 5 custom rules and the 1 rate-limit rule are in use;
  bot-management toggles are zone-wide and other sites rely on exceptions.
- Traffic (Caddy log, 2026-12-10 16:32 → 12-12 21:00): 5,370 Shelf requests from 1,350 IPs;
  self-identified bots are rare (HeadlessChrome 17, curl 15, facebookexternalhit 14, Discordbot 5).

## Baseline (local origin, warm unless noted)

Cold: process start → first 200: 2,672 ms; first home after that: 1,181 ms; RSS 165 MB.
See `results/http-baseline-*.json` for the full table (60 sequential + 320 at concurrency 16).

## Bottlenecks (ranked by expected impact)

1. Every HTML route saturates at 11–60 req/s; p95 0.5–2.6 s at concurrency 16. Rendering is
   synchronous on the event loop. → static page cache served by Caddy; dynamic cache per revision.
2. `/favorites` loads and decodes the full catalog (`load()`) for every visitor, even anonymous.
3. Features tab: 622 KB HTML (ten inline `<template>` sheets of ~55 KB, 306 KB whitespace).
4. `/features`: 65 ms per request (Markdown rendering + tracking load per request).
5. Gateway hop through soheab.com on every request; webhook event per page view.
6. Signed-in checks: new aiohttp session to soheab.com per request, no caching.
7. `save_catalog` rewrites all 988 repository rows (~9.6 MB) per save → WAL growth (12.9 MB seen).
8. Reviews/feedback DB: new sqlite3 connection + `executescript` DDL per call, partly on the loop.
9. HTML whitespace 16–50 % of bytes; Brotli q5 used where q11 is 12 % smaller for static files.
