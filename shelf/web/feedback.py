"""Discord identity and posts for the isolated feedback preview."""

from __future__ import annotations

import asyncio
import base64
import hashlib
import hmac
import logging
import re
import secrets
import sqlite3
import time
import unicodedata
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from html import escape
from pathlib import Path
from typing import Any
from urllib.parse import urlencode, urlsplit

import asqlite
import msgspec
from async_utils.task_cache import lrutaskcache
from litestar import Request, get, post
from litestar.connection import ASGIConnection
from litestar.datastructures import Cookie
from litestar.exceptions import (
    HTTPException,
    NotFoundException,
    PermissionDeniedException,
    ValidationException,
)
from litestar.handlers import BaseRouteHandler
from litestar.params import FromQuery
from litestar.response import Redirect, Response

from shelf import config
from shelf.db.database import CATALOG, _init_connection, load_schema_sections
from shelf.db.database import database as catalog_database
from shelf.refresh.http import HTTPError, transport
from shelf.web.addresses import library_path
from shelf.web import assets, events, oauth

PAGE = config.url_prefix()
ROOT = PAGE + "/feedback"
SESSION_COOKIE = "catalog-feedback-session"
STATE_COOKIE = "catalog-feedback-state"
BRIDGE_COOKIE = "catalog-preview-handoff"
# Where visitors see the catalog (shelf.soheab.com), and where soheab.com's Discord sign-in lives.
MAIN_ORIGIN = config.get("ORIGIN", "https://soheab.com").rstrip("/")
SIGN_IN_ORIGIN = "https://soheab.com"
# soheab.com redirects its old catalog paths here, so a sign-in can come back through them.
LEGACY_PREFIX = "/discord/libraries" if not PAGE else ""
log = logging.getLogger(__name__)
PRODUCTION = config.flag("REVIEWS")
# A preview borrows soheab.com's sign-in, which can only be asked on soheab.com itself.
BRIDGE_ORIGIN = MAIN_ORIGIN if PRODUCTION else SIGN_IN_ORIGIN
BRIDGE = ROOT + "/connect" if PRODUCTION else "/discord/oauth2/catalog-preview"
STATE_AGE = 600
STATE_PATTERN = r"[A-Za-z0-9_-]{43}"
SESSION_AGE = 7 * 86400
KINDS = {"review": "reviews"}
# A preview's sign-in that isn't for a review.
ACCOUNT = "account"
SAMPLE_REVIEWS = (
    ("Alex", 4.5, "The examples got me through my first bot without much guesswork.", 8),
    ("Robin", 3.0, "Easy to get started. I had to read the source for some advanced options.", 3),
    ("Sam", 5.0, "The API was easy to navigate, especially when adding new commands.", 12),
)
HEADERS = {"Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer"}
DAILY_REVIEW_LIMIT = 2
MESSAGES = {
    "active-limit": "You already have a review for this repository. Delete it before posting another.",
    "daily-limit": "You’ve reached the limit of two new reviews per day for this repository. Try again after midnight UTC.",
    "edit-limit": "This review has already been edited once.",
    "edited": "Review updated.",
    "unchanged": "Change the rating or text before saving.",
    "confirm-samples": "Confirm that you want to remove the sample reviews.",
    "samples": "Sample reviews added.",
    "samples-cleared": "Sample reviews removed.",
    "no-post": "You don’t have a post to delete here.",
    "duplicate": "You already posted here. Delete your existing post before posting another.",
    "closed": "Posting is only available for active repositories.",
    "confirm": "Confirm that you want to post with your Discord identity visible.",
    "confirm-delete": "Confirm that you want to delete your post.",
    "invalid": "Enter between 1 and 2,000 characters and choose a valid rating for a review.",
    "profanity": "Please remove profanity before posting.",
}
BLOCKED_WORDS = frozenset({
    "asshole", "assholes", "bastard", "bastards", "bitch", "bitches", "bitching",
    "bullshit", "cunt", "cunts", "fuck", "fucked", "fucker", "fuckers", "fucking", "fucks",
    "motherfucker", "motherfuckers", "motherfucking", "shit", "shits", "shitting", "shitty",
})


def enabled() -> bool:
    return PRODUCTION or config.flag("FEEDBACK_PREVIEW")


def sign_in_url(next_path: str) -> str:
    if oauth.credentials("discord"):
        return oauth.login_path("discord", next_path=next_path)
    return legacy_sign_in_url(next_path)


def legacy_sign_in_url(next_path: str) -> str:
    return SIGN_IN_ORIGIN + "/discord/oauth2/login?" + urlencode({"next": LEGACY_PREFIX + next_path})


async def reviews_enabled(connection: ASGIConnection) -> bool:
    if "reviews_enabled" not in connection.state:
        connection.state.reviews_enabled = (
            enabled() and await catalog_database.reviews_enabled()
        )
    return connection.state.reviews_enabled


async def switches(connection: ASGIConnection) -> dict[str, bool]:
    """Favorites and site reviews on or off for everyone, as set on Admin → Tools."""
    if "site_switches" not in connection.state:
        connection.state.site_switches = await catalog_database.site_switches()
    return connection.state.site_switches


