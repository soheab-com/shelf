# Handoff: dynamic refresh, admin panel, stats, visitors

Read this first if you are picking up this work (Claude or Codex). Keep it updated after every task.

## Where things are

- Work happens in the worktree `~/projects/discord-libraries-refresh` on branch `feat/dynamic-refresh` (pushed to origin).
- The live site runs from `~/projects/discord-libraries-production` (branch `review/discord-libraries-production`), served by the user service `discord-libraries.service` on port 8096 behind soheab.com.
- The live database is `~/.local/share/discord-libraries/catalog.sqlite3`. Never point tests at it.
- Spec: `~/projects/discord-libraries-production/docs/superpowers/specs/2026-12-10-dynamic-refresh-design.md`
- Plans: `docs/superpowers/plans/2026-12-10-dynamic-refresh-scheduler.md` (parts 1 and 1b, done) and `docs/superpowers/plans/2026-12-10-admin-panel-stats-visitors.md` (parts 2 and 3, in progress).
- Mockups: `~/.local/share/dl-refresh-spec/mockups/` (served on the tailnet at :8481/mockups/).

## Rules from the owner

- Go ahead without asking: build, commit, push the feature branch and deploy.
- Commits: one line, no body, no co-author line, authored as the owner (git is already configured).
- Build first, then write and run tests (no test-first).
- Use Litestar and msgspec as intended: Structs, typed params (Annotated, Parameter, Literal), URL-encoded Struct forms via `Body(media_type=RequestEncodingType.URL_ENCODED)`, ASGIMiddleware, lifespan, File responses, BackgroundTask. Use `msgspec.json`, not `json`.
- Site copy must read as written by a person: short, plain.
- Never `pkill -f` generic patterns on this machine.

## Done

- Part 1: scheduler, rate-limit tracking, slim refreshes, daily stars pass. Live.
- Part 1b: compression and the shrink command. Live database went from 69 MB to 20.3 MB.
- Parts 2/3: admin tabs (overview, refresh, requests, reviews, visitors, runs, stats, tools), refresh requests, public refresh toggle, library freshness and admin box, stats, table browser, download, visitor counting. Live since 2026-12-10 16:0x.
- soheab.com proxy change: committed (bd18def, not pushed) and live. It sends X-Catalog-Visit, forwards `/manage/*`, `/request-refresh/*`, the admin tabs and Content-Disposition.

## Next

1. Confirm real visits land in `visits_daily` (live DB) after some traffic, and that a refresh request through soheab.com works while signed in.
2. Part 2/3 plan, Task 10: rewrite the About page with tabs (bottom tab bar on phones). It must be accurate, easy to read and written like a person wrote it.
3. Deferred minors from review: cache `browse.tables()` per request; reject `/..` in `back_url`; hoist the function-local imports in the `catalog.py` scan loop.
4. Then the rebrand (new name, logo, banner, slogan) as its own design round with the owner.
