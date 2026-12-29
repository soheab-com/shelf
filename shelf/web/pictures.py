"""Pictures that visitors send along with feedback.

Nobody has to sign in for it, so a file is never kept as it came: it is drawn again as WebP, which also drops where and
with what it was made. Only the owner can open them, and they are deleted after `KEEP_DAYS`.
"""

from __future__ import annotations

import asyncio
import io
import warnings
from datetime import UTC, datetime, timedelta

from PIL import Image, ImageOps

from shelf.db.database import database

LIMIT = 3
KEEP_DAYS = 90
MAX_BYTES = 6_000_000
MAX_PIXELS = 40_000_000
SIDE = 1800
FORMATS = ("PNG", "JPEG", "WEBP", "GIF")
# All of them together. When it is full the words still arrive.
MAX_STORED = 200_000_000
# Reading a large picture takes memory, so they wait for each other.
_one = asyncio.Semaphore(1)


def _redraw(data: bytes) -> bytes:
    with warnings.catch_warnings():
        warnings.simplefilter("error", Image.DecompressionBombWarning)
        with Image.open(io.BytesIO(data), formats=FORMATS) as sent:
            if sent.width * sent.height > MAX_PIXELS:
                raise ValueError("The picture is too large.")
            picture = ImageOps.exif_transpose(sent).convert("RGB")
    picture.thumbnail((SIDE, SIDE))
    # Only the pixels go on.
    clean = Image.new("RGB", picture.size)
    clean.paste(picture)
    out = io.BytesIO()
    clean.save(out, "WEBP", quality=82)
    return out.getvalue()


async def redraw(data: bytes) -> bytes:
    """Raises ValueError when it isn't a picture that Shelf takes."""
    if not data or len(data) > MAX_BYTES:
        raise ValueError("The picture is too large.")
    async with _one:
        try:
            return await asyncio.to_thread(_redraw, data)
        except (OSError, SyntaxError, EOFError, Image.DecompressionBombError, Image.DecompressionBombWarning) as exc:
            raise ValueError("This isn’t a picture.") from exc


async def save(feedback_id: int, pictures: list[bytes]) -> None:
    async with database.suggestions_transaction(immediate=True) as conn:
        stored = (await conn.fetchone("SELECT coalesce(sum(length(data)), 0) FROM feedback_pictures"))[0]
        if stored + sum(map(len, pictures)) <= MAX_STORED:
            await conn.executemany("INSERT INTO feedback_pictures (feedback_id, data) VALUES (?, ?)", [(feedback_id, data) for data in pictures])


async def delete_old() -> None:
    old = (datetime.now(UTC) - timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
    async with database.suggestions_transaction() as conn:
        await conn.execute("DELETE FROM feedback_pictures WHERE created_at < ?", (old,))


async def load(picture_id: int) -> bytes | None:
    async with database.suggestions_connection() as conn:
        row = await conn.fetchone("SELECT data FROM feedback_pictures WHERE id = ?", (picture_id,))
    return bytes(row[0]) if row else None