async def require_favorites(connection: ASGIConnection, _: BaseRouteHandler) -> None:
    if not (await switches(connection))["favorites_enabled"]:
        raise NotFoundException()


async def require_site_reviews(connection: ASGIConnection, _: BaseRouteHandler) -> None:
    if not (await switches(connection))["site_reviews_enabled"]:
        raise NotFoundException()


async def require_reviews(connection: ASGIConnection, _: BaseRouteHandler) -> None:
    if not await reviews_enabled(connection):
        raise NotFoundException()


async def require_sign_in(connection: ASGIConnection, handler: BaseRouteHandler) -> None:
    """A preview signs people in this way also while reviews are off."""
    if PRODUCTION or not enabled():
        await require_reviews(connection, handler)


def preview_origin() -> str:
    origin = MAIN_ORIGIN if PRODUCTION else config.get("FEEDBACK_ORIGIN").rstrip("/")
    parsed = urlsplit(origin)
    if parsed.scheme == "https" and parsed.hostname and not (parsed.path or parsed.query or parsed.fragment or parsed.username):
        return origin
    return ""


# Bumped whenever posts, votes or edits change, so cached review scores know to reload.
_reviews_revision = 0
_REVIEWS_SCHEMA = load_schema_sections()["reviews"]
_pool: asqlite.Pool | None = None
_pool_loop: asyncio.AbstractEventLoop | None = None
_pool_path: Path | None = None
_pool_locks: dict[int, asyncio.Lock] = {}


def reviews_revision() -> int:
    return _reviews_revision


def _reviews_path() -> Path:
    return CATALOG.with_name("reviews.sqlite3" if PRODUCTION else "feedback-preview.sqlite3")


def _pool_lock() -> asyncio.Lock:
    loop_id = id(asyncio.get_running_loop())
    lock = _pool_locks.get(loop_id)
    if lock is None:
        lock = asyncio.Lock()
        _pool_locks[loop_id] = lock
    return lock


async def _ensure_pool() -> asqlite.Pool:
    global _pool, _pool_loop, _pool_path
    loop = asyncio.get_running_loop()
    path = _reviews_path()
    if _pool is not None and _pool_loop is loop and _pool_path == path:
        return _pool
    async with _pool_lock():
        if _pool is not None and _pool_loop is loop and _pool_path == path:
            return _pool
        if _pool is not None and _pool_loop is loop:
            await _pool.close()
        path.parent.mkdir(parents=True, exist_ok=True)
        pool = await asqlite.create_pool(str(path), size=2, init=_init_connection)
        async with pool.acquire() as conn:
            await conn.executescript(_REVIEWS_SCHEMA)
        _pool = pool
        _pool_loop = loop
        _pool_path = path
        return pool


async def open_pool() -> None:
    """Initialize the reviews connection pool and ensure its schema exists."""
    await _ensure_pool()


async def close_pool() -> None:
    """Gracefully close the reviews connection pool on application shutdown."""
    global _pool, _pool_loop, _pool_path
    loop = asyncio.get_running_loop()
    pool, pool_loop, _pool, _pool_loop, _pool_path = _pool, _pool_loop, None, None, None
    if pool is not None and pool_loop is loop:
        try:
            async with pool.acquire() as conn:
                await conn.execute("PRAGMA optimize")
        except Exception:
            pass
        await pool.close()


@asynccontextmanager
async def reviews_connection() -> AsyncGenerator[asqlite.ProxiedConnection]:
    pool = await _ensure_pool()
    async with pool.acquire() as conn:
        yield conn


@asynccontextmanager
async def reviews_transaction(
    *, immediate: bool = False, reviews: bool = False
) -> AsyncGenerator[asqlite.ProxiedConnection]:
    """A reviews-database transaction. Pass `reviews=True` where posts, votes or edits change."""
    global _reviews_revision
    async with reviews_connection() as conn:
        before = 0
        if reviews:
            row = await conn.fetchone("SELECT total_changes()")
            before = row[0] if row else 0
        if immediate:
            await conn.execute("BEGIN IMMEDIATE")
            try:
                yield conn
            except BaseException:
                await conn.rollback()
                raise
            else:
                await conn.commit()
        else:
            async with conn.transaction():
                yield conn
        if reviews:
            row = await conn.fetchone("SELECT total_changes()")
            after = row[0] if row else 0
            if after > before:
                _reviews_revision += 1


