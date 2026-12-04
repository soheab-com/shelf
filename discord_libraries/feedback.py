"""Discord identity and posts for the isolated feedback preview."""

from __future__ import annotations

import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import time
import unicodedata
from collections.abc import Iterator
from contextlib import closing, contextmanager
from datetime import UTC, datetime, timedelta
from html import escape
from typing import Any
from urllib.parse import urlencode, urlsplit

import aiohttp
from litestar import Request, get, post
from litestar.datastructures import Cookie
from litestar.exceptions import HTTPException, NotFoundException, PermissionDeniedException, ValidationException
from litestar.params import FromQuery
from litestar.response import Redirect, Response

from .catalog import load
from .database import CATALOG

PAGE = os.environ.get("CATALOG_PATH", "/discord/libraries").rstrip("/")
ROOT = PAGE + "/feedback"
SESSION_COOKIE = "catalog-feedback-session"
STATE_COOKIE = "catalog-feedback-state"
BRIDGE_COOKIE = "catalog-preview-handoff"
MAIN_ORIGIN = "https://soheab.com"
PRODUCTION = os.environ.get("CATALOG_REVIEWS_PRODUCTION") == "1"
BRIDGE = ROOT + "/connect" if PRODUCTION else "/discord/oauth2/catalog-preview"
STATE_AGE = 600
STATE_PATTERN = r"[A-Za-z0-9_-]{43}"
SESSION_AGE = 7 * 86400
KINDS = {"review": "reviews"}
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
    return PRODUCTION or os.environ.get("CATALOG_FEEDBACK_PREVIEW") == "1"


def preview_origin() -> str:
    origin = MAIN_ORIGIN if PRODUCTION else os.environ.get("CATALOG_FEEDBACK_ORIGIN", "").rstrip("/")
    parsed = urlsplit(origin)
    if parsed.scheme == "https" and parsed.hostname and not (parsed.path or parsed.query or parsed.fragment or parsed.username):
        return origin
    return ""


@contextmanager
def database() -> Iterator[sqlite3.Connection]:
    with closing(sqlite3.connect(CATALOG.with_name("reviews.sqlite3" if PRODUCTION else "feedback-preview.sqlite3"))) as db, db:
        db.row_factory = sqlite3.Row
        db.executescript("""
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL,
                author_id TEXT NOT NULL, username TEXT NOT NULL, global_name TEXT NOT NULL,
                avatar TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS handoffs (
                state TEXT PRIMARY KEY, library INTEGER NOT NULL, kind TEXT NOT NULL,
                expires INTEGER NOT NULL, author_id TEXT, username TEXT, global_name TEXT, avatar TEXT,
                ticket_hash TEXT
            );
            CREATE TABLE IF NOT EXISTS posts (
                library INTEGER NOT NULL, kind TEXT NOT NULL, author_id TEXT NOT NULL,
                username TEXT NOT NULL, global_name TEXT NOT NULL, avatar TEXT NOT NULL,
                body TEXT NOT NULL, rating REAL, posted TEXT NOT NULL,
                PRIMARY KEY (library, kind, author_id)
            );
            CREATE TABLE IF NOT EXISTS repository_review_daily_usage (
                day TEXT NOT NULL, library INTEGER NOT NULL, author_id TEXT NOT NULL, total INTEGER NOT NULL,
                PRIMARY KEY (day, library, author_id)
            );
            CREATE TABLE IF NOT EXISTS review_edits (
                library INTEGER NOT NULL, author_id TEXT NOT NULL,
                PRIMARY KEY (library, author_id)
            );
            CREATE TABLE IF NOT EXISTS discussion_search (
                library INTEGER PRIMARY KEY, repository TEXT NOT NULL, checked INTEGER NOT NULL, links BLOB NOT NULL
            );
            CREATE TABLE IF NOT EXISTS unavailable_discussions (url TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS library_views (
                day TEXT NOT NULL, library INTEGER NOT NULL, total INTEGER NOT NULL,
                PRIMARY KEY (day, library)
            );
            CREATE TABLE IF NOT EXISTS review_votes (
                library INTEGER NOT NULL, author_id TEXT NOT NULL, voter_id TEXT NOT NULL,
                value INTEGER NOT NULL CHECK(value IN (-1, 1)),
                PRIMARY KEY (library, author_id, voter_id)
            );
        """)
        yield db


