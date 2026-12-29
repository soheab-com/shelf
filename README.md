# Shelf

Shelf is a catalog of Discord API libraries, add-ons and forks, built from GitHub data. It runs at
[shelf.soheab.com](https://shelf.soheab.com) as a standalone web service backed by SQLite.

## What it does

You can browse the catalog by Overview, Libraries, Add-ons, Forks, Languages or recent releases,
filter and sort it, and show results as cards, a list, strips or tiles. Search suggests
repositories as you type.

Each library page has an overview and a Health score, which weighs activity, releases,
documentation and community signals and keeps a history of past scores. The page also covers
Discord features, community and support server details, issues and pull requests, a calendar of
what happened each day, packages, add-ons and forks. Compare puts up to four repositories side by
side.

Visitors can sign in with GitHub or Discord to keep favorites, write reviews and send suggestions
or refresh requests. Account settings can download all of that as JSON. Appearance settings stay in
the browser.

The look is adjustable: five designs (Default, Material 3, Liquid Glass, Discord and Burgundy),
light or dark mode, an accent colour, a font, the text size, the navigation position and what cards
show. A What's new tour covers each release.

The admin area handles refresh scheduling, discovery, suggestions, visitor stats,
sign-in setup and site-wide switches.

### Linking to a design

Add `theme` to any address to open it in one of the designs: `default`, `material`, `glass`, `discord`, `server` or
`burgundy`, as in `https://shelf.soheab.com/?theme=server`. The visitor keeps that design until they choose another.

## Run locally

Shelf needs Python 3.15 and Node 22.

```sh
uv sync --locked
npm ci
npm run build
SHELF_PATH= SHELF_DEV_MODE=1 uv run --locked uvicorn shelf.web.app:application --host 127.0.0.1 --port 8096
```

Then open `http://127.0.0.1:8096/`. If `SHELF_DATABASE` isn't set, Shelf uses the catalog committed
in `data/catalog.sqlite3`. `SHELF_DEV_MODE=1` stops GitHub refreshes and discovery, which is handy
with `--reload`.

`npm run build` type-checks `frontend/`, bundles its TypeScript into `static/js/` and its stylesheets
into `static/css/`, and writes the icons the templates use to `shelf/web/icons.json`
(and each design's own versions to `static/js/icons-*.js`). Rerun it
whenever you change something in `frontend/`, and commit what it writes: the server has no build
step.

To run the tests:

```sh
uv run --locked pytest
```

## Configuration

Settings come from environment variables:

| Variable | Meaning |
| --- | --- |
| `SHELF_DATABASE` | The writable catalog database. |
| `SHELF_PATH` | URL prefix for every route. Leave it empty when Shelf owns the host. |
| `SHELF_ORIGIN` | The public HTTPS address, used in links and sign-in checks. |
| `SHELF_HOST`, `SHELF_PORT` | Host name for visitor stats and events (default `shelf.soheab.com`), and the local port (default `8096`). |
| `SHELF_DEV_MODE=1` | Turns off GitHub refreshes and discovery. |
| `SHELF_BACKGROUND=0` | Leaves refreshes, visitor counts and summaries to another Shelf that shares the database. |
| `SHELF_PREVIEW` | `offer` invites visitors to a preview version, `trial` marks the preview itself. Empty when there is none. |
| `SHELF_REVIEWS=1` | Turns on reviews through the production sign-in bridge. |
| `SHELF_GITHUB_TOKEN` | Read-only GitHub token for refreshes. |
| `SHELF_TYPESAFE_API_KEY` | Optional. Lets Jev by TypeSafe work out what a described search means. Without it, only the words count. |
| `SHELF_GITHUB_WEBHOOK_SECRET` | Optional. Secret for GitHub webhooks that trigger refreshes. |
| `SHELF_DISCORD_BOT_TOKEN` | Optional. Used for support server details. |
| `SHELF_DISCORD_WEBHOOK_URL` | Optional. Discord webhook for reviews, suggestions, refresh requests and error alerts. |
| `SHELF_DISCORD_ERROR_MENTION_ID` | Optional. Discord user to mention in error alerts. Requires the webhook URL. |
| `SHELF_SITE_DIR` | Where page files and hashed assets are written for Caddy (default `~/.local/share/shelf/site`). |
| `SHELF_ACCESS_LOG` | Caddy's JSON access log, read for visitor stats (default `~/.local/state/caddy/access.log`). |
| `SHELF_OAUTH_CONFIG_DIR` | Optional. A private directory where Admin → Settings saves sign-in credentials. |
| `SHELF_FEEDBACK_PREVIEW=1`, `SHELF_FEEDBACK_ORIGIN` | Turn on reviews on a preview instance, using a separate sign-in origin. |
| `SHELF_PREVIEW_TOOLS=1` | Shows design preview switches for reviews. |
| `SHELF_TAILSCALE_OWNER_LOGIN` | For a preview behind Tailscale Serve only. The Tailscale login that counts as the owner. |

Shelf only listens on loopback and relies on the reverse proxy in front of it to mark requests from
the owner.

## Sign-in

GitHub and Discord sign-in each need their own registered app. Set `SHELF_ORIGIN` to the
instance's HTTPS address, and if Shelf runs under `SHELF_PATH`, add that prefix to the redirect
URLs.

| Provider | Registration | Redirect path | Environment variables |
| --- | --- | --- | --- |
| GitHub | [OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) | `/auth/github/callback` | `SHELF_GITHUB_OAUTH_CLIENT_ID`, `SHELF_GITHUB_OAUTH_CLIENT_SECRET` |
| Discord | [Application with an OAuth2 redirect](https://docs.discord.com/developers/topics/oauth2) | `/auth/discord/callback` | `SHELF_DISCORD_OAUTH_CLIENT_ID`, `SHELF_DISCORD_OAUTH_CLIENT_SECRET` |

A provider's button shows up once both of its variables are set. Keep the secrets in a runtime
environment file only the service can read, or set `SHELF_OAUTH_CONFIG_DIR` and enter them under
Admin → Settings instead. If both exist, the environment wins, and the admin form never shows a saved
secret back.

Discord sign-in only asks for the `identify` scope. Shelf uses the provider's access token once to
read who you are and then keeps nothing but its own session, which expires. GitHub and Discord
accounts stay separate. Discord data is stored by Discord user ID, so existing favorites and reviews
are still there when you sign in with the same Discord account.

With GitHub sign-in set up, people with the Maintain or Admin role on a repository can manage its
listing from the library page. Shelf asks GitHub for the role once, remembers it for a week and needs
no extra scope. Admin → Settings decides what they may do; Admin → Inbox → Handled lists what they did.

This GitHub sign-in app has nothing to do with the optional GitHub App that sends refresh webhooks.

## Data

Shelf finds new libraries through GitHub repository search and what their READMEs say. A refresh
fetches repository and fork metadata, releases, documentation links and any package files it
recognizes. It reads those package files as plain declarations from the repository root, plus the
matching JavaScript package in a typical monorepo, so dynamic declarations, transitive
dependencies and other workspace packages can be missing. It never runs any build or package code.

The catalog database holds repository metadata, edits, exclusions, scan state and health history.
A second database, `suggestions.sqlite3` next to the catalog, holds accounts, sessions, favorites,
reviews and suggestions.
In production both live outside the checkout. Each repository is refreshed when it's due, and the
search for new ones runs on its own schedule.

To compact the catalog database:

```sh
uv run python -m shelf.ops.shrink [--dry-run]
```

## Code layout

- `shelf/db`: SQLite pools, the schema and storage helpers.
- `shelf/catalog`: catalog storage, detection rules, health scores, search and What's new.
- `shelf/refresh`: GitHub and Discord access, refreshes, discovery and the scheduler.
- `shelf/web`: the Litestar app, controllers, sign-in, reviews and visitor counts.
- `shelf/ops`: database maintenance.
- `templates`: Jinja pages and components.
- `frontend/ts`: the TypeScript. `main.ts` starts everything, `navigation` loads pages in place,
  `pages` and `components` hold what is on them, `appearance` applies the design settings, `core`
  is shared, and `inline` is what runs before the first paint.
- `frontend/css`: the stylesheets. `base.css` and `ui.css` are on every page, `designs.css` has the
  designs.
- `static`: built scripts and stylesheets, fonts and images.
- `data`: the committed catalog for local runs.
- `deploy`: the systemd unit and Caddy site configuration.
- `tests`: the pytest suite.

## Deploy

`deploy/shelf.service` is a systemd user unit. Install it in `~/.config/systemd/user/` and put
`SHELF_GITHUB_TOKEN` in `~/.config/shelf/runtime.env` (mode 600). Then run `uv sync --locked` and
`npm ci && npm run build` in the checkout, and `systemctl --user restart shelf`.

`deploy/shelf.caddy` is the Caddy site. It serves the pre-rendered pages and hashed assets itself
and passes everything else to the app on `127.0.0.1:8096`.