async def health_inputs(
    include_views: bool, include_reviews: bool
) -> tuple[dict[int, int], dict[int, tuple[int, float]]]:
    cutoff = (datetime.now(UTC).date() - timedelta(days=29)).isoformat()
    async with reviews_connection() as db:
        views = (
            {
                row[0]: row[1]
                for row in await db.fetchall(
                    "SELECT library, SUM(total) FROM library_views WHERE day >= ? GROUP BY library",
                    (cutoff,),
                )
            }
            if include_views
            else {}
        )
        reviews = (
            {
                row[0]: (row[1], row[2])
                for row in await db.fetchall(
                    """
                    SELECT library, COUNT(rating), AVG(rating) FROM posts
                    WHERE kind = 'review' AND author_id NOT GLOB 'sample-*' AND rating BETWEEN 0.5 AND 5
                      AND NOT EXISTS(SELECT 1 FROM review_hidden h WHERE h.library = posts.library
                                     AND h.author_id = posts.author_id)
                    GROUP BY library
                    """
                )
            }
            if include_reviews
            else {}
        )
    return views, reviews


async def queue_if_on_demand(library: int) -> None:
    """In on-demand mode, a view of a repo older than its kind's shortest interval queues a refresh.
    The page itself never waits; the runner picks it up when it next processes due repositories."""
    from shelf.db.database import database as catalog_db
    from shelf.refresh import refresher

    try:
        async with catalog_db.catalog_connection() as conn:
            rows = dict(
                await conn.fetchall(
                    "SELECT key, value FROM scan_state WHERE key IN ('refresh_mode', 'intervals')"
                )
            )
        if rows.get("refresh_mode") != "on_demand":
            return
        state = await refresher.get(library)
        if state is None or state.interval_hours is None:
            return
        intervals = msgspec.json.decode(rows.get("intervals") or "{}", type=dict[str, list[float]])
        shortest = (intervals.get(state.kind) or [6])[0]
        last = datetime.fromisoformat(state.last_refreshed) if state.last_refreshed else None
        if last is None or datetime.now(UTC) - last > timedelta(hours=shortest):
            await refresher.queue_now(library)
    except Exception:
        log.exception("Could not queue an on-demand refresh")


async def increment_library_views(library: int) -> None:
    today = datetime.now(UTC).date()
    async with reviews_transaction(immediate=True) as db:
        await db.execute("DELETE FROM library_views WHERE day < ?", ((today - timedelta(days=29)).isoformat(),))
        await db.execute("""
            INSERT INTO library_views VALUES (?, ?, 1)
            ON CONFLICT(day, library) DO UPDATE SET total = total + 1
        """, (today.isoformat(), library))


@post(ROOT + "/view/{library:int}")
async def record_view(request: Request, library: int) -> Response[None]:
    origin = preview_origin()
    if not enabled() or not origin or request.headers.get("origin") != origin:
        raise NotFoundException()
    if request.cookies.get("catalog-health-views") != "off":
        await checked_library(library, "review")
        await increment_library_views(library)
        await queue_if_on_demand(library)
    return Response(None, status_code=204, headers=HEADERS)


async def session_user(db: asqlite.ProxiedConnection, request: Request) -> sqlite3.Row | dict[str, str] | None:
    if identity := await oauth.current_identity(request):
        return {
            "author_id": identity.author_id,
            "username": identity.username,
            "global_name": identity.name,
            "avatar": identity.avatar,
            "csrf": oauth.challenge("review:" + request.cookies[oauth.SESSION_COOKIE]),
        }
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        return None
    return await db.fetchone(
        "SELECT * FROM sessions WHERE token = ? AND expires > ?", (token, int(time.time())),
    )


def destination(library: int, kind: str, result: str = "") -> str:
    query: dict[str, str] = {}
    if result:
        query["feedback_result"] = result
    path = oauth.account_path() if kind == ACCOUNT else library_path(PAGE, library, KINDS[kind])
    return f"{path}?{urlencode(query)}" if query else path


class ReviewLibrary(msgspec.Struct):
    archived: bool = False


async def checked_library(library: int, kind: str) -> bool:
    if not enabled() or kind not in KINDS:
        raise NotFoundException()
    async with catalog_database.catalog_connection() as conn:
        row = await conn.fetchone("""
            SELECT metadata FROM repositories
            WHERE id = ? AND NOT EXISTS (
                SELECT 1 FROM exclusions WHERE repository_id = repositories.id
            )
        """, (library,))
    if row is None:
        raise NotFoundException()
    return not msgspec.json.decode(row[0], type=ReviewLibrary).archived


def contains_profanity(text: str) -> bool:
    normalized = "".join(
        letter for letter in unicodedata.normalize("NFKC", text) if unicodedata.category(letter) != "Cf"
    ).casefold()
    return bool(BLOCKED_WORDS.intersection(re.findall(r"[^\W_]+", normalized)))


async def reviews_used(db: asqlite.ProxiedConnection, library: int, author: str, day: str) -> int:
    usage = await db.fetchone(
        "SELECT total FROM repository_review_daily_usage WHERE day = ? AND library = ? AND author_id = ?",
        (day, library, author),
    )
    if usage:
        return usage["total"]
    row = await db.fetchone(
        "SELECT COUNT(*) FROM posts WHERE library = ? AND kind = 'review' AND author_id = ? AND substr(posted, 1, 10) = ?",
        (library, author, day),
    )
    return row[0] if row else 0


