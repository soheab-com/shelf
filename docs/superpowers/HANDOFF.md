# Handoff: Shelf and dynamic refresh

Read this first if you are picking up this work (Claude or Codex). Keep it updated after every task.

## Where things are

- [Shelf](https://shelf.soheab.com/) runs from `~/projects/shelf` (repo `soheab-com/shelf`, branch `main`) as the user unit `shelf.service` on 127.0.0.1:8096; `shelf-snapshot.service` publishes the snapshot by hand. Keep the checkout clean: the scheduler commits and pushes snapshots.
- Caddy (`~/.config/caddy/sites/soheab.com/shelf.caddy`, copy in `deploy/shelf.caddy`) serves `shelf.soheab.com` directly: page files from `~/.local/share/shelf/site/current`, hashed assets from `site/assets`, everything else from Shelf. The soheab.com app is only used for the owner check (`forward_auth /private/nav`) and Discord sign-in.
- Data: `~/.local/share/shelf/` (catalog, suggestions, reviews). Settings: `~/.config/shelf/runtime.env` (`SHELF_GITHUB_TOKEN`, `SHELF_DISCORD_WEBHOOK_URL`). Never point tests at the live databases.
- Cloudflare: custom rule 1 has a Shelf clause (verified search and preview bots allowed; AI categories, non-browsers and headless clients blocked). Backup of the ruleset before the change: `~/.local/share/shelf-backups/2026-12-12-phase-b/cf-custom-rules.json`.
- Performance work, harness and numbers: `docs/performance/`. Testing from this VPS: `shelf.soheab.com` resolves to the tailnet IP; add `--resolve shelf.soheab.com:443:<cloudflare ip>` to go through Cloudflare.

## Rules from the owner

- Go ahead without asking: build, commit, push the feature branch and deploy.
- Commits: one line, no body, no co-author line, authored as the owner (git is already configured).
- Build first, then write and run tests (no test-first).
- Use Litestar and msgspec as intended: Structs, typed params (Annotated, Parameter, Literal), URL-encoded Struct forms via `Body(media_type=RequestEncodingType.URL_ENCODED)`, ASGIMiddleware, lifespan, File responses, BackgroundTask. Use `msgspec.json`, not `json`.
- Site copy must read as written by a person: short, plain.
- Never `pkill -f` generic patterns on this machine.

## Done

- Admin tabs use the Liquid Glass navbar. Shelf uses native blur and skips the navbar’s refraction sampling at build time. Check `frontend/build.mjs` when updating the navbar dependency.

- Part 1: scheduler, rate-limit tracking, slim refreshes, daily stars pass. Live.
- Part 1b: compression and the shrink command. Live database went from 69 MB to 20.3 MB.
- Parts 2/3: admin tabs (overview, refresh, requests, reviews, visitors, runs, stats, tools), refresh requests, public refresh toggle, library freshness and admin box, stats, table browser, download, visitor counting. Live since 2026-12-10 16:0x.
- About page tabs, the follow-up review cleanups, and the public pin test.
- Shelf uses the approved logo and slogan, with a matching social preview banner. Caddy redirects old `soheab.com/discord/libraries` links and preserves deep links and queries. Discord sign-in starts on soheab.com and uses the legacy redirect to return to Shelf.
- The gateway forwards visitor counts, refresh requests and admin forms. Shelf's form origin is checked in the catalog gateway.
- [Favorites](plans/2026-12-10-favorites.md) lets visitors sign in with Discord through soheab.com, save repositories, and see them in a dedicated Shelf tab.

- User-facing wording now uses Shelf across the site, the soheab.com home card and shared Discord previews. URLs, database names and saved preferences retain their existing identifiers.

## Next

1. Verify a refresh request with a signed-in Discord account on Shelf.
2. Compare the database size in Stats on December 17 with the December 10 baseline of 20.3 MB.
