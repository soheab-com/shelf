# Discord libraries

A standalone catalog of Discord API wrappers, add-ons and GitHub forks. It has its own web service, assets, and SQLite database.

## Run locally

```sh
uv sync --locked
npm ci
npm run build
uv run --locked uvicorn discord_libraries.application:application --host 127.0.0.1 --port 8096
```

Open `http://127.0.0.1:8096/discord/libraries`. Set `GITHUB_TOKEN` in the process environment for authenticated GitHub API requests. `CATALOG_PATH` changes the URL prefix, `CATALOG_DATABASE` points to the writable database, and `CATALOG_DEV_MODE=1` disables all GitHub refresh and discovery runs (useful when running with `--reload`). Without a database path, local runs use the included snapshot.

The service trusts its local reverse proxy to enforce authentication and same-origin form submissions. Keep it on loopback when used behind the private site gateway.

## Data

Discovery uses GitHub repository search and README evidence. Refreshes fetch repository and fork metadata, releases, documentation links, and recognized package files. Package extraction reads static declarations from the repository root and the matching JavaScript package in a common monorepo layout. Dynamic declarations, transitive dependencies, and other workspace packages may be absent. The scanner never runs build or package code.

The SQLite tables retain repository metadata, edits, exclusions, and scan state. The live database sits outside the checkout. `data/catalog.sqlite3` is the committed backup, produced with SQLite's online backup API. The service refreshes every library and searches for new ones on a schedule the owner sets in Settings (by default every 12 hours and every 7 days). After each scheduled run it publishes the snapshot with the checkout's Git credentials, when library data changes or a snapshot needs its runtime HTTP cache removed. Run history and status text do not count as changes. `deploy/discord-libraries-snapshot.service` runs the same publish step by hand.

```sh
CATALOG_DATABASE=/absolute/path/to/live.sqlite3 uv run --locked python -m discord_libraries.publish
```
