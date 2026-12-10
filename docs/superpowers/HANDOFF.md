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

- Part 1: scheduler (priority score, refresh_state, runners every 15 min for libraries and 6 h for add-ons and forks, daily stars pass, rate-limit tracking, slim refreshes). Live.
- Part 1b: compression and the shrink command. Live database went from 69 MB to 20.3 MB. Live.
- Part 2/3 code, uncommitted, in the worktree:
  - `admin_data.py`, `browse.py`, `visits.py` and `refresh_requests.py`
  - controllers `admin.py` (tabs and RefreshManageController) and `refresh_request.py`
  - templates `pages/admin/{overview,refresh,stats,browse,visitors}`, `components/{admin-tabs,admin-page,refresh-box}`
  - the About section
  - CSS appended to `static/css/base.css`
- soheab.com (`~/projects/soheab.com/src/soheab_com/features/discord_libraries/routes.py`), uncommitted: sends the `X-Catalog-Visit` header and the `catalog-visited` cookie, allowlists the new admin pages, and adds `POST /request-refresh/{id}` and `GET /admin/stats/table/{name}`. soheab.com has other people's uncommitted work, so stage only this file. Deploy with `systemctl --user restart soheabcomapi@8000` (check for an @8002 too).

## Next

1. Find out why `/admin/visitors` returns 500 once there are visit rows (`visits.report`), and fix it.
2. Run the app against a copy of the database (`sqlite3 <live> ".backup /tmp/dlr-catalog.sqlite3"`, then `CATALOG_DATABASE=/tmp/dlr-catalog.sqlite3 CATALOG_DEV_MODE=1 uv run uvicorn discord_libraries.application:application --port 19690`). The owner header is `X-Catalog-Owner: 1`, if `is_owner` accepts it; check `controllers/common.py`. Load every admin tab and a library page, and fix template errors.
3. Write the tests listed in the part 2/3 plan (Tasks 4, 5, 7 and 8), then run `uv run pytest -q`.
4. Get a fresh review of the branch and fix the important findings.
5. Commit by task, back up the live database, fast-forward `discord-libraries-production`, restart `discord-libraries.service`, then deploy the soheab.com change. Push `feat/dynamic-refresh`.
6. Part 2/3 plan, Task 10: rewrite the About page with tabs (bottom tab bar on phones), accurate, easy to read and written like a person wrote it.
7. Then the rebrand (new name, logo, banner, slogan) as its own design round with the owner.