def health_inputs(include_views: bool, include_reviews: bool) -> tuple[dict[int, int], dict[int, tuple[int, float]]]:
    cutoff = (datetime.now(UTC).date() - timedelta(days=29)).isoformat()
    with database() as db:
        views = dict(db.execute("""
            SELECT library, SUM(total) FROM library_views WHERE day >= ? GROUP BY library
        """, (cutoff,))) if include_views else {}
        reviews = {library: (count, average) for library, count, average in db.execute("""
            SELECT library, COUNT(rating), AVG(rating) FROM posts
            WHERE kind = 'review' AND author_id NOT GLOB 'sample-*' AND rating BETWEEN 0.5 AND 5
            GROUP BY library
        """)} if include_reviews else {}
    return views, reviews


@post(ROOT + "/view/{library:int}")
async def record_view(request: Request, library: int) -> Response[None]:
    origin = preview_origin()
    if not enabled() or not origin or request.headers.get("origin") != origin:
        raise NotFoundException()
    if request.cookies.get("catalog-health-views") != "off":
        await checked_library(library, "review")
        today = datetime.now(UTC).date()
        with database() as db:
            db.execute("DELETE FROM library_views WHERE day < ?", ((today - timedelta(days=29)).isoformat(),))
            db.execute("""
                INSERT INTO library_views VALUES (?, ?, 1)
                ON CONFLICT(day, library) DO UPDATE SET total = total + 1
            """, (today.isoformat(), library))
    return Response(None, status_code=204, headers=HEADERS)


def session_user(db: sqlite3.Connection, request: Request) -> sqlite3.Row | None:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        return None
    return db.execute(
        "SELECT * FROM sessions WHERE token = ? AND expires > ?", (token, int(time.time())),
    ).fetchone()


def destination(library: int, kind: str, result: str = "") -> str:
    query: dict[str, str] = {}
    if result:
        query["feedback_result"] = result
    path = f"{PAGE}/library/{library}/{KINDS[kind]}"
    return f"{path}?{urlencode(query)}" if query else path


async def checked_library(library: int, kind: str) -> bool:
    if not enabled() or kind not in KINDS:
        raise NotFoundException()
    catalog = await load()
    item = catalog.libraries.get(library)
    if item is None or library in catalog.excluded:
        raise NotFoundException()
    return not item.archived


def contains_profanity(text: str) -> bool:
    normalized = "".join(
        letter for letter in unicodedata.normalize("NFKC", text) if unicodedata.category(letter) != "Cf"
    ).casefold()
    return bool(BLOCKED_WORDS.intersection(re.findall(r"[^\W_]+", normalized)))


def reviews_used(db: sqlite3.Connection, library: int, author: str, day: str) -> int:
    usage = db.execute(
        "SELECT total FROM repository_review_daily_usage WHERE day = ? AND library = ? AND author_id = ?",
        (day, library, author),
    ).fetchone()
    if usage:
        return usage["total"]
    return db.execute(
        "SELECT COUNT(*) FROM posts WHERE library = ? AND kind = 'review' AND author_id = ? AND substr(posted, 1, 10) = ?",
        (library, author, day),
    ).fetchone()[0]


def view(request: Request, library: int, kind: str) -> dict[str, Any]:
    order = "popular" if request.query_params.get("review_sort") == "popular" else "latest"
    with database() as db:
        user = session_user(db, request)
        posts = [dict(row) for row in db.execute("""
            SELECT posts.*, substr(posts.author_id, 1, 7) = 'sample-' AS sample,
                   EXISTS(SELECT 1 FROM review_edits e WHERE e.library = posts.library
                          AND e.author_id = posts.author_id) AS edited,
                   COALESCE(v.likes, 0) AS likes, COALESCE(v.dislikes, 0) AS dislikes,
                   COALESCE(v.my_vote, 0) AS my_vote
            FROM posts LEFT JOIN (
                SELECT author_id, SUM(value = 1) AS likes, SUM(value = -1) AS dislikes,
                       MAX(CASE WHEN voter_id = ? THEN value END) AS my_vote
                FROM review_votes WHERE library = ? GROUP BY author_id
            ) v USING (author_id)
            WHERE posts.library = ? AND kind = ?
            ORDER BY posted DESC, posts.author_id
        """, (user["author_id"] if user else "", library, library, kind))]
        own = next((post for post in posts if user and post["author_id"] == user["author_id"]), None)
        at_limit = bool(user and reviews_used(db, library, user["author_id"], datetime.now(UTC).date().isoformat()) >= DAILY_REVIEW_LIMIT)
    popular = sorted(posts, key=lambda item: (item["likes"], -item["dislikes"]), reverse=True)
    featured = posts[:1] + [item for item in popular if item["likes"] > item["dislikes"] and item not in posts[:1]][:1]
    origin = preview_origin()
    login_url = origin + ROOT + "/login?" + urlencode({"library": library, "kind": kind}) if origin else ""
    result = request.query_params.get("feedback_result", "")
    return {
        "result": result, "posts": popular if order == "popular" else posts,
        "order": order, "featured": featured, "latest": posts[:2], "popular": popular[:2], "user": dict(user) if user else None, "login_url": login_url,
        "own_post": own, "at_limit": at_limit,
        "average": sum(post["rating"] for post in posts) / len(posts) if posts and kind == "review" else None,
        "message": MESSAGES.get(result, ""),
        "has_samples": any(post["sample"] for post in posts),
        "action": ROOT + "/post",
    }


