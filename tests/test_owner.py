from types import SimpleNamespace

from shelf.web.controllers.common import is_owner


def connection(headers: dict[str, str], host: str) -> SimpleNamespace:
    return SimpleNamespace(headers=headers, client=SimpleNamespace(host=host))


def test_owner_header_from_caddy_counts_whatever_the_forwarded_client() -> None:
    assert is_owner(connection({"X-Shelf-Owner": "1"}, "203.0.113.9"))


def test_no_owner_header_is_not_the_owner() -> None:
    assert not is_owner(connection({}, "127.0.0.1"))
    assert not is_owner(connection({"X-Shelf-Owner": "0"}, "127.0.0.1"))