async def moderation(library: int) -> list[dict[str, Any]]:
    """Every review of a repository, hidden ones too, for the people who manage its page."""
    async with reviews_connection() as db:
        rows = await db.fetchall("""
            SELECT posts.*, EXISTS(SELECT 1 FROM review_hidden h WHERE h.library = posts.library
                                   AND h.author_id = posts.author_id) AS hidden
            FROM posts WHERE library = ? AND kind = 'review' ORDER BY posted DESC, author_id
        """, (library,))
    return [dict(row) for row in rows]


async def set_review_hidden(library: int, author: str, hidden: bool) -> str | None:
    """Hide a review or show it again. Returns its author's name, or None without such a review."""
    async with reviews_transaction(immediate=True, reviews=True) as db:
        post = await db.fetchone(
            "SELECT username FROM posts WHERE library = ? AND kind = 'review' AND author_id = ?", (library, author),
        )
        if post is None:
            return None
        await db.execute(
            "INSERT OR IGNORE INTO review_hidden VALUES (?, ?)" if hidden
            else "DELETE FROM review_hidden WHERE library = ? AND author_id = ?", (library, author),
        )
    return post["username"]


async def view(request: Request, library: int, kind: str) -> dict[str, Any]:
    order = "popular" if request.query_params.get("review_sort") == "popular" else "latest"
    async with reviews_connection() as db:
        user = await session_user(db, request)
        post_rows = await db.fetchall("""
            SELECT posts.*, substr(posts.author_id, 1, 7) = 'sample-' AS sample,
                   EXISTS(SELECT 1 FROM review_edits e WHERE e.library = posts.library
                          AND e.author_id = posts.author_id) AS edited,
                   EXISTS(SELECT 1 FROM review_hidden h WHERE h.library = posts.library
                          AND h.author_id = posts.author_id) AS hidden,
                   COALESCE(v.likes, 0) AS likes, COALESCE(v.dislikes, 0) AS dislikes,
                   COALESCE(v.my_vote, 0) AS my_vote
            FROM posts LEFT JOIN (
                SELECT author_id, SUM(value = 1) AS likes, SUM(value = -1) AS dislikes,
                       MAX(CASE WHEN voter_id = ? THEN value END) AS my_vote
                FROM review_votes WHERE library = ? GROUP BY author_id
            ) v USING (author_id)
            WHERE posts.library = ? AND kind = ?
            ORDER BY posted DESC, posts.author_id
        """, (user["author_id"] if user else "", library, library, kind))
        every = [dict(row) for row in post_rows]
        posts = [post for post in every if not post["hidden"]]
        own = next((post for post in every if user and post["author_id"] == user["author_id"]), None)
        at_limit = bool(
            user
            and await reviews_used(db, library, user["author_id"], datetime.now(UTC).date().isoformat())
            >= DAILY_REVIEW_LIMIT
        )
    popular = sorted(posts, key=lambda item: (item["likes"], -item["dislikes"]), reverse=True)
    featured = posts[:1] + [item for item in popular if item["likes"] > item["dislikes"] and item not in posts[:1]][:1]
    origin = preview_origin()
    login_url = origin + ROOT + "/login?" + urlencode({"library": library, "kind": kind}) if origin else ""
    native_login_url = (
        oauth.login_path(next_path=destination(library, kind))
        if any(oauth.credentials(provider) for provider in oauth.PROVIDERS) else ""
    )
    result = request.query_params.get("feedback_result", "")
    # People still see their own hidden review, to change or delete it.
    own_hidden = [own] if own and own["hidden"] else []
    return {
        "result": result, "posts": own_hidden + (popular if order == "popular" else posts),
        "count": len(posts), "hidden_count": len(every) - len(posts),
        "order": order, "featured": featured, "latest": posts[:2], "popular": popular[:2], "user": dict(user) if user else None, "login_url": login_url,
        "own_post": own, "at_limit": at_limit, "native_login_url": native_login_url,
        "average": sum(post["rating"] for post in posts) / len(posts) if posts and kind == "review" else None,
        "message": MESSAGES.get(result, ""),
        "has_samples": any(post["sample"] for post in every),
        "action": ROOT + "/post",
    }


