"""Compression for large stored blobs (cached GitHub responses, Discord feature data).

Packed data starts with b"z1". Anything else is returned unchanged, so rows written before
compression keep working until they're rewritten.
"""

from __future__ import annotations

import zlib

MARK = b"z1"


def compress(data: bytes) -> bytes:
    return MARK + zlib.compress(data, 6)


def decompress(data: bytes) -> bytes:
    if data[:2] == MARK:
        return zlib.decompress(data[2:])
    return data
