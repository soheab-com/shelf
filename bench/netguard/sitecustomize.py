"""Loaded only by benchmark servers (PYTHONPATH=bench/netguard). Refuses every connection that
isn't to loopback, so a bench run can never reach GitHub, Discord, webhooks or soheab.com."""

import socket

_connect = socket.socket.connect
_connect_ex = socket.socket.connect_ex
_LOOPBACK = ("127.", "::1", "localhost")


def _allowed(address: object) -> bool:
    if isinstance(address, tuple) and address and isinstance(address[0], str):
        return address[0].startswith(_LOOPBACK)
    return True  # unix sockets


def connect(self, address):  # type: ignore[no-untyped-def]
    if not _allowed(address):
        raise ConnectionRefusedError(f"bench netguard blocked {address!r}")
    return _connect(self, address)


def connect_ex(self, address):  # type: ignore[no-untyped-def]
    if not _allowed(address):
        return 111
    return _connect_ex(self, address)


socket.socket.connect = connect  # type: ignore[method-assign]
socket.socket.connect_ex = connect_ex  # type: ignore[method-assign]
