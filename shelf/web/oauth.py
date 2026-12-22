"""Shelf-owned provider identity and opaque local sessions."""

from __future__ import annotations

import base64
import hashlib
import os
import tempfile
import re
import secrets
import time
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import unquote, urlencode, urlsplit

import msgspec
from litestar import Request
from litestar.datastructures import Cookie

from shelf import config
from shelf.db.database import database
from shelf.refresh.http import HTTPError, transport

SESSION_COOKIE = "shelf-auth"
STATE_AGE = 600
SESSION_AGE = 30 * 86400
TOKEN_PATTERN = re.compile(r"[A-Za-z0-9_-]{43}")


@dataclass(frozen=True)
class Provider:
    label: str
    authorize: str
    token: str
    profile: str
    scope: str = ""
    issuer: str = ""


PROVIDERS = {
    "github": Provider(
        "GitHub", "https://github.com/login/oauth/authorize",
        "https://github.com/login/oauth/access_token", "https://api.github.com/user",
    ),
    "discord": Provider(
        "Discord", "https://discord.com/oauth2/authorize",
        "https://discord.com/api/v10/oauth2/token", "https://discord.com/api/v10/users/@me",
        scope="identify", issuer="https://discord.com",
    ),
}


@dataclass(frozen=True)
class Identity:
    provider: str
    subject: str
    username: str
    name: str
    avatar: str

    @property
    def author_id(self) -> str:
        # Keep existing Discord favorites and reviews tied to the same Discord user ID.
        return self.subject if self.provider == "discord" else f"github:{self.subject}"


def origin() -> str:
    value = config.get("ORIGIN").rstrip("/")
    try:
        parts = urlsplit(value)
        if parts.scheme == "https" and parts.hostname and not (
            parts.username or parts.password or parts.path or parts.query or parts.fragment
        ):
            return value
    except ValueError:
        pass
    return ""


def environment_credentials(provider: str) -> tuple[str, str] | None:
    client_id = config.get(f"{provider.upper()}_OAUTH_CLIENT_ID")
    secret = config.get(f"{provider.upper()}_OAUTH_CLIENT_SECRET")
    return (client_id, secret) if client_id and secret else None


def configuration_directory() -> Path | None:
    directory = config.get("OAUTH_CONFIG_DIR")
    return Path(directory) if directory and origin() else None


def credentials(provider: str) -> tuple[str, str] | None:
    if provider not in PROVIDERS or not origin():
        return None
    if configured := environment_credentials(provider):
        return configured
    directory = configuration_directory()
    if directory is None:
        return None
    try:
        values = msgspec.json.decode((directory / f"{provider}.json").read_bytes(),
                                     type=tuple[str, str])
    except (OSError, msgspec.DecodeError):
        return None
    return values if all(values) else None


def save_credentials(provider: str, client_id: str, secret: str) -> None:
    directory = configuration_directory()
    if directory is None or provider not in PROVIDERS:
        raise ValueError("OAuth configuration is unavailable.")
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=directory, delete=False) as file:
        temporary = Path(file.name)
        try:
            file.write(msgspec.json.encode((client_id, secret)))
            file.flush()
            os.fsync(file.fileno())
            os.replace(temporary, directory / f"{provider}.json")
        finally:
            temporary.unlink(missing_ok=True)


def account_path() -> str:
    return f"{config.url_prefix()}/settings/account"


def return_path(value: str) -> str:
    decoded = unquote(value)
    prefix = config.url_prefix()
    if (
        len(value) > 1024 or not value.startswith("/")
        or decoded.startswith("//") or "\\" in decoded
        or any(ord(char) < 32 or ord(char) == 127 for char in decoded)
        or (prefix and decoded.split("?", 1)[0].split("#", 1)[0] != prefix
            and not decoded.startswith(prefix + "/"))
    ):
        return account_path()
    # Canonicalize only for validation. Preserve the actual query and fragment.
    if any(segment in (".", "..") for segment in decoded.split("?", 1)[0].split("#", 1)[0].split("/")):
        return account_path()
    return value


def login_path(provider: str = "", *, next_path: str = "") -> str:
    path = f"{config.url_prefix()}/auth" + (f"/{provider}/start" if provider else "")
    return path + ("?" + urlencode({"next": return_path(next_path)}) if next_path else "")


def callback_path(provider: str) -> str:
    return f"{config.url_prefix()}/auth/{provider}/callback"


def cookie(name: str, value: str, age: int, *, path: str | None = None) -> Cookie:
    return Cookie(name, value=value, path=path or config.url_prefix() or "/", max_age=age,
                  secure=True, httponly=True, samesite="lax")


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def challenge(value: str) -> str:
    return base64.urlsafe_b64encode(hashlib.sha256(value.encode()).digest()).decode().rstrip("=")


def state_cookie(provider: str) -> str:
    return f"shelf-auth-{provider}-state"


async def start_attempt(provider: str, next_path: str, library: int = 0) -> tuple[str, str, str]:
    state, nonce, verifier = (secrets.token_urlsafe(32) for _ in range(3))
    now = int(time.time())
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute("DELETE FROM oauth_attempts WHERE expires <= ?", (now,))
        await conn.execute("DELETE FROM oauth_claims WHERE expires <= ?", (now,))
        await conn.execute(
            "INSERT INTO oauth_attempts VALUES (?, ?, ?, ?, ?, ?)",
            (digest(state), digest(nonce), provider, verifier, next_path, now + STATE_AGE),
        )
        if library:
            await conn.execute("INSERT INTO oauth_claims VALUES (?, ?, ?)", (digest(state), library, now + STATE_AGE))
    return state, nonce, verifier


