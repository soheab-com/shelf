"""Queue changes from an optional GitHub App for the regular refresh worker."""

from datetime import UTC, datetime, timedelta

from shelf.db.database import database

DEBOUNCE = timedelta(minutes=2)


async def queue_delivery(repository_id: int, delivery: str, now: datetime | None = None) -> None:
    now = now or datetime.now(UTC)
    async with database.catalog_transaction(immediate=True) as conn:
        eligible = await conn.fetchone(
            "SELECT 1 FROM repositories WHERE id = ? "
            "AND NOT EXISTS (SELECT 1 FROM exclusions WHERE repository_id = ?)",
            (repository_id, repository_id),
        )
        if eligible is None:
            return

        await conn.execute(
            "DELETE FROM github_webhook_deliveries WHERE received < ?",
            ((now - timedelta(days=7)).isoformat(),),
        )
        await conn.execute(
            "INSERT INTO github_webhook_deliveries VALUES (?, ?) ON CONFLICT DO NOTHING",
            (delivery, now.isoformat()),
        )
        if not (await conn.fetchone("SELECT changes()"))[0]:
            return
        await conn.execute(
            "INSERT INTO github_webhook_queue VALUES (?, ?, ?) "
            "ON CONFLICT(repository_id) DO UPDATE SET "
            "received = max(github_webhook_queue.received, excluded.received)",
            (repository_id, now.isoformat(), (now + DEBOUNCE).isoformat()),
        )


async def pending_kinds(now: str) -> set[str]:
    async with database.catalog_connection() as conn:
        rows = await conn.fetchall(
            "SELECT DISTINCT s.kind FROM github_webhook_queue AS q "
            "JOIN refresh_state AS s USING (repository_id) "
            "JOIN repositories AS r ON r.id = q.repository_id "
            "WHERE q.ready <= ? AND s.interval_hours IS NOT NULL "
            "AND (s.postponed_until IS NULL OR s.postponed_until <= ?) "
            "AND NOT EXISTS (SELECT 1 FROM exclusions AS e WHERE e.repository_id = q.repository_id)",
            (now, now),
        )
    return {row[0] for row in rows}