async def main_site_identity(session: str) -> tuple[str, str, str, str] | None:
    """The Discord account behind a soheab.com sign-in session, or None when signed out."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{15,128}", session):
        return None
    return await _identity(session)


async def discord_identity(request: Request) -> tuple[str, str, str, str] | None:
    if identity := await oauth.current_identity(request):
        if identity.provider == "discord":
            return identity.subject, identity.username, identity.name, identity.avatar
        return None
    if not PRODUCTION and enabled():
        # A preview has an address of its own, so its visitors come back from soheab.com with a session here.
        async with reviews_connection() as db:
            user = await session_user(db, request)
        return (user["author_id"], user["username"], user["global_name"] or "", user["avatar"]) if user else None
    return await main_site_identity(request.cookies.get("session_id", ""))


async def page_identity(request: Request) -> tuple[tuple[str, str, str, str] | None, bool]:
    """Resolve a page visitor and report an unavailable sign-in service separately."""
    try:
        return await discord_identity(request), False
    except HTTPException as error:
        if error.status_code != 503:
            raise
        return None, True


# Pages, favorites and forms often ask about the same session at once or a moment apart; one
# lookup answers them all for 30 seconds. A sign-out on soheab.com shows here within that time.
@lrutaskcache(ttl=30, maxsize=512, evict_on_exception=True)
async def _identity(session: str) -> tuple[str, str, str, str] | None:
    try:
        response = await transport().send(
            "GET", "http://127.0.0.1:8000/discord/oauth2/auth-status",
            headers={"Host": "soheab.com", "X-Forwarded-Proto": "https", "Cookie": f"session_id={session}"},
            redirects=False, timeout=8,
        )
        response.raise_for_status()
        profile = msgspec.json.decode(response.body)
    except (HTTPError, msgspec.DecodeError):
        raise HTTPException(status_code=503, detail="The main-site sign-in check is unavailable.") from None
    current = profile.get("current")
    if not profile.get("authenticated") or not isinstance(current, dict):
        return None
    author_id, username = current.get("id"), current.get("username")
    if not isinstance(author_id, str) or not re.fullmatch(r"[0-9]{15,22}", author_id) or not isinstance(username, str) or not username:
        return None
    name = current.get("global_name")
    avatar = current.get("avatar")
    if isinstance(avatar, str) and re.fullmatch(r"(?:a_)?[0-9a-f]{32}", avatar):
        avatar_url = f"https://cdn.discordapp.com/avatars/{author_id}/{avatar}.png?size=96"
    else:
        avatar_url = f"https://cdn.discordapp.com/embed/avatars/{(int(author_id) >> 22) % 6}.png"
    return author_id, username, name if isinstance(name, str) else "", avatar_url


def valid_state(state: str) -> bool:
    return bool(re.fullmatch(STATE_PATTERN, state))


def bridge_request(request: Request) -> str:
    origin = preview_origin()
    if not enabled() or not origin or request.url.scheme != "https" or request.url.hostname != "soheab.com":
        raise NotFoundException()
    return origin


BRIDGE_CSS = """
body.catalog-auth{display:grid;align-content:center;justify-items:center;padding:1.25rem}
.catalog-auth main{width:min(100%,26rem);margin:0;padding:clamp(1.25rem,5vw,2rem);gap:1rem}
.catalog-auth .brand{color:var(--c-secondary,var(--muted));font-size:.875rem;font-weight:650}
.catalog-auth h1{margin:0;font-size:clamp(1.65rem,6vw,2.1rem);line-height:1.1;letter-spacing:-.03em}
.catalog-auth p{color:var(--c-secondary,var(--muted));overflow-wrap:anywhere}
.catalog-auth strong{color:var(--c-text,var(--text))}
.catalog-auth form,.catalog-auth form button{width:100%}
.catalog-auth .cancel{text-align:center}
@media (max-width:600px){body.catalog-auth{align-content:start;padding-top:clamp(2rem,14svh,7rem)}}
"""


def content_hash(source: str) -> str:
    """Names an inline script or style in the content security policy."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(source.encode()).digest()).decode("ascii") + "'"


def bridge_page(content: str, cookies: list[Cookie] | None = None, *, status_code: int = 200, library: int | None = None) -> Response[str]:
    theme = str(assets.inline_script("first-paint"))  # as text: Markup would escape the page around it
    # On soheab.com a preview only has this page, so its style comes from its own address.
    host = "" if PRODUCTION else preview_origin()
    return Response(
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<title>Sign in to Reviews</title><link rel="stylesheet" href="{host}{assets.url("/css/base.css")}">'
        '<script>' + theme + '</script><style>' + BRIDGE_CSS + '</style></head>'
        '<body class="catalog-auth"><main class="surface"><span class="brand">Shelf</span>'  + content + '</main></body></html>',
        status_code=status_code, media_type="text/html", cookies=cookies,
        headers={
            **HEADERS,
            "Referrer-Policy": "same-origin",
            "X-Frame-Options": "DENY",
            "Content-Security-Policy": (
                f"default-src 'none'; style-src 'self' {host} {content_hash(BRIDGE_CSS)}; "
                f"script-src {content_hash(theme)}; "
                # The form's answer goes on to the preview, and browsers hold that redirect to form-action too.
                f"form-action 'self' {host}; frame-ancestors 'none'; base-uri 'none'"
            ),
        },
    )


def expired_bridge() -> Response[str]:
    return bridge_page(
        '<h1>Sign-in link expired</h1><p>Open the repository’s Reviews tab and sign in again.</p>'
        f'<a class="button primary" href="{escape(preview_origin() + PAGE, quote=True)}">Back to Shelf</a>',
        status_code=400,
    )


@get(ROOT + "/login", guards=[require_sign_in])
async def login(request: Request, library: FromQuery[int], kind: FromQuery[str]) -> Redirect:
    return await start_login(request, library, kind)


