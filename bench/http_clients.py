"""Compare async HTTP clients for Shelf's GitHub/Discord traffic shape.

Serves a 15 KB JSON file from a local Caddy (Go, so the server is not the bottleneck) and measures,
per client: requests/second and client CPU per request (process time covers Rust/C worker threads),
for full 200 responses and for conditional requests answered with 304.

    caddy-cf file-server --listen 127.0.0.1:18970 --root <dir> &
    python bench/http_clients.py http://127.0.0.1:18970/repo.json
"""

from __future__ import annotations

import asyncio
import statistics
import sys
import time
from collections.abc import Awaitable, Callable

import msgspec

URL = sys.argv[1]
REQUESTS = 3000
CONCURRENCY = 16
ROUNDS = 3

Fetch = Callable[[dict[str, str]], Awaitable[tuple[int, bytes]]]


async def make_aiohttp() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    import aiohttp

    session = aiohttp.ClientSession(connector=aiohttp.TCPConnector(limit=CONCURRENCY))

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        async with session.get(URL, headers=headers) as response:
            return response.status, await response.read()

    return fetch, session.close


async def make_curl_cffi() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    from curl_cffi import AsyncSession

    session = AsyncSession(max_clients=CONCURRENCY)

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        response = await session.get(URL, headers=headers)
        return response.status_code, response.content

    return fetch, session.close


async def make_pyreqwest() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    from pyreqwest.client import ClientBuilder

    client = ClientBuilder().max_connections(CONCURRENCY).build()

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        builder = client.get(URL)
        for key, value in headers.items():
            builder = builder.header(key, value)
        async with builder.build() as request:
            response = await request.send()
            return response.status, await response.bytes()

    return fetch, client.close


async def make_pyreqwest_simple() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    from pyreqwest.client import ClientBuilder

    client = ClientBuilder().max_connections(CONCURRENCY).build()

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        builder = client.get(URL)
        if headers:
            builder = builder.headers(headers)
        response = await builder.build().send()
        return response.status, await response.bytes()

    return fetch, client.close


async def make_rnet() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    import rnet

    client = rnet.Client()

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        response = await client.get(URL, headers=headers)
        status = int(response.status) if not hasattr(response.status, "as_int") else response.status.as_int()
        return status, await response.bytes()

    async def close() -> None:
        return None

    return fetch, close


async def make_niquests() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    import niquests

    session = niquests.AsyncSession(pool_maxsize=CONCURRENCY)

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        response = await session.get(URL, headers=headers)
        return response.status_code, response.content or b""

    return fetch, session.close


async def make_pyqwest() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    import pyqwest

    client = pyqwest.Client()

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        response = await client.get(URL, headers=headers)
        return response.status, response.content

    async def close() -> None:
        return None

    return fetch, close


async def make_aiosonic() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    import aiosonic

    client = aiosonic.HTTPClient()

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        response = await client.get(URL, headers=headers)
        return response.status_code, await response.content()

    async def close() -> None:
        await client.connector.cleanup()

    return fetch, close


async def make_httpx() -> tuple[Fetch, Callable[[], Awaitable[None]]]:
    import httpx

    client = httpx.AsyncClient(limits=httpx.Limits(max_connections=CONCURRENCY))

    async def fetch(headers: dict[str, str]) -> tuple[int, bytes]:
        response = await client.get(URL, headers=headers)
        return response.status_code, response.content

    return fetch, client.aclose


CLIENTS = {
    "aiohttp": make_aiohttp, "curl_cffi": make_curl_cffi, "pyreqwest": make_pyreqwest,
    "pyreqwest-headers": make_pyreqwest_simple, "rnet": make_rnet, "niquests": make_niquests,
    "pyqwest": make_pyqwest, "aiosonic": make_aiosonic, "httpx": make_httpx,
}


async def run(fetch: Fetch, headers: dict[str, str], expect: int) -> tuple[float, float, int]:
    semaphore = asyncio.Semaphore(CONCURRENCY)
    errors = 0

    async def one() -> None:
        nonlocal errors
        async with semaphore:
            status, body = await fetch(headers)
            if status != expect:
                errors += 1
            elif expect == 200:
                msgspec.json.decode(body)

    wall, cpu = time.perf_counter(), time.process_time()
    await asyncio.gather(*(one() for _ in range(REQUESTS)))
    return time.perf_counter() - wall, time.process_time() - cpu, errors


async def main() -> None:
    import aiohttp

    async with aiohttp.ClientSession() as session, session.get(URL) as response:
        etag = response.headers["ETag"]
    results: dict[str, dict[str, list[float]]] = {}
    names = [name for name in CLIENTS if len(sys.argv) < 3 or name in sys.argv[2].split(",")]
    for round_index in range(ROUNDS):
        order = names[round_index:] + names[:round_index]
        for name in order:
            try:
                fetch, close = await CLIENTS[name]()
                await run(fetch, {}, 200)  # warm the pool
                for mode, headers, expect in (("200", {}, 200), ("304", {"If-None-Match": etag}, 304)):
                    wall, cpu, errors = await run(fetch, headers, expect)
                    entry = results.setdefault(f"{name} {mode}", {"rps": [], "cpu_us": [], "errors": []})
                    entry["rps"].append(REQUESTS / wall)
                    entry["cpu_us"].append(cpu / REQUESTS * 1e6)
                    entry["errors"].append(errors)
                await close()
            except Exception as exc:  # noqa: BLE001 - report and keep comparing the others
                print(f"{name}: failed: {type(exc).__name__}: {exc}"[:200], flush=True)
    print(f"{'client':24} {'req/s (mean ± sd)':>20} {'CPU µs/req':>16} errors   (n={ROUNDS} rounds × {REQUESTS} requests, c={CONCURRENCY})")
    for key, entry in sorted(results.items(), key=lambda item: (item[0].split()[1], -statistics.fmean(item[1]["rps"]))):
        rps, cpu = entry["rps"], entry["cpu_us"]
        print(f"{key:24} {statistics.fmean(rps):10.0f} ± {statistics.pstdev(rps):5.0f}   {statistics.fmean(cpu):8.1f} ± {statistics.pstdev(cpu):4.1f}   {sum(entry['errors'])}")


if __name__ == "__main__":
    import uvloop

    uvloop.run(main()) if "--uvloop" in sys.argv else asyncio.run(main())
