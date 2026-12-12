# Shelf performance, independence and rename plan

Owner of integration: this session. Working copy: `~/.cache/shelf-perf/src` (private clone).
Benchmarks run against copies of the live databases in `~/.cache/shelf-perf/data` with
`bench/serve.sh` (no scheduler, outbound network blocked by `bench/netguard`).

## Requirements (from the owner, 2026-12-12)

1. Faster and smoother everywhere, especially phones, old CPUs, little memory, slow networks.
2. Static wherever possible.
3. Independent from the soheab.com app (no gateway hop).
4. Block AI crawlers, autonomous agents, scrapers, spam and floods. Keep link-preview bots
   (Discord, Slack, WhatsApp/Meta, X) and verified search engines.
5. Less logging where it costs network calls.
6. msgspec for all JSON; latest Python (3.15) and the libraries' own features.
7. Clean, conventional structure; finish the rename to Shelf (`shelf` package, units, env vars, repo).
8. Reproducible before/after report.

## Architecture target

```
Cloudflare ─► Caddy (shelf.soheab.com)
               ├─ static: pre-rendered, precompressed HTML + hashed assets (no Python)
               │   when: GET/HEAD, no query (or only ?p=N), no Save-Data,
               │         no session/opt-out/owner cookies
               ├─ /admin*, /manage*: forward_auth (soheab.com private access) ─► Shelf
               └─ everything else ─► Shelf (127.0.0.1:8096), uvloop + httptools
Shelf writes the static tree after each catalog change (end of refresh batch, edits, settings).
```

## Work order

1. Baseline (HTTP local origin, gateway, public; browser lab metrics). ← in progress
2. Runtime: Python 3.15, uvicorn[standard] (uvloop, httptools), msgspec everywhere.
3. Rename + restructure into `shelf/` with `web/`, `db/`, `catalog/`, `refresh/`, `site/` (static builder).
4. Move gateway duties into Shelf/Caddy; direct Caddy route; drop per-view Discord logging.
5. Static site builder + Caddy static serving; dynamic HTML cache per catalog revision.
6. SQLite: pool sizing, per-connection PRAGMAs, upserts instead of full rewrites, feedback DB on
   asqlite, indexes from EXPLAIN QUERY PLAN, migrations table, optimize.
7. Bot and flood protection: Cloudflare clause (Shelf host only), Caddy UA block, robots.txt,
   app rate limits on dynamic endpoints.
8. Frontend: static autocomplete index, payload trimming, main-thread work.
9. Deploy with backups and rollback, monitor a scheduled refresh, report.