@post(ROOT + "/login", request_max_body_size=1024, guards=[require_reviews])
async def login_form(request: Request, library: FromQuery[int], kind: FromQuery[str]) -> Redirect:
    if request.headers.get("origin") != preview_origin():
        raise PermissionDeniedException()
    return await start_login(request, library, kind)


async def start_login(request: Request, library: int, kind: str) -> Redirect:
    if kind != ACCOUNT and not await checked_library(library, kind):
        return Redirect(destination(library, kind, "closed"), status_code=303, headers=HEADERS)
    if not preview_origin() or request.url.scheme != "https":
        raise PermissionDeniedException()
    state = secrets.token_urlsafe(32)
    now = int(time.time())
    async with reviews_transaction(immediate=True) as db:
        await db.execute("DELETE FROM handoffs WHERE expires <= ?", (now,))
        await db.execute("INSERT INTO handoffs (state, library, kind, expires) VALUES (?, ?, ?, ?)", (state, library, kind, now + STATE_AGE))
    cookie = Cookie(STATE_COOKIE, value=state, path=ROOT, secure=True, httponly=True, max_age=STATE_AGE)
    return Redirect(BRIDGE_ORIGIN + BRIDGE + "?" + urlencode({"state": state}), status_code=303, headers=HEADERS, cookies=[cookie])


@get(BRIDGE, guards=[require_sign_in])
async def bridge(request: Request) -> Response[str]:
    origin = bridge_request(request)
    state = request.query_params.get("state", "")
    if not valid_state(state):
        return expired_bridge()
    async with reviews_connection() as db:
        pending = await db.fetchone(
            "SELECT library, kind FROM handoffs WHERE state = ? AND expires > ? AND author_id IS NULL", (state, int(time.time())),
        )
    if not pending:
        return expired_bridge()
    identity = await main_site_identity(request.cookies.get("session_id", ""))
    if identity is None:
        next_path = BRIDGE + "?" + urlencode({"state": state})
        url = legacy_sign_in_url(next_path) if PRODUCTION else SIGN_IN_ORIGIN + "/discord/oauth2/login?" + urlencode({"next": next_path})
        return Redirect(url, status_code=303, headers=HEADERS)
    author_id, username, name, _ = identity
    cancel_label = secrets.choice((
        "No thanks",
        "Uhh, never mind",
        "Nope, take me back",
        "Take me back",
        "Maybe later",
        "I’ll pass",
        "Not right now",
        "Actually, go back",
        "I changed my mind",
        "I’m just browsing",
        "Oops, wrong button",
        "Nope, I’m good",
        "Back to the reviews",
        "I’ll think about it",
        "Let’s back up",
        "Another time, maybe",
    ))
    nonce = secrets.token_urlsafe(32)
    cookie = Cookie(BRIDGE_COOKIE, value=f"{state}.{nonce}", path=BRIDGE, secure=True, httponly=True, samesite="strict", max_age=STATE_AGE)
    account = pending["kind"] == ACCOUNT
    return bridge_page(
        f'<h1>Connect your Discord account</h1><p>Continue as <strong>{escape(name or username)}</strong> (@{escape(username)}).</p>'
        + ('<p>Shelf shows your Discord name and avatar to you on this preview.</p>' if account else
           '<p>Your Discord display name, username, ID, and avatar will appear with any review you post.</p>') +
        f'<form method="post" action="{BRIDGE}"><input type="hidden" name="state" value="{state}">'
        f'<input type="hidden" name="nonce" value="{nonce}"><input type="hidden" name="account" value="{author_id}">'
        f'<button type="submit" class="button primary">Continue to {"Shelf" if account else "Reviews"}</button></form>'
        f'<a class="cancel" href="{escape(origin + destination(pending["library"], pending["kind"]), quote=True)}">{cancel_label}</a>', [cookie], library=pending["library"],
    )


@post(BRIDGE, request_max_body_size=4096, guards=[require_sign_in])
async def authorize_bridge(request: Request) -> Redirect:
    origin = bridge_request(request)
    if request.headers.get("origin") != BRIDGE_ORIGIN:
        raise PermissionDeniedException()
    form = await request.form()
    state, nonce = str(form.get("state", "")), str(form.get("nonce", ""))
    if not valid_state(state) or not valid_state(nonce) or not hmac.compare_digest(request.cookies.get(BRIDGE_COOKIE, ""), f"{state}.{nonce}"):
        raise PermissionDeniedException()
    identity = await main_site_identity(request.cookies.get("session_id", ""))
    if not identity or identity[0] != form.get("account"):
        raise PermissionDeniedException()
    ticket = secrets.token_urlsafe(32)
    async with reviews_transaction(immediate=True) as db:
        accepted = await db.fetchone("""
            UPDATE handoffs SET author_id = ?, username = ?, global_name = ?, avatar = ?, ticket_hash = ?
            WHERE state = ? AND expires > ? AND author_id IS NULL RETURNING library
        """, (*identity, hashlib.sha256(ticket.encode()).hexdigest(), state, int(time.time())))
        if not accepted:
            raise NotFoundException()
    cookie = Cookie(BRIDGE_COOKIE, value="", path=BRIDGE, secure=True, httponly=True, samesite="strict", max_age=0)
    return Redirect(origin + ROOT + "/callback?" + urlencode({"state": state, "ticket": ticket}), status_code=303,
                    headers=HEADERS, cookies=[cookie])