async def main_site_identity(session: str) -> tuple[str, str, str, str] | None:
    if not re.fullmatch(r"[A-Za-z0-9_-]{15,128}", session):
        return None
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=8)) as client:
            async with client.get(
                "http://127.0.0.1:8000/discord/oauth2/auth-status", allow_redirects=False,
                headers={"Host": "soheab.com", "X-Forwarded-Proto": "https", "Cookie": f"session_id={session}"},
            ) as response:
                response.raise_for_status()
                profile = await response.json()
    except (aiohttp.ClientError, TimeoutError, ValueError):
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


def bridge_page(content: str, cookies: list[Cookie] | None = None) -> Response[str]:
    return Response(
        '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="color-scheme" content="light dark"><title>Connect your Discord identity</title>'
        '<main><h1>Connect your Discord identity</h1>' + content + '</main></html>',
        media_type="text/html", cookies=cookies,
        # A no-referrer document sends Origin: null on Safari's form POST. Same-origin
        # permits the confirmation form's Origin without sending a cross-site referrer.
        headers={**HEADERS, "Referrer-Policy": "same-origin", "X-Frame-Options": "DENY",
                 "Content-Security-Policy": "default-src 'none'; form-action 'self' https:; frame-ancestors 'none'; base-uri 'none'"},
    )


@get(ROOT + "/login")
async def login(request: Request, library: FromQuery[int], kind: FromQuery[str]) -> Redirect:
    if not await checked_library(library, kind):
        return Redirect(destination(library, kind, "closed"), status_code=303, headers=HEADERS)
    if not preview_origin() or request.url.scheme != "https":
        raise PermissionDeniedException()
    state = secrets.token_urlsafe(32)
    now = int(time.time())
    with database() as db:
        db.execute("DELETE FROM handoffs WHERE expires <= ?", (now,))
        db.execute("INSERT INTO handoffs (state, library, kind, expires) VALUES (?, ?, ?, ?)", (state, library, kind, now + STATE_AGE))
    cookie = Cookie(STATE_COOKIE, value=state, path=ROOT, secure=True, httponly=True, max_age=STATE_AGE)
    return Redirect(MAIN_ORIGIN + BRIDGE + "?" + urlencode({"state": state}), status_code=303, headers=HEADERS, cookies=[cookie])


@get(BRIDGE)
async def bridge(request: Request) -> Response[str]:
    bridge_request(request)
    state = request.query_params.get("state", "")
    if not valid_state(state):
        raise NotFoundException()
    with database() as db:
        pending = db.execute(
            "SELECT 1 FROM handoffs WHERE state = ? AND expires > ? AND author_id IS NULL", (state, int(time.time())),
        ).fetchone()
    if not pending:
        raise NotFoundException()
    identity = await main_site_identity(request.cookies.get("session_id", ""))
    if identity is None and PRODUCTION:
        next_path = BRIDGE + "?" + urlencode({"state": state})
        return Redirect("/discord/oauth2/login?" + urlencode({"next": next_path}), status_code=303, headers=HEADERS)
    if identity is None:
        return bridge_page('<p>Sign in on <a href="https://soheab.com/">soheab.com</a> first, then return to the preview and try again.</p>')
    author_id, username, name, _ = identity
    nonce = secrets.token_urlsafe(32)
    cookie = Cookie(BRIDGE_COOKIE, value=f"{state}.{nonce}", path=BRIDGE, secure=True, httponly=True, samesite="strict", max_age=STATE_AGE)
    return bridge_page(
        f'<p>Continue as <strong>{escape(name or username)}</strong> (@{escape(username)}).</p>'
        '<p>The catalog receives only your Discord ID, username, display name, and avatar.</p>'
        f'<form method="post" action="{BRIDGE}"><input type="hidden" name="state" value="{state}">'
        f'<input type="hidden" name="nonce" value="{nonce}"><input type="hidden" name="account" value="{author_id}">'
        '<button type="submit">Continue to reviews</button></form>', [cookie],
    )


