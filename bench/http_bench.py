"""HTTP latency benchmark for Shelf.

Runs each scenario sequentially (latency) and then under concurrency (throughput, tail latency),
and records cold and post-invalidation first requests. Prints JSON lines and writes a summary.

    .venv/bin/python bench/http_bench.py --base http://127.0.0.1:18960 --label baseline \
        --db ~/.cache/shelf-perf/data/catalog.sqlite3 --out ~/.cache/shelf-perf/results
"""

from __future__ import annotations

import argparse
import asyncio
import os
import platform
import sqlite3
import statistics
import subprocess
import time
import uuid
from pathlib import Path

import aiohttp
import msgspec

SCENARIOS: dict[str, str] = {
    "home": "/",
    "home-page3": "/?p=3",
    "search": "/?q=voice",
    "search-sort": "/?q=python&sort=stars&direction=desc",
    "filters": "/?language=Python&kind=wrapper&status=active",
    "group-language": "/?view=language",
    "autocomplete": "/?q=disc&autocomplete=1",
    "library": "/library/discordjs/discord.js",
    "library-small": "/library/Rapptz/discord.py",
    "library-health": "/library/Rapptz/discord.py/health",
    "library-forks": "/library/discordjs/discord.js/forks",
    "library-features": "/library/Rapptz/discord.py/features",
    "about": "/about",
    "news": "/news",
    "features": "/features",
    "settings": "/settings/look",
    "favorites": "/favorites",
    "tour": "/whats-new/tour",
    "summary": "/summary.json",
    "asset-js": "/assets/script",
    "asset-css": "/assets/base-style",
}


class Stats(msgspec.Struct):
    scenario: str
    mode: str
    samples: int
    concurrency: int
    errors: int
    p50_ms: float
    p95_ms: float
    p99_ms: float
    mean_ms: float
    stdev_ms: float
    max_ms: float
    rps: float
    bytes: int


def percentile(values: list[float], q: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    index = min(len(ordered) - 1, max(0, round(q * (len(ordered) - 1))))
    return ordered[index]


_CLIENT_SEQ = 0


async def fetch(session: aiohttp.ClientSession, url: str) -> tuple[float, int, bool]:
    global _CLIENT_SEQ
    _CLIENT_SEQ += 1
    start = time.perf_counter()
    try:
        headers = {"Accept-Encoding": "br, gzip", "X-Real-IP": f"198.51.100.{(_CLIENT_SEQ % 250) + 1}-{_CLIENT_SEQ // 250}"}
        async with session.get(url, headers=headers, allow_redirects=False) as response:
            body = await response.read()
            ok = response.status < 400
    except (aiohttp.ClientError, TimeoutError):
        return (time.perf_counter() - start) * 1000, 0, False
    return (time.perf_counter() - start) * 1000, len(body), ok


def summarize(name: str, mode: str, results: list[tuple[float, int, bool]], concurrency: int, wall: float) -> Stats:
    times = [r[0] for r in results if r[2]]
    return Stats(
        scenario=name, mode=mode, samples=len(results), concurrency=concurrency,
        errors=sum(1 for r in results if not r[2]),
        p50_ms=round(percentile(times, 0.50), 2), p95_ms=round(percentile(times, 0.95), 2),
        p99_ms=round(percentile(times, 0.99), 2), mean_ms=round(statistics.fmean(times), 2) if times else 0,
        stdev_ms=round(statistics.pstdev(times), 2) if len(times) > 1 else 0,
        max_ms=round(max(times), 2) if times else 0, rps=round(len(results) / wall, 1) if wall else 0,
        bytes=results[-1][1] if results else 0,
    )


def invalidate(db: Path) -> None:
    """Mark the catalog changed the way a refresh does, on the bench copy only."""
    with sqlite3.connect(db) as connection:
        connection.execute("INSERT OR REPLACE INTO scan_state VALUES ('catalog_revision', ?)", (uuid.uuid4().hex,))


async def run(args: argparse.Namespace) -> list[Stats]:
    out: list[Stats] = []
    selected = {k: v for k, v in SCENARIOS.items() if not args.only or k in args.only.split(",")}
    connector = aiohttp.TCPConnector(limit=max(args.concurrency, 1) * 2)
    async with aiohttp.ClientSession(connector=connector, timeout=aiohttp.ClientTimeout(total=60)) as session:
        # Cold: the very first request after the server started (run this script right after start).
        first = await fetch(session, args.base + "/")
        out.append(summarize("home", "cold-first", [first], 1, first[0] / 1000))
        for name, path in selected.items():
            url = args.base + path
            for _ in range(3):
                await fetch(session, url)
            seq = []
            for _ in range(args.samples):
                seq.append(await fetch(session, url))
            out.append(summarize(name, "warm-seq", seq, 1, sum(r[0] for r in seq) / 1000))
            sem = asyncio.Semaphore(args.concurrency)

            async def one() -> tuple[float, int, bool]:
                async with sem:
                    return await fetch(session, url)

            start = time.perf_counter()
            conc = await asyncio.gather(*(one() for _ in range(args.concurrent_samples)))
            out.append(summarize(name, "warm-conc", list(conc), args.concurrency, time.perf_counter() - start))
            print(msgspec.json.encode(out[-2]).decode(), flush=True)
            print(msgspec.json.encode(out[-1]).decode(), flush=True)
        if args.db:
            for name in ("home", "library", "search"):
                if name not in selected:
                    continue
                firsts = []
                for _ in range(args.invalidations):
                    invalidate(Path(args.db).expanduser())
                    firsts.append(await fetch(session, args.base + selected[name]))
                    await asyncio.sleep(args.invalidation_gap)
                mode = "after-invalidation" if args.invalidation_gap < 1 else f"after-invalidation-gap{args.invalidation_gap:g}s"
                out.append(summarize(name, mode, firsts, 1, sum(r[0] for r in firsts) / 1000))
                print(msgspec.json.encode(out[-1]).decode(), flush=True)
    return out


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", required=True)
    parser.add_argument("--label", required=True)
    parser.add_argument("--db", default="")
    parser.add_argument("--out", default="")
    parser.add_argument("--only", default="")
    parser.add_argument("--samples", type=int, default=60)
    parser.add_argument("--concurrency", type=int, default=16)
    parser.add_argument("--concurrent-samples", type=int, default=320)
    parser.add_argument("--invalidations", type=int, default=8)
    # Seconds between invalidations: 0.2 back to back (stress), 2+ like a refresh batch ending.
    parser.add_argument("--invalidation-gap", type=float, default=0.2)
    args = parser.parse_args()
    results = asyncio.run(run(args))
    if args.out:
        commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
        meta = {
            "label": args.label, "commit": commit, "python": platform.python_version(),
            "sqlite": sqlite3.sqlite_version, "cpus": os.cpu_count(), "base": args.base,
            "samples": args.samples, "concurrency": args.concurrency,
            "concurrent_samples": args.concurrent_samples, "time": time.strftime("%Y-%m-%dT%H:%M:%S"),
        }
        path = Path(args.out).expanduser() / f"http-{args.label}-{int(time.time())}.json"
        path.write_bytes(msgspec.json.encode({"meta": meta, "results": results}))
        print("wrote", path)


if __name__ == "__main__":
    main()
