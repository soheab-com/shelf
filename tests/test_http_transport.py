"""The pyqwest transport against a tiny local server: buffering, size caps, 304s and errors."""

from __future__ import annotations

import asyncio

import pytest

from shelf.refresh.http import HTTPClient, HTTPError, PyqwestTransport

pytestmark = pytest.mark.no_database

BODY = b'{"name": "shelf"}'


async def serve(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    head = (await reader.readuntil(b"\r\n\r\n")).decode()
    path = head.split(" ", 2)[1]
    if "if-none-match: \"v1\"" in head.lower():
        writer.write(b'HTTP/1.1 304 Not Modified\r\nETag: "v1"\r\nContent-Length: 0\r\n\r\n')
    elif path == "/big":
        writer.write(b"HTTP/1.1 200 OK\r\nContent-Length: 100000\r\n\r\n" + b"x" * 100_000)
    else:
        writer.write(b'HTTP/1.1 200 OK\r\nETag: "v1"\r\nContent-Type: application/json\r\nContent-Length: '
                     + str(len(BODY)).encode() + b"\r\n\r\n" + BODY)
    await writer.drain()
    writer.close()


@pytest.fixture
async def base():
    server = await asyncio.start_server(serve, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    yield f"http://127.0.0.1:{port}"
    server.close()


async def test_buffered_json_and_conditional_requests(base):
    transport = PyqwestTransport()
    first = await transport.send("GET", base + "/repo", headers={}, timeout=5)
    assert first.status == 200 and await first.json() == {"name": "shelf"}
    assert first.headers.get("etag") == '"v1"'
    again = await transport.send("GET", base + "/repo", headers={"If-None-Match": '"v1"'}, timeout=5)
    assert again.status == 304 and again.body == b""


async def test_reads_stop_at_the_limit(base):
    async with HTTPClient(session=PyqwestTransport()) as http:
        assert len(await http.fetch_bytes(base + "/big", limit=1000) or b"") == 1000


async def test_connection_failures_become_http_errors():
    with pytest.raises(HTTPError):
        await PyqwestTransport().send("GET", "http://127.0.0.1:9/", headers={}, timeout=2)