async def consume_attempt(provider: str, state: str, nonce: str) -> tuple[str, str, int] | None:
    """The attempt's verifier, destination and the repository to check (0 for a plain sign-in)."""
    if not TOKEN_PATTERN.fullmatch(state) or not TOKEN_PATTERN.fullmatch(nonce):
        return None
    async with database.suggestions_transaction(immediate=True) as conn:
        row = await conn.fetchone(
            "DELETE FROM oauth_attempts WHERE state = ? AND nonce = ? AND provider = ? "
            "AND expires > ? RETURNING verifier, destination",
            (digest(state), digest(nonce), provider, int(time.time())),
        )
        claim = await conn.fetchone(
            "DELETE FROM oauth_claims WHERE state = ? RETURNING library", (digest(state),),
        ) if row else None
    return (row[0], row[1], claim[0] if claim else 0) if row else None


async def repository_role(token: str, library: int) -> str | None:
    """"admin" or "maintain" when GitHub says the token's owner has it on this repository, "" when they
    don't, None when GitHub didn't answer. By id: a name can pass to someone else's repository."""
    try:
        response = await transport().send(
            "GET", f"https://api.github.com/repositories/{library}",
            headers={"Accept": "application/vnd.github+json", "User-Agent": "Shelf",
                     "Authorization": f"Bearer {token}"},
            timeout=10, redirects=False, limit=262144,
        )
        if response.status in (404, 451):
            return ""
        response.raise_for_status()
        repository = msgspec.json.decode(response.body, type=dict[str, object])
    except (HTTPError, msgspec.DecodeError):
        return None
    allowed = repository.get("permissions")
    if repository.get("id") != library or not isinstance(allowed, dict):
        return ""
    return next((role for role in ("admin", "maintain") if allowed.get(role) is True), "")


async def exchange(
    provider: str, code: str, verifier: str, client_id: str, secret: str, library: int = 0,
) -> tuple[Identity, str | None] | None:
    """Who signed in, and their role on `library` when the sign-in asked for one. The token ends here."""
    endpoints = PROVIDERS[provider]
    headers = {"Accept": "application/json", "User-Agent": "Shelf"}
    try:
        response = await transport().send(
            "POST", endpoints.token,
            headers={**headers, "Content-Type": "application/x-www-form-urlencoded"},
            content=urlencode({
                "client_id": client_id, "client_secret": secret,
                "grant_type": "authorization_code", "code": code,
                "redirect_uri": origin() + callback_path(provider), "code_verifier": verifier,
            }).encode(),
            timeout=10, redirects=False, limit=65536,
        )
        response.raise_for_status()
        token = msgspec.json.decode(response.body, type=dict[str, object]).get("access_token")
        if not isinstance(token, str) or not re.fullmatch(r"[A-Za-z0-9._~+/-]{1,2048}=*", token):
            return None
        response = await transport().send(
            "GET", endpoints.profile, headers={**headers, "Authorization": f"Bearer {token}"},
            timeout=10, redirects=False, limit=65536,
        )
        response.raise_for_status()
        profile = msgspec.json.decode(response.body, type=dict[str, object])
    except (HTTPError, msgspec.DecodeError):
        return None
    subject = profile.get("id")
    username = profile.get("login" if provider == "github" else "username")
    if not isinstance(username, str) or not username or len(username) > 100:
        return None
    if provider == "github":
        if type(subject) is not int or not 0 < subject <= 2**63 - 1:
            return None
        name = profile.get("name")
        avatar = f"https://avatars.githubusercontent.com/u/{subject}?s=96"
    else:
        if not isinstance(subject, str) or not re.fullmatch(r"[0-9]{15,22}", subject):
            return None
        name = profile.get("global_name")
        image = profile.get("avatar")
        if isinstance(image, str) and re.fullmatch(r"(?:a_)?[0-9a-f]{32}", image):
            avatar = f"https://cdn.discordapp.com/avatars/{subject}/{image}.png?size=96"
        else:
            avatar = f"https://cdn.discordapp.com/embed/avatars/{(int(subject) >> 22) % 6}.png"
    identity = Identity(provider, str(subject), username, name[:100] if isinstance(name, str) else "", avatar)
    return identity, await repository_role(token, library) if library and provider == "github" else ""


async def issue_session(request: Request, identity: Identity) -> str:
    token = secrets.token_urlsafe(32)
    now = int(time.time())
    async with database.suggestions_transaction(immediate=True) as conn:
        await conn.execute(
            "DELETE FROM oauth_sessions WHERE expires <= ? OR token = ?",
            (now, digest(request.cookies.get(SESSION_COOKIE, ""))),
        )
        await conn.execute(
            "INSERT INTO oauth_sessions VALUES (?, ?, ?, ?, ?, ?, ?)",
            (digest(token), identity.provider, identity.subject, identity.username,
             identity.name, identity.avatar, now + SESSION_AGE),
        )
    return token


async def current_identity(request: Request) -> Identity | None:
    if "shelf_identity" not in request.state:
        token = request.cookies.get(SESSION_COOKIE, "")
        identity = None
        if TOKEN_PATTERN.fullmatch(token):
            async with database.suggestions_connection() as conn:
                row = await conn.fetchone(
                    "SELECT provider, subject, username, name, avatar FROM oauth_sessions "
                    "WHERE token = ? AND expires > ?", (digest(token), int(time.time())),
                )
            if row:
                identity = Identity(*row)
        request.state.shelf_identity = identity
    return request.state.shelf_identity


async def revoke_session(request: Request) -> None:
    token = request.cookies.get(SESSION_COOKIE, "")
    if TOKEN_PATTERN.fullmatch(token):
        async with database.suggestions_transaction(immediate=True) as conn:
            await conn.execute("DELETE FROM oauth_sessions WHERE token = ?", (digest(token),))
