"""Home's shelf: books to start with, and the libraries a browser picks others from."""

import json
import re

import pytest
from litestar.testing import AsyncTestClient

from conftest import make_catalog, make_library
from shelf.catalog import store
from shelf.web.app import application


@pytest.fixture
async def client(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    await store.save(make_catalog([make_library(key) for key in range(1, 21)]))
    async with AsyncTestClient(application) as client:
        yield client


async def test_every_book_can_become_any_library_in_the_data(client) -> None:
    page = (await client.get("/")).text
    libraries = json.loads(re.search(r"data-home-repositories>(.*?)</script>", page, re.S)[1])
    assert page.count('class="book"') == min(14, len(libraries)) > 0
    assert all({"name", "href", "language", "stars"} <= library.keys() for library in libraries)


async def test_a_link_with_a_design_still_opens_home():
    async with AsyncTestClient(application) as client:
        assert 'data-place="home"' in (await client.get("/?theme=server")).text
        assert 'data-place="home"' not in (await client.get("/?theme=server&kind=wrapper")).text