@post(BRIDGE, request_max_body_size=4096)
async def authorize_bridge(request: Request) -> Redirect:
    origin = bridge_request(request)
    if request.headers.get("origin") != MAIN_ORIGIN:
        raise PermissionDeniedException()
    form = await request.form()
    state, nonce = str(form.get("state", "")), str(form.get("nonce", ""))
    if not valid_state(state) or not valid_state(nonce) or not hmac.compare_digest(request.cookies.get(BRIDGE_COOKIE, ""), f"{state}.{nonce}"):
        raise PermissionDeniedException()
    identity = await main_site_identity(request.cookies.get("session_id", ""))
    if not identity or identity[0] != form.get("account"):
        raise PermissionDeniedException()
    ticket = secrets.token_urlsafe(32)
    with database() as db:
        accepted = db.execute("""
            UPDATE handoffs SET author_id = ?, username = ?, global_name = ?, avatar = ?, ticket_hash = ?
            WHERE state = ? AND expires > ? AND author_id IS NULL
        """, (*identity, hashlib.sha256(ticket.encode()).hexdigest(), state, int(time.time())))
        if not accepted.rowcount:
            raise NotFoundException()
    cookie = Cookie(BRIDGE_COOKIE, value="", path=BRIDGE, secure=True, httponly=True, samesite="strict", max_age=0)
    return Redirect(origin + ROOT + "/callback?" + urlencode({"state": state, "ticket": ticket}), status_code=303, headers=HEADERS, cookies=[cookie])


@get(ROOT + "/callback")
async def callback(request: Request) -> Redirect:
    if not enabled() or not preview_origin() or request.url.scheme != "https":
        raise NotFoundException()
    state, ticket = (request.query_params.get(key, "") for key in ("state", "ticket"))
    if not valid_state(state) or not valid_state(ticket) or not hmac.compare_digest(request.cookies.get(STATE_COOKIE, ""), state):
        raise ValidationException("Preview sign-in expired. Start again from the preview.")
    token, now = secrets.token_urlsafe(32), int(time.time())
    with database() as db:
        grant = db.execute("""
            DELETE FROM handoffs WHERE state = ? AND ticket_hash = ? AND expires > ? AND author_id IS NOT NULL
            RETURNING library, kind, author_id, username, global_name, avatar
        """, (state, hashlib.sha256(ticket.encode()).hexdigest(), now)).fetchone()
        if not grant:
            raise ValidationException("Preview sign-in expired. Start again from the preview.")
        db.execute("DELETE FROM sessions WHERE expires <= ? OR token = ?", (now, request.cookies.get(SESSION_COOKIE, "")))
        db.execute("INSERT INTO sessions VALUES (?, ?, ?, ?, ?, ?, ?)",
                   (token, secrets.token_urlsafe(32), now + SESSION_AGE, *tuple(grant)[2:]))
    cookies = [
        Cookie(STATE_COOKIE, value="", path=ROOT, secure=True, httponly=True, max_age=0),
        Cookie(SESSION_COOKIE, value=token, path=PAGE, secure=True, httponly=True, max_age=SESSION_AGE),
    ]
    return Redirect(destination(grant["library"], grant["kind"]), status_code=303, headers=HEADERS, cookies=cookies)


