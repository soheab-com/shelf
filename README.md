# Shelf

Shelf helps you browse Discord API wrappers, add-ons and GitHub forks. It runs at
[shelf.soheab.com](https://shelf.soheab.com) as its own web service with its own SQLite databases.

## Run locally

Shelf needs Python 3.15 and Node 22.

```sh
uv sync --locked
npm ci
npm run build
SHELF_PATH= SHELF_DEV_MODE=1 uv run --locked uvicorn shelf.web.app:application --host 127.0.0.1 --port 8096
```

Open `http://127.0.0.1:8096/`. Settings come from the environment:

| Variable | Meaning |
| --- | --- |
| `SHELF_DATABASE` | The writable catalog database. Without it, local runs use the committed snapshot in `data/`. |
| `SHELF_PATH` | URL prefix for every route. Empty when Shelf owns the host. |
| `SHELF_ORIGIN` | The public address, used in links and sign-in checks. |
| `SHELF_DEV_MODE=1` | Turns off GitHub refreshes and discovery (useful with `--reload`). |
| `SHELF_REVIEWS=1` | Turns on Discord sign-in, reviews and favorites. |
| `SHELF_GITHUB_TOKEN` | Read-only GitHub token for refreshes. |
| `SHELF_DISCORD_BOT_TOKEN` | Optional, for support-server details. |
| `SHELF_DISCORD_WEBHOOK_URL` | Optional Discord webhook for reviews, suggestions and refresh requests. |
| `SHELF_DISCORD_ERROR_MENTION_ID` | Discord user ID to mention in batched Shelf application error alerts. Requires the webhook URL. |
| `SHELF_SITE_DIR` | Where page files and hashed assets are written for Caddy (default `~/.local/share/shelf/site`). |
| `SHELF_ACCESS_LOG` | Caddy's JSON access log, read for visitor stats (default `~/.local/state/caddy/access.log`). |

The service trusts its local reverse proxy for the owner check and keeps to loopback.

## Code layout

- `shelf/db`: SQLite pools, schema and storage helpers.
- `shelf/catalog`: catalog storage, detection rules, health scores, search and ranking.
- `shelf/refresh`: GitHub and Discord access, refreshes, discovery and the scheduler.
- `shelf/web`: the Litestar app, controllers, sign-in, reviews and visitor counts.
- `shelf/ops`: database shrinking.
- `templates`, `static`, `frontend`: pages, built assets and their TypeScript sources.
- `bench`: the benchmark harness behind `docs/performance`.

## Data

Discovery uses GitHub repository search and README evidence. Refreshes fetch repository and fork
metadata, releases, documentation links and recognized package files. Package extraction reads
static declarations from the repository root and the matching JavaScript package in a common
monorepo layout. Dynamic declarations, transitive dependencies and other workspace packages may be
absent. The scanner never runs build or package code.

The SQLite tables keep repository metadata, edits, exclusions and scan state. The live database
sits outside the checkout. `data/catalog.sqlite3` is a committed copy that local runs use when
`SHELF_DATABASE` isn't set. Shelf refreshes repositories when they're due and searches for new ones
on a separate schedule.

## Deploy

`deploy/shelf.service` is a systemd user unit. Install it in
`~/.config/systemd/user/`, put `SHELF_GITHUB_TOKEN` in `~/.config/shelf/runtime.env` (mode 600),
then run `uv sync --locked` in the checkout and `systemctl --user restart shelf`.

## Shelf sign-in

Shelf uses independently registered applications for GitHub and Discord. Set `SHELF_ORIGIN`
to the HTTPS origin for this instance. If Shelf runs under `SHELF_PATH`, include that prefix
in the redirect URLs below.

| Provider | Registration | Redirect path | Environment variables |
| --- | --- | --- | --- |
| GitHub | [OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) | `/auth/github/callback` | `SHELF_GITHUB_OAUTH_CLIENT_ID`, `SHELF_GITHUB_OAUTH_CLIENT_SECRET` |
| Discord | [Application with an OAuth2 redirect](https://docs.discord.com/developers/topics/oauth2) | `/auth/discord/callback` | `SHELF_DISCORD_OAUTH_CLIENT_ID`, `SHELF_DISCORD_OAUTH_CLIENT_SECRET` |

Keep the client secrets in the instance’s restricted runtime environment file. Set both variables
for a provider to enable its sign-in button. The GitHub sign-in app is separate from the optional
GitHub App used for refresh webhooks. Discord sign-in requests `identify` and uses no bot token.
Shelf uses provider access tokens to fetch identity during sign-in and stores only an expiring Shelf
session. GitHub and Discord identities are independent. Existing Discord data still uses the
Discord user ID, so users see the same favorites and reviews when they sign in directly to Shelf
with that Discord account.

For owner-managed credentials, set `SHELF_OAUTH_CONFIG_DIR` to an instance-private directory
outside the checkout and static site directory. On an HTTPS instance, Admin → Tools can then
save each provider’s credentials to a private file. The form never sends back saved credentials.
Complete credentials supplied through the environment take precedence.
