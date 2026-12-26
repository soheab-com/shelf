import pytest

from types import SimpleNamespace

from shelf.web.controllers.common import is_owner

pytestmark = pytest.mark.no_database


def connection(headers: dict[str, str], host: str) -> SimpleNamespace:
    return SimpleNamespace(scope={
        "headers": [(name.lower().encode(), value.encode()) for name, value in headers.items()],
        "client": (host, 80),
    })


def test_owner_header_from_caddy_counts_whatever_the_forwarded_client() -> None:
    assert is_owner(connection({"X-Shelf-Owner": "1"}, "203.0.113.9"))


def test_no_owner_header_is_not_the_owner() -> None:
    assert not is_owner(connection({}, "127.0.0.1"))
    assert not is_owner(connection({"X-Shelf-Owner": "0"}, "127.0.0.1"))