@get(ROOT + "/callback", guards=[require_sign_in])
async def callback(request: Request) -> Response[Any]:
    if not enabled() or not preview_origin() or request.url.scheme != "https":
        raise NotFoundException()
    state, ticket = (request.query_params.get(key, "") for key in ("state", "ticket"))
    if not valid_state(state) or not valid_state(ticket) or not hmac.compare_digest(request.cookies.get(STATE_COOKIE, ""), state):
        return expired_bridge()
    token, now = secrets.token_urlsafe(32), int(time.time())
    async with reviews_transaction(immediate=True) as db:
        grant = await db.fetchone("""
            DELETE FROM handoffs WHERE state = ? AND ticket_hash = ? AND expires > ? AND author_id IS NOT NULL
            RETURNING library, kind, author_id, username, global_name, avatar
        """, (state, hashlib.sha256(ticket.encode()).hexdigest(), now))
        if not grant:
            return expired_bridge()
        await db.execute("DELETE FROM sessions WHERE expires <= ? OR token = ?", (now, request.cookies.get(SESSION_COOKIE, "")))
        await db.execute("INSERT INTO sessions VALUES (?, ?, ?, ?, ?, ?, ?)",
                   (token, secrets.token_urlsafe(32), now + SESSION_AGE, *tuple(grant)[2:]))
    cookies = [
        Cookie(STATE_COOKIE, value="", path=ROOT, secure=True, httponly=True, max_age=0),
        Cookie(SESSION_COOKIE, value=token, path=PAGE or "/", secure=True, httponly=True, max_age=SESSION_AGE),
    ]
    return Redirect(destination(grant["library"], grant["kind"]), status_code=303,
                    headers=HEADERS, cookies=cookies)


