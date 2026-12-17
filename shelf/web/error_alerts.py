"""Batch Shelf's application errors into Discord alerts."""

from __future__ import annotations

import asyncio
import logging
import re
from collections import Counter
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from shelf import config
from shelf.web import events

BATCH_SECONDS = 30
MAX_ERRORS = 5
MAX_TRACE_LENGTH = 1100


class DiscordErrors(logging.Handler):
    def __init__(self, loop: asyncio.AbstractEventLoop, mention_id: str) -> None:
        super().__init__(logging.ERROR)
        self.loop = loop
        self.mention_id = mention_id
        self.pending: Counter[str] = Counter()
        self.omitted = 0
        self.stopping = asyncio.Event()

    def emit(self, record: logging.LogRecord) -> None:
        try:
            self.loop.call_soon_threadsafe(self.queue, self.format(record))
        except Exception:
            self.handleError(record)

    def queue(self, detail: str) -> None:
        for secret in (config.github_token(), config.get("DISCORD_WEBHOOK_URL"),
                       config.get("DISCORD_BOT_TOKEN")):
            if secret:
                detail = detail.replace(secret, "[redacted]")
        if len(detail) > MAX_TRACE_LENGTH:
            detail = detail[:650] + "\n[…]\n" + detail[-440:]
        if detail in self.pending or len(self.pending) < MAX_ERRORS:
            self.pending[detail] += 1
        else:
            self.omitted += 1

    async def send_pending(self) -> None:
        if not self.pending:
            return
        pending, self.pending = self.pending, Counter()
        omitted, self.omitted = self.omitted, 0
        count = sum(pending.values()) + omitted
        summary = f"### 🚨 {count} application error{'s' * (count != 1)}\n-# {events.stamp()}"
        if omitted:
            summary += f" · {omitted} more in the service journal"
        blocks = [
            events.text(
                (f"**×{occurrences}**\n" if occurrences > 1 else "")
                + "\x60\x60\x60py\n" + detail.replace("\x60\x60\x60", "\x60 \x60 \x60") + "\n\x60\x60\x60"
            )
            for detail, occurrences in pending.items()
        ]
        # One container per error, so long traces split over messages instead of passing the text limit.
        containers = [events.container(events.RED, events.text(summary), blocks[0])]
        containers += [events.container(events.RED, block) for block in blocks[1:]]
        await events.send(containers, mention=self.mention_id)

    async def run(self) -> None:
        while not self.stopping.is_set():
            try:
                await asyncio.wait_for(self.stopping.wait(), timeout=BATCH_SECONDS)
            except TimeoutError:
                await self.send_pending()
        await self.send_pending()


@asynccontextmanager
async def lifespan(_: object) -> AsyncIterator[None]:
    mention_id = config.get("DISCORD_ERROR_MENTION_ID")
    if not config.get("DISCORD_WEBHOOK_URL") or not re.fullmatch(r"[0-9]{17,20}", mention_id):
        yield
        return

    logger = logging.getLogger("shelf")
    handler = DiscordErrors(asyncio.get_running_loop(), mention_id)
    handler.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
    logger.addHandler(handler)
    task = asyncio.create_task(handler.run())
    try:
        yield
    finally:
        logger.removeHandler(handler)
        handler.close()
        # Let queued records reach the handler and finish the current send before the final flush.
        await asyncio.sleep(0)
        handler.stopping.set()
        await task
