# Handoff: Shelf and dynamic refresh

Read this first if you are picking up this work (Claude or Codex). Keep it updated after every task.

## Where things are

- Work happens in the worktree `~/projects/discord-libraries-refresh` on branch `feat/dynamic-refresh` (pushed to origin).
- [Shelf](https://shelf.soheab.com/) runs from `~/projects/discord-libraries-production` (branch `review/discord-libraries-production`). Caddy routes Shelf through the soheab.com gateway to the user service `discord-libraries.service` on port 8096.
- The live database is `~/.local/share/discord-libraries/catalog.sqlite3`. Never point tests at it.
- Spec: `~/projects/discord-libraries-production/docs/superpowers/specs/2026-12-10-dynamic-refresh-design.md`
- Plans: `docs/superpowers/plans/2026-12-10-dynamic-refresh-scheduler.md` and `docs/superpowers/plans/2026-12-10-admin-panel-stats-visitors.md`.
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
- About page tabs, the follow-up review cleanups, and the public pin test.
- Shelf uses the approved logo and slogan, with a matching social preview banner. Caddy redirects old `soheab.com/discord/libraries` links and preserves deep links and queries. Discord sign-in starts on soheab.com and uses the legacy redirect to return to Shelf.
- The gateway forwards visitor counts, refresh requests and admin forms. Shelf's form origin is checked in the catalog gateway.
- [Favorites](plans/2026-12-10-favorites.md) lets visitors sign in with Discord through soheab.com, save repositories, and see them in a dedicated Shelf tab.

## Next

1. Verify a refresh request with a signed-in Discord account on Shelf.
2. Compare the database size in Stats on December 17 with the December 10 baseline of 20.3 MB.
3. Replace remaining user-facing uses of “catalog” with “Shelf” across the site, including navigation, help, settings, review prompts, notices, and What's New. Keep existing technical identifiers and URLs for compatibility.
