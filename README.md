# Shelf

Shelf is a catalog of Discord API libraries, add-ons and forks, built from GitHub data. It runs at
[shelf.soheab.com](https://shelf.soheab.com) as its own web service with its own SQLite databases.

## What it does

- **Browse:** Overview, Libraries, Add-ons, Forks, Languages and recent releases, with filters,
  sorting and four result layouts (cards, list, strips and tiles).
- **Search:** quick search with repository suggestions, plus a "Describe what you're looking for"
  search that ranks repositories against a plain-language description. It runs locally with TF-IDF
  and doesn't use an external service.
- **Library pages:** overview, Health, Discord features, community and support server, issues and
  pull requests, packages, add-ons and forks.
- **Health:** a score built from activity, releases, documentation and community signals, with a
  history chart and the reasons behind it.
- **Compare:** up to four repositories side by side.
- **Accounts:** sign in with GitHub or Discord to keep favorites, write reviews and send
  suggestions or refresh requests. Signed-in visitors can also sync these to their account, each
  switched on separately and off by default:
  - appearance and navigation preferences
  - their current comparison
  - the last ten repositories they viewed

  Account settings can download all of it as JSON.
- **Appearance:** Default, Material 3, Liquid Glass, Discord and Burgundy designs, plus light and
  dark mode, an accent colour, a font choice and a text size slider. Other options cover the
  navigation position, card contents and which tab Shelf opens on.
- **What's new:** a release tour and a features page.
- **Admin:** refresh scheduling, discovery, suggestions, visitor and theme stats, sign-in provider
  setup and site-wide switches.

## Run locally

Shelf needs Python 3.15 and Node 22.

```sh
uv sync --locked
npm ci
npm run build
SHELF_PATH= SHELF_DEV_MODE=1 uv run --locked uvicorn shelf.web.app:application --host 127.0.0.1 --port 8096
```

Open `http://127.0.0.1:8096/`. Without `SHELF_DATABASE`, local runs use the committed catalog in
`data/catalog.sqlite3`. `SHELF_DEV_MODE=1` turns off GitHub refreshes and discovery, which suits
`--reload`.

`npm run build` type-checks the TypeScript in `frontend/` and bundles it into `static/js/`. It also
builds `static/css/ui.css` with Tailwind. Run it again after changing anything in `frontend/`.

Run the tests with:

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
| `SHELF_REVIEWS=1` | Turns on reviews through the production sign-in bridge. |
| `SHELF_GITHUB_TOKEN` | Read-only GitHub token for refreshes. |
| `SHELF_GITHUB_WEBHOOK_SECRET` | Optional. Secret for GitHub webhooks that trigger refreshes. |
| `SHELF_DISCORD_BOT_TOKEN` | Optional. Used for support server details. |
| `SHELF_DISCORD_WEBHOOK_URL` | Optional. Discord webhook for reviews, suggestions, refresh requests and error alerts. |
| `SHELF_DISCORD_ERROR_MENTION_ID` | Optional. Discord user to mention in error alerts. Requires the webhook URL. |
| `SHELF_SITE_DIR` | Where page files and hashed assets are written for Caddy (default `~/.local/share/shelf/site`). |
| `SHELF_ACCESS_LOG` | Caddy's JSON access log, read for visitor stats (default `~/.local/state/caddy/access.log`). |
| `SHELF_OAUTH_CONFIG_DIR` | Optional. A private directory where Admin → Tools saves sign-in credentials. |
| `SHELF_FEEDBACK_PREVIEW=1`, `SHELF_FEEDBACK_ORIGIN` | Turn on reviews on a preview instance, using a separate sign-in origin. |
| `SHELF_PREVIEW_TOOLS=1` | Shows design preview switches for reviews. |
| `SHELF_TAILSCALE_OWNER_LOGIN` | For a preview behind Tailscale Serve only. The Tailscale login that counts as the owner. |

The service listens on loopback only. It trusts its local reverse proxy to say whether a request
comes from the owner.

## Sign-in

GitHub and Discord sign-in each use their own registered application. Set `SHELF_ORIGIN` to the
instance's HTTPS address. If Shelf runs under `SHELF_PATH`, include that prefix in the redirect
URLs.

| Provider | Registration | Redirect path | Environment variables |
| --- | --- | --- | --- |
| GitHub | [OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) | `/auth/github/callback` | `SHELF_GITHUB_OAUTH_CLIENT_ID`, `SHELF_GITHUB_OAUTH_CLIENT_SECRET` |
| Discord | [Application with an OAuth2 redirect](https://docs.discord.com/developers/topics/oauth2) | `/auth/discord/callback` | `SHELF_DISCORD_OAUTH_CLIENT_ID`, `SHELF_DISCORD_OAUTH_CLIENT_SECRET` |

A provider's sign-in button appears once both of its variables are set. Keep the secrets in a
restricted runtime environment file. Alternatively, set `SHELF_OAUTH_CONFIG_DIR` and enter them
under Admin → Tools. Credentials in the environment take precedence. The form never shows saved
secrets.

Discord sign-in requests only the `identify` scope. Shelf uses the provider's access token once to
read the identity, then keeps only an expiring Shelf session. GitHub and Discord accounts are
separate. Discord data is keyed by the Discord user ID, so favorites and reviews carry over.

The GitHub sign-in app is separate from the optional GitHub App that sends refresh webhooks.

## Data

Discovery uses GitHub repository search and README evidence. Refreshes fetch repository and fork
metadata, releases, documentation links and recognized package files. Package files are read as
static declarations from the repository root, and from the matching JavaScript package in a common
monorepo layout. Dynamic declarations, transitive dependencies and other workspace packages may be
missing. The scanner never runs build or package code.

The catalog database holds repository metadata, edits, exclusions, scan state and health history.
A second database, `suggestions.sqlite3` next to the catalog, holds accounts, sessions, favorites,
reviews, suggestions and synced preferences.
Both live outside the checkout in production. Shelf refreshes each repository when it's due and
looks for new ones on a separate schedule.

To compact the catalog database:

```sh
uv run python -m shelf.ops.shrink [--dry-run]
```

## Code layout

- `shelf/db`: SQLite pools, the schema and storage helpers.
- `shelf/catalog`: catalog storage, detection rules, health scores, search, description search and
  What's new.
- `shelf/refresh`: GitHub and Discord access, refreshes, discovery and the scheduler.
- `shelf/web`: the Litestar app, controllers, sign-in, account sync, reviews and visitor counts.
- `shelf/ops`: database maintenance.
- `templates`: Jinja pages and components.
- `frontend`: TypeScript and Tailwind sources.
- `static`: built scripts, stylesheets, fonts and images.
- `data`: the committed catalog for local runs.
- `deploy`: the systemd unit and Caddy site configuration.
- `tests`: the pytest suite.

## Deploy

- **App:** `deploy/shelf.service` is a systemd user unit. Install it in `~/.config/systemd/user/`
  and put `SHELF_GITHUB_TOKEN` in `~/.config/shelf/runtime.env` (mode 600). Then run
  `uv sync --locked` and `npm ci && npm run build` in the checkout, and
  `systemctl --user restart shelf`.
- **Web server:** `deploy/shelf.caddy` serves the pre-rendered page files and hashed assets
  directly. It sends everything else to the app on `127.0.0.1:8096`.
