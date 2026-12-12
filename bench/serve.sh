#!/usr/bin/env bash
# Start an isolated Shelf for benchmarks: copied databases, no scheduler, no outbound network.
# Usage: bench/serve.sh <data-dir> <port>   (prints the PID; logs to <data-dir>/server.log)
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
data="$1"; port="$2"
cd "$here"
env -i HOME="$HOME" PATH="$PATH" \
  PYTHONPATH="$here/bench/netguard" \
  CATALOG_DATABASE="$data/catalog.sqlite3" SHELF_DATABASE="$data/catalog.sqlite3" \
  CATALOG_DEV_MODE=1 CATALOG_REVIEWS_PRODUCTION=1 SHELF_DEV_MODE=1 SHELF_REVIEWS=1 \
  CATALOG_PATH= CATALOG_ORIGIN=https://shelf.soheab.com SHELF_PATH= SHELF_ORIGIN=https://shelf.soheab.com \
  ${BENCH_EXTRA_ENV:-} \
  setsid "$here/.venv/bin/uvicorn" ${BENCH_APP:-shelf.web.app:application} \
    --host 127.0.0.1 --port "$port" --no-access-log --log-level warning \
    >"$data/server.log" 2>&1 &
echo $! > "$data/server.pid"
for _ in $(seq 100); do
  curl -fsS -o /dev/null "http://127.0.0.1:$port/summary.json" 2>/dev/null && { cat "$data/server.pid"; exit 0; }
  sleep 0.2
done
echo "server did not start" >&2; tail -20 "$data/server.log" >&2; exit 1
