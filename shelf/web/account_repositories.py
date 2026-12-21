"""Private, separately opt-in comparison and recently viewed lists."""

import json
import secrets
from typing import Literal

import msgspec
from litestar import Request
from litestar.exceptions import HTTPException, NotAuthorizedException, ValidationException

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web import preferences


class Change(msgspec.Struct, forbid_unknown_fields=True):
    kind: Literal["comparison", "recent"]
    action: Literal["enable", "disable", "clear", "update"]
    version: str
    repositories: list[str] = msgspec.field(default_factory=list)


async def change(request: Request, data: Change) -> None:
    account = await preferences.account_key(request)
    if not account:
        raise NotAuthorizedException()
    recent = data.kind == "recent"
    names = data.repositories
    if (recent and len(names) != int(data.action == "update")) or len(names) > 4:
        raise ValidationException(detail="Invalid repository count")
    if names and data.action in ("clear", "disable"):
        raise ValidationException(detail="Unexpected repositories")
    ids = []
    if names:
        catalog = await snapshot()
        excluded = set(catalog.excluded)
        public = {lib.repository.casefold(): key for key, lib in catalog.libraries.items() if key not in excluded}
        ids = list(dict.fromkeys(public[name.casefold()] for name in names if name.casefold() in public))
        if data.action == "update" and len(ids) != len(names):
            raise ValidationException(detail="Expected distinct public repositories")

    async with database.suggestions_transaction(immediate=True) as conn:
        key = (account, data.kind)
        row = await conn.fetchone(
            "SELECT version, repositories FROM account_repositories WHERE account = ? AND kind = ?", key,
        )
        version = row["version"] if row else preferences.disabled_version(account)
        if data.version != version or (data.action == "enable") != (row is None):
            raise HTTPException(status_code=409, detail="Reload to see current activity settings.")
        if data.action == "disable":
            await conn.execute("DELETE FROM account_repositories WHERE account = ? AND kind = ?", key)
            return
        if data.action == "update":
            if recent:
                ids = (ids + [item for item in json.loads(row["repositories"]) if item != ids[0]])[:10]
        else:
            # Clearing also invalidates pending writes from tabs opened before the clear.
            version = secrets.token_urlsafe(24)
        await conn.execute(
            "INSERT INTO account_repositories(account, kind, version, repositories) VALUES (?, ?, ?, ?) "
            "ON CONFLICT(account, kind) DO UPDATE SET version = excluded.version, repositories = excluded.repositories",
            (*key, version, json.dumps(ids)),
        )