@post(ROOT + "/post", request_max_body_size=24_576, guards=[require_reviews])
async def submit(request: Request) -> Response[Any]:
    origin = preview_origin()
    if not enabled() or not origin:
        raise NotFoundException()
    if request.url.scheme != "https" or request.headers.get("origin") != origin:
        raise PermissionDeniedException()
    form = await request.form()
    kind, library_text = str(form.get("kind", "")), str(form.get("library", ""))
    if not re.fullmatch(r"[0-9]{1,19}", library_text):
        raise ValidationException("Invalid repository.")
    library = int(library_text)
    available = await checked_library(library, kind)

    async with reviews_transaction(immediate=True, reviews=True) as db:
        user = await session_user(db, request)
        action = form.get("action")
        response_headers = HEADERS
        csrf = str(form.get("csrf", ""))
        if not user or not re.fullmatch(r"[A-Za-z0-9_-]{43}", csrf) or not hmac.compare_digest(user["csrf"], csrf):
            raise PermissionDeniedException()

        if action not in ("create", "edit", "delete", "vote", "samples", "clear-samples"):
            raise ValidationException("Unknown feedback action.")
        if PRODUCTION and action in ("samples", "clear-samples"):
            raise NotFoundException()
        if action in ("create", "samples") and not available:
            result = "closed"
        elif action == "vote":
            target, vote = str(form.get("author", "")), str(form.get("vote", ""))
            json_vote = request.headers.get("accept") == "application/json"
            allowed = ("1", "-1", "0") if json_vote else ("1", "-1")
            if target == user["author_id"] or vote not in allowed:
                raise ValidationException("Invalid vote.")
            if not await db.fetchone("""
                SELECT 1 FROM posts WHERE library = ? AND kind = ? AND author_id = ? AND NOT EXISTS(
                    SELECT 1 FROM review_hidden h WHERE h.library = posts.library AND h.author_id = posts.author_id)
            """, (library, kind, target)):
                raise NotFoundException("Review unavailable.")
            key = (library, target, user["author_id"])
            value = int(vote)
            current = await db.fetchone(
                "SELECT value FROM review_votes WHERE library = ? AND author_id = ? AND voter_id = ?", key,
            )
            if not json_vote and current and current["value"] == value:
                value = 0
            if value:
                await db.execute("""
                    INSERT INTO review_votes VALUES (?, ?, ?, ?)
                    ON CONFLICT(library, author_id, voter_id) DO UPDATE SET value = excluded.value
                """, (*key, value))
            else:
                await db.execute("DELETE FROM review_votes WHERE library = ? AND author_id = ? AND voter_id = ?", key)
            response_headers = HEADERS
            if json_vote:
                totals = await db.fetchone("""
                    SELECT COUNT(CASE WHEN value = 1 THEN 1 END) AS likes,
                           COUNT(CASE WHEN value = -1 THEN 1 END) AS dislikes
                    FROM review_votes WHERE library = ? AND author_id = ?
                """, (library, target))
                return Response({"likes": totals["likes"] if totals else 0, "dislikes": totals["dislikes"] if totals else 0, "value": value},
                                status_code=200, headers=response_headers, media_type="application/json")
            order = "?review_sort=popular" if form.get("review_sort") == "popular" else ""
            anchor = "#review-" + urlencode({"id": target}).removeprefix("id=")
            return Redirect(destination(library, kind) + order + anchor, status_code=303, headers=response_headers)
        elif action == "samples":
            for index, (name, rating, body, likes) in enumerate(SAMPLE_REVIEWS):
                author = f"sample-{index}"
                cursor = await db.execute("""
                    INSERT INTO posts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(library, kind, author_id) DO NOTHING
                """, (library, kind, author, name.lower(), name, "", body, rating,
                      (datetime.now(UTC) - timedelta(days=index)).isoformat()))
                if cursor.get_cursor().rowcount:
                    await db.executemany("INSERT INTO review_votes VALUES (?, ?, ?, 1)",
                                   [(library, author, f"sample-voter-{i}") for i in range(likes)])
            result = "samples"
        elif action == "clear-samples" and form.get("confirm") != "yes":
            result = "confirm-samples"
        elif action == "clear-samples":
            await db.execute("DELETE FROM review_votes WHERE library = ? AND author_id GLOB 'sample-*'", (library,))
            await db.execute("DELETE FROM posts WHERE library = ? AND kind = ? AND author_id GLOB 'sample-*'", (library, kind))
            result = "samples-cleared"
        elif form.get("confirm") != "yes":
            result = "confirm-delete" if action == "delete" else "confirm"
        elif action == "delete":
            author = user["author_id"]
            day = datetime.now(UTC).date().isoformat()
            used = await reviews_used(db, library, author, day)
            cursor = await db.execute("DELETE FROM posts WHERE library = ? AND kind = ? AND author_id = ?",
                                (library, kind, author))
            deleted = cursor.get_cursor().rowcount
            if deleted:
                await db.execute("INSERT OR IGNORE INTO repository_review_daily_usage VALUES (?, ?, ?, ?)", (day, library, author, used))
                await db.execute("DELETE FROM review_votes WHERE library = ? AND author_id = ?", (library, author))
                await db.execute("DELETE FROM review_edits WHERE library = ? AND author_id = ?", (library, author))
            result = "deleted" if deleted else "no-post"
        else:
            body = str(form.get("body", "")).strip()
            rating = None
            raw_rating = str(form.get("rating", ""))
            if kind == "review" and re.fullmatch(r"(?:0\.5|[1-4](?:\.5)?|5)", raw_rating):
                rating = float(raw_rating)
            if not 1 <= len(body) <= 2000 or (kind == "review" and rating is None):
                result = "invalid"
            elif contains_profanity(body):
                result = "profanity"
            else:
                author = user["author_id"]
                existing = await db.fetchone(
                    "SELECT body, rating FROM posts WHERE library = ? AND kind = ? AND author_id = ?",
                    (library, kind, author),
                )
                if action == "edit":
                    if not existing:
                        result = "no-post"
                    elif await db.fetchone("SELECT 1 FROM review_edits WHERE library = ? AND author_id = ?",
                                    (library, author)):
                        result = "edit-limit"
                    elif (body, rating) == (existing["body"], existing["rating"]):
                        result = "unchanged"
                    else:
                        await db.execute("INSERT INTO review_edits VALUES (?, ?)", (library, author))
                        await db.execute("UPDATE posts SET body = ?, rating = ? WHERE library = ? AND kind = ? AND author_id = ?",
                                   (body, rating, library, kind, author))
                        result = "edited"
                elif existing:
                    result = "active-limit"
                else:
                    stamp = datetime.now(UTC)
                    day = stamp.date().isoformat()
                    used = await reviews_used(db, library, author, day)
                    if used >= DAILY_REVIEW_LIMIT:
                        result = "daily-limit"
                    else:
                        await db.execute("INSERT OR REPLACE INTO repository_review_daily_usage VALUES (?, ?, ?, ?)", (day, library, author, used + 1))
                        await db.execute("INSERT INTO posts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                                   (library, kind, author, user["username"], user["global_name"], user["avatar"],
                                    body, rating, stamp.isoformat()))
                        result = "posted"
    if result in ("posted", "edited", "deleted"):
        page = library_path(PAGE, library, "reviews" if kind == "review" else "")
        stars = f"{rating:g}/5 ⭐" if result != "deleted" and rating is not None else None
        events.log(
            f"Repository {kind} {result}", request=request,
            emoji={"posted": "📝", "edited": "✏️", "deleted": "🗑️"}[result],
            colour=events.RED if result == "deleted" else events.GREEN,
            repository=f"`{page.rsplit('/library/', 1)[-1].removesuffix('/reviews')}`",
            rating=stars, by=f"{user['global_name'] or user['username']} (@{user['username']})" if user else None,
            body="" if result == "deleted" else body,
            links=[("Open on Shelf", page)],
        )
    return Redirect(destination(library, kind, result), status_code=303, headers=response_headers)