@post(ROOT + "/post", request_max_body_size=24_576)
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

    with database() as db:
        user = session_user(db, request)
        csrf = str(form.get("csrf", ""))
        if not user or not re.fullmatch(r"[A-Za-z0-9_-]{43}", csrf) or not hmac.compare_digest(user["csrf"], csrf):
            raise PermissionDeniedException()

        action = form.get("action")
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
            db.execute("BEGIN IMMEDIATE")
            if not db.execute("SELECT 1 FROM posts WHERE library = ? AND kind = ? AND author_id = ?",
                              (library, kind, target)).fetchone():
                raise NotFoundException("Review unavailable.")
            key = (library, target, user["author_id"])
            value = int(vote)
            current = db.execute(
                "SELECT value FROM review_votes WHERE library = ? AND author_id = ? AND voter_id = ?", key,
            ).fetchone()
            if not json_vote and current and current["value"] == value:
                value = 0
            if value:
                db.execute("""
                    INSERT INTO review_votes VALUES (?, ?, ?, ?)
                    ON CONFLICT(library, author_id, voter_id) DO UPDATE SET value = excluded.value
                """, (*key, value))
            else:
                db.execute("DELETE FROM review_votes WHERE library = ? AND author_id = ? AND voter_id = ?", key)
            if json_vote:
                totals = db.execute("""
                    SELECT COUNT(CASE WHEN value = 1 THEN 1 END) AS likes,
                           COUNT(CASE WHEN value = -1 THEN 1 END) AS dislikes
                    FROM review_votes WHERE library = ? AND author_id = ?
                """, (library, target)).fetchone()
                return Response({"likes": totals["likes"], "dislikes": totals["dislikes"], "value": value},
                                status_code=200, headers=HEADERS, media_type="application/json")
            order = "?review_sort=popular" if form.get("review_sort") == "popular" else ""
            anchor = "#review-" + urlencode({"id": target}).removeprefix("id=")
            return Redirect(destination(library, kind) + order + anchor, status_code=303, headers=HEADERS)
        elif action == "samples":
            for index, (name, rating, body, likes) in enumerate(SAMPLE_REVIEWS):
                author = f"sample-{index}"
                added = db.execute("""
                    INSERT INTO posts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(library, kind, author_id) DO NOTHING
                """, (library, kind, author, name.lower(), name, "", body, rating,
                      (datetime.now(UTC) - timedelta(days=index)).isoformat())).rowcount
                if added:
                    db.executemany("INSERT INTO review_votes VALUES (?, ?, ?, 1)",
                                   ((library, author, f"sample-voter-{i}") for i in range(likes)))
            result = "samples"
        elif action == "clear-samples" and form.get("confirm") != "yes":
            result = "confirm-samples"
        elif action == "clear-samples":
            db.execute("DELETE FROM review_votes WHERE library = ? AND author_id GLOB 'sample-*'", (library,))
            db.execute("DELETE FROM posts WHERE library = ? AND kind = ? AND author_id GLOB 'sample-*'", (library, kind))
            result = "samples-cleared"
        elif form.get("confirm") != "yes":
            result = "confirm-delete" if action == "delete" else "confirm"
        elif action == "delete":
            db.execute("BEGIN IMMEDIATE")
            author = user["author_id"]
            day = datetime.now(UTC).date().isoformat()
            used = reviews_used(db, library, author, day)
            cursor = db.execute("DELETE FROM posts WHERE library = ? AND kind = ? AND author_id = ?",
                                (library, kind, author))
            if cursor.rowcount:
                db.execute("INSERT OR IGNORE INTO repository_review_daily_usage VALUES (?, ?, ?, ?)", (day, library, author, used))
                db.execute("DELETE FROM review_votes WHERE library = ? AND author_id = ?", (library, author))
                db.execute("DELETE FROM review_edits WHERE library = ? AND author_id = ?", (library, author))
            result = "deleted" if cursor.rowcount else "no-post"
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
                db.execute("BEGIN IMMEDIATE")
                author = user["author_id"]
                existing = db.execute(
                    "SELECT body, rating FROM posts WHERE library = ? AND kind = ? AND author_id = ?",
                    (library, kind, author),
                ).fetchone()
                if action == "edit":
                    if not existing:
                        result = "no-post"
                    elif db.execute("SELECT 1 FROM review_edits WHERE library = ? AND author_id = ?",
                                    (library, author)).fetchone():
                        result = "edit-limit"
                    elif (body, rating) == (existing["body"], existing["rating"]):
                        result = "unchanged"
                    else:
                        db.execute("INSERT INTO review_edits VALUES (?, ?)", (library, author))
                        db.execute("UPDATE posts SET body = ?, rating = ? WHERE library = ? AND kind = ? AND author_id = ?",
                                   (body, rating, library, kind, author))
                        result = "edited"
                elif existing:
                    result = "active-limit"
                else:
                    stamp = datetime.now(UTC)
                    day = stamp.date().isoformat()
                    used = reviews_used(db, library, author, day)
                    if used >= DAILY_REVIEW_LIMIT:
                        result = "daily-limit"
                    else:
                        db.execute("INSERT OR REPLACE INTO repository_review_daily_usage VALUES (?, ?, ?, ?)", (day, library, author, used + 1))
                        db.execute("INSERT INTO posts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                                   (library, kind, author, user["username"], user["global_name"], user["avatar"],
                                    body, rating, stamp.isoformat()))
                        result = "posted"
    return Redirect(destination(library, kind, result), status_code=303, headers=HEADERS)
