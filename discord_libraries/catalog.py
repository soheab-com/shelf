"""GitHub discovery and the shared on-disk catalog."""

from __future__ import annotations

import asyncio
import fcntl
import logging
import os
import sqlite3
import re
import time
from contextlib import asynccontextmanager, closing
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any, TextIO
from collections import Counter
from collections.abc import AsyncIterator, Callable, Iterable
from urllib.parse import quote, urljoin, urlsplit

import aiohttp
import msgspec

from .people import collect as collect_people
from .manifests import Package, manifest_rank, parse_package, parser_for, solution_projects
from .versions import badge_sources, badge_version, ref_version, version_key

log = logging.getLogger(__name__)
CATALOG = Path(os.environ.get("CATALOG_DATABASE", Path(__file__).resolve().parents[1] / "data" / "catalog.sqlite3"))
LOCK = CATALOG.with_suffix(".lock")
QUERIES = (
    "topic:discord-api",
    "topic:discord-wrapper",
    '"discord api wrapper" in:description',
    '"discord library" in:description',
    '"discord api library" in:readme',
    '"discord.js" "plugin" in:description',
    '"discord.py" "extension" in:description',
    '"hikari" "command" "handler" in:description',
    'topic:discord-library',
    'topic:discord-api-wrapper',
    'topic:discord-api-library',
    'topic:discord-sdk',
    # Frameworks built on a library, like Sapphire on discord.js, call themselves bot frameworks.
    'topic:discord-bot-framework',
    'topic:discord-framework',
    '"discord bot framework" in:description',
    '"discord.js" framework in:description',
    '"discord.py" framework in:description',
)
# Topics that maintainers only use for a Discord API library itself.
LIBRARY_TOPICS = frozenset({
    "discord-api-wrapper", "discord-api-library", "discord-library", "discord-wrapper", "discord-sdk",
})
PARENTS = {
    "discord.js": "discordjs/discord.js",
    "discord.py": "Rapptz/discord.py",
    "hikari": "hikari-py/hikari",
    "eris": "abalabahaha/eris",
    "pycord": "Pycord-Development/pycord",
    "nextcord": "nextcord/nextcord",
    "disnake": "DisnakeDev/disnake",
    "discord.net": "discord-net/Discord.Net",
    "jda": "discord-jda/JDA",
    "discordgo": "bwmarrin/discordgo",
    "serenity": "serenity-rs/serenity",
    "discord4j": "Discord4J/Discord4J",
    "kord": "kordlib/kord",
    "discordeno": "discordeno/discordeno",
    "dsharpplus": "DSharpPlus/DSharpPlus",
    "discordia": "SinisterRectus/Discordia",
    "interactions.py": "interactions-py/interactions.py",
}
PARENT_NAME = re.compile(
    r"(?<![\w.])(" + "|".join(re.escape(name) for name in PARENTS) + r")(?!\w|\.\w)", re.I
)
ADDON = re.compile(
    r"\b(?:add[ -]?ons?|extensions?|plug[ -]?ins?|cogs?|command handler|(?:bot |command )?frameworks?|"
    r"sharding (?:solution|manager)|music (?:framework|player)|lavalink (?:client|wrapper)|"
    r"helpers?|utilities|adapter|middleware|sharding library)\b", re.I
)
ADDON_RELATION = re.compile(r"^(?:[\w-]+ ){0,3}(?:for|of|to|around) (?:[\w.,/-]+ ){0,5}$", re.I)
ADDON_QUALIFIER = re.compile(r"^\s*(?:[\w-]+ ){0,2}$")
SEEDS = (
    "discordjs/discord.js", "Rapptz/discord.py", "Pycord-Development/pycord",
    "nextcord/nextcord", "DisnakeDev/disnake", "hikari-py/hikari",
    "discord-net/Discord.Net", "discord-jda/JDA", "bwmarrin/discordgo",
    "serenity-rs/serenity", "twilight-rs/twilight", "DSharpPlus/DSharpPlus",
    "kordlib/kord", "abalabahaha/eris", "discordeno/discordeno",
    "discordrb/discordrb", "discord-php/DiscordPHP", "discordcr/discordcr",
    "NostrumProject/nostrum", "joyn-gg/discord.http",
)
WRAPPER = re.compile(
    r"(?:discord(?:'s)? (?:bot |rest |gateway |voice )?(?:api|library|sdk|wrapper)|"
    r"(?:wrapper|library|sdk|client|framework) (?:for|around) (?:the )?discord)", re.I
)
LIBRARY = re.compile(r"\b(?:wrapper|library|sdk|bindings|framework|implementation)\b", re.I)
PROJECT = re.compile(
    r"^(?:(?:an?|the|official|unofficial|simple|powerful|modern|async|asynchronous|"
    r"lightweight|open.source|self.hosted|pretty|basic|personal|custom)\s+)*"
    r"(?:discord bot\b(?! (?:framework|library|sdk|wrapper))|"
    r"(?:collection|list|mirror|documentation|example|template|starter|tutorial|types)\b)"
    # Also a project when the bot, template or game is the subject anywhere: "A multipurpose Discord bot
    # built on discord.js", "Arashi is a public Discord bot", "…, an advanced Discord payment bot". Up to four
    # describing words may come between, but not "to", "for" and the like, so "a library to create a bot"
    # still counts as a library. "Bot framework", "bot library" and plural "bots" never match.
    r"|(?:^\W*(?:this is |it(?:'s| is) )?(?:an?\s+|the\s+|my\s+|our\s+)?|\bis\s+an?\s+|,\s*an?\s+)"
    r"(?:(?!(?:to|for|with|of|and|or|a|an|the|your|my|in|on|that|which|using|built|every|any|all)\b)[\w.'’+,-]+\s+){0,6}"
    r"(?:self-?bot|\w*bot|template|boilerplate|game)\b(?!s\b|-)"
    r"(?!\s*(?:(?!(?:to|for|with|of|in|on|every|any|all|using)\b)[\w.'’-]+\s+){0,2}?(?:framework|library|libraries|lib|sdk|wrapper|api|maker|builder|toolkit|kit|creation|"
    r"development|developers?|handler|commands?|core|base|engine|platform|tools?|modules?|packages?|clients?|"
    r"interactions?|plugins?|extensions?|add-?ons?)\b)", re.I
)
DEPENDENCY = re.compile(
    r"\b(?:uses? (?:the |a )?|powered by |built (?:on|with|using) |"
    r"based on |compatibility with |for (?:the |a )?)(?:[\w.#+-]+ ){0,3}discord (?:api )?library\b"
    r"|\b(?:lavalink|music framework|command handler|sharding solution|library compatibility)\b", re.I
)
MARKDOWN_LINK = re.compile(r"!?\[([^\]\n]+)\]\(([^\s()]+)\)")
REFERENCE_TARGET = re.compile(r"^\s{0,3}\[([^\]\n]+)\]:[ \t]+<?([^\s>]+)>?", re.M)
REFERENCE_LINK = re.compile(r"\[([^\]\n]+)\]\[([^\]\n]*)\]")
FEATURES = {
    "Gateway": r"\bgateway\b",
    "Slash commands": r"\b(?:slash|application) commands?\b",
    "Components": r"\b(?:message components?|buttons|select menus|modals)\b",
    "Voice": r"\b(?:voice connections?|voice support|voice channels?|audio streaming)\b",
    "Webhooks": r"\bwebhooks?\b",
    "Sharding": r"\bshard(?:ing|s)?\b",
    "Rate limiting": r"\brate[ -]limit(?:ing|s)?\b",
}
EDITABLE = ("name", "description", "documentation", "changelog", "maintainers", "features", "parents")
LIST_FIELDS = ("features", "maintainers", "parents")
REPOSITORY_NAME = re.compile(r"[A-Za-z0-9-]+/[A-Za-z0-9_.-]+")


class ActivityItem(msgspec.Struct):
    number: int
    title: str
    state: str
    author: str
    updated: str
    labels: list[str]
    merged_at: str = ""
    merge_sha: str = ""
    base_branch: str = ""
    human_merge: bool = False


ACTIVITY_LIMIT = 15


class Commit(msgspec.Struct):
    sha: str
    message: str
    author: str
    login: str
    date: str
    url: str
    avatar: str = ""
    additions: int | None = None
    deletions: int | None = None
    bot: bool = False
    branch_merge: bool = False


class Fork(msgspec.Struct):
    repository: str
    description: str
    stars: int
    pushed: str
    avatar: str = ""


FORK_LIMIT = 20
RELEASE_SAMPLE = 20
BOT_AUTHOR = re.compile(r"\[bot\]$|^(?:dependabot|renovate|github-actions|pre-commit-ci|allcontributors|snyk-bot)\b", re.I)


def is_branch_merge(message: str, parents: int = 0) -> bool:
    headline = message.casefold()
    return not headline.startswith("merge pull request #") and (
        parents > 1 or headline.startswith(("merge branch ", "merge remote-tracking branch "))
    )


def human_pull(*actors: dict[str, Any] | None) -> bool:
    return any(actor and (login := actor.get("login")) and not BOT_AUTHOR.search(login)
               and (actor.get("__typename") or actor.get("type")) != "Bot" for actor in actors)


class StarWeek(msgspec.Struct, array_like=True):
    """New stars in one week (Sunday start, YYYY-MM-DD), from GitHub's stargazer history."""
    week: str
    total: int
    # New stars on each day of the week, Sunday first.
    days: list[int] = msgspec.field(default_factory=list)


class Person(msgspec.Struct, omit_defaults=True):
    login: str = ""  # GitHub username, when known for sure
    name: str = ""
    # maintainer, codeowner, author, sponsorable, owner, member, committer, team
    roles: list[str] = msgspec.field(default_factory=list)
    # Where each role was found: "README", "pyproject.toml", "CODEOWNERS", "FUNDING.yml", "organisation", "commits".
    sources: list[str] = msgspec.field(default_factory=list)
    commits: int = 0  # Among the past year's sampled commits, for committers.


class Pulse(msgspec.Struct):
    """Activity numbers behind the health indicator, from the same GraphQL request as the rest."""
    checked: str
    commits_quarter: int
    commits_year: int
    # Unique people among the newest (up to 100) commits of the past year; bots are left out.
    committers_year: int
    top_committer_share: float
    bot_share: float
    # Publish dates of the newest stable releases, newest first.
    releases: list[str]
    release_total: int
    closed_issues: int | None
    merged_pulls: int
    closed_pulls: int
    # People in the last 3 months, and the fewest people behind 80% of the past year's sampled commits.
    committers_quarter: int | None = None
    core_team: int | None = None
    # Where `releases` came from: "releases", "tags" or "changelog" ("" when none had dates).
    release_dates_from: str = ""
    # The most active committers among the past year's sampled commits: [login, name, commits], bots left out.
    top_committers: list[tuple[str, str, int]] = msgspec.field(default_factory=list)
    maintenance_commits: list[tuple[str, str]] | None = None


class HealthSnapshot(msgspec.Struct):
    score: int
    status: str
    verdict: str
    signals: dict[str, float]


class Library(msgspec.Struct):
    id: int
    repository: str
    name: str
    description: str
    language: str
    stars: int
    archived: bool
    fork: bool
    pushed: str
    license: str
    documentation: str
    changelog: str
    release: str
    release_url: str
    released: str
    maintainers: list[str]
    features: list[str]
    evidence: str
    checked: str
    parents: list[str] = msgspec.field(default_factory=list)
    fork_parent: str = ""
    fork_source: str = ""
    fork_count: int | None = None
    open_items: int | None = None
    created: str = ""
    default_branch: str = ""
    homepage: str = ""
    topics: list[str] = msgspec.field(default_factory=list)
    packages: list[Package] = msgspec.field(default_factory=list)
    release_source: str = ""
    avatar: str = ""
    banner: str = ""
    recent_issues: list[ActivityItem] | None = None
    recent_pulls: list[ActivityItem] | None = None
    # GitHub's totals of open issues and open pull requests (None until fetched).
    open_issue_count: int | None = None
    open_pull_count: int | None = None
    latest_commit: Commit | None = None
    top_forks: list[Fork] | None = None
    recent_commits: list[Commit] | None = None
    pulse: Pulse | None = None
    # Up to 30 weeks of new stars, newest first. GitHub no longer lists stargazers, only these totals.
    star_weeks: list[StarWeek] | None = None
    # Which version of the package-file reader produced `packages`; an older one means read them again.
    manifest_version: int = 0
    # Everyone the repository names, with what they do and where that was found (see people.py).
    people: list[Person] = msgspec.field(default_factory=list)
    # "Organization" or "User", and how many public members an organisation shows.
    owner_type: str = ""
    owner_name: str = ""
    member_total: int = 0
    manually_added: str = ""
    discovered_at: str = ""
    health_snapshot: HealthSnapshot | None = None


class Change(msgspec.Struct):
    """One library's changes in a refresh, in plain words (for the public "What's new")."""
    id: int
    repository: str
    name: str
    items: list[str] = msgspec.field(default_factory=list)
    release: str = ""
    health: list[str] = msgspec.field(default_factory=list)


class ScanRun(msgspec.Struct):
    """What one refresh or discovery run did, for the owner's history in Settings."""
    action: str
    trigger: str
    started: str
    finished: str = ""
    total: int = 0
    refreshed: int = 0
    failed: int = 0
    added: list[str] = msgspec.field(default_factory=list)
    gone: list[str] = msgspec.field(default_factory=list)
    updated: int = 0
    new_commits: int = 0
    new_releases: list[str] = msgspec.field(default_factory=list)
    star_change: int = 0
    message: str = ""
    library: int = 0
    changes: list[Change] = msgspec.field(default_factory=list)


class RunLog:
    """Timestamped lines about one run, written as they happen so the owner can follow a run live.
    Runtime-only: the published snapshot drops this table."""

    LIMIT = 600

    def __init__(self, started: str) -> None:
        self.started = started
        self.count = 0
        with closing(sqlite3.connect(CATALOG)) as db, db:
            db.execute("""
                CREATE TABLE IF NOT EXISTS scan_logs (
                    started TEXT NOT NULL, line INTEGER NOT NULL, at TEXT NOT NULL, level TEXT NOT NULL,
                    text TEXT NOT NULL, PRIMARY KEY (started, line)
                ) WITHOUT ROWID
            """)

    def add(self, text: str, level: str = "info") -> None:
        if self.count >= self.LIMIT:
            return
        self.count += 1
        if self.count == self.LIMIT:
            text, level = "Log full: later lines were left out.", "warn"
        log.info("%s", text)
        with closing(sqlite3.connect(CATALOG)) as db, db:
            db.execute("INSERT OR REPLACE INTO scan_logs VALUES (?, ?, ?, ?, ?)",
                       (self.started, self.count, datetime.now(UTC).isoformat(timespec="seconds"), level, text[:500]))


def running_scan() -> dict[str, str] | None:
    """The run in progress, if any: {"started": ..., "action": ...}."""
    with closing(sqlite3.connect(CATALOG)) as db:
        try:
            row = db.execute("SELECT value FROM scan_state WHERE key = 'running'").fetchone()
        except sqlite3.OperationalError:
            return None
    return msgspec.json.decode(row[0]) if row else None


def run_log(started: str) -> list[dict[str, str]]:
    with closing(sqlite3.connect(CATALOG)) as db:
        try:
            rows = db.execute("SELECT at, level, text FROM scan_logs WHERE started = ? ORDER BY line", (started,)).fetchall()
        except sqlite3.OperationalError:
            return []
    return [{"at": at, "level": level, "text": text} for at, level, text in rows]


def prune_logs(keep: list[str]) -> None:
    with closing(sqlite3.connect(CATALOG)) as db, db:
        try:
            known = {row[0] for row in db.execute("SELECT DISTINCT started FROM scan_logs")}
        except sqlite3.OperationalError:
            return
        db.executemany("DELETE FROM scan_logs WHERE started = ?", ((started,) for started in known - set(keep)))


# Raise when the package-file reader changes, so every library's files are read again on its next refresh.
MANIFEST_VERSION = 2
REFRESH_INTERVALS = (6, 12, 24, 48, 72)
DISCOVER_INTERVALS = (1, 3, 7, 14, 30)
HISTORY_LIMIT = 30


class Catalog(msgspec.Struct):
    libraries: dict[int, Library] = msgspec.field(default_factory=dict)
    edits: dict[int, dict[str, str]] = msgspec.field(default_factory=dict)
    discovery_page: int = 1
    message: str = ""
    updated: str = ""
    excluded: list[int] = msgspec.field(default_factory=list)
    refresh_hours: int = 12
    discover_days: int = 7
    paused: bool = False
    # Restarting the schedule counts its waits from this moment instead of the last run.
    schedule_anchor: str = ""
    history: list[ScanRun] = msgspec.field(default_factory=list)

    def add_manually(self, library: Library) -> None:
        if library.id not in self.libraries:
            library.manually_added = now()
            self.libraries[library.id] = library


def now() -> str:
    return datetime.now(UTC).isoformat()


def load() -> Catalog:
    if not CATALOG.is_file():
        return Catalog()
    with closing(sqlite3.connect(CATALOG)) as db, db:
        db.execute("BEGIN")
        values = dict(db.execute("SELECT key, value FROM scan_state"))
        return Catalog(
            libraries={
                key: msgspec.json.decode(value, type=Library)
                for key, value in db.execute("SELECT id, metadata FROM repositories")
            },
            edits={
                key: msgspec.json.decode(value, type=dict[str, str])
                for key, value in db.execute("SELECT repository_id, metadata FROM edits")
            },
            discovery_page=int(values.get("discovery_page", "1")),
            message=values.get("message", ""),
            updated=values.get("updated", ""),
            excluded=[key for key, in db.execute("SELECT repository_id FROM exclusions")],
            refresh_hours=int(values.get("refresh_hours", values.get("auto_hours", "12")) or "12"),
            discover_days=int(values.get("discover_days", "7")),
            paused=values.get("paused") == "1",
            schedule_anchor=values.get("schedule_anchor", ""),
            history=msgspec.json.decode(values.get("history", "[]"), type=list[ScanRun]),
        )


def star_history(days: int = 400) -> dict[int, list[tuple[str, int]]]:
    """Daily star counts per library, oldest first, as the catalog recorded them."""
    if not CATALOG.is_file():
        return {}
    since = (datetime.now(UTC) - timedelta(days=days)).date().isoformat()
    history: dict[int, list[tuple[str, int]]] = {}
    with closing(sqlite3.connect(CATALOG)) as db:
        try:
            rows = db.execute(
                "SELECT repository_id, day, stars FROM star_counts WHERE day >= ? ORDER BY repository_id, day", (since,),
            ).fetchall()
        except sqlite3.OperationalError:  # Not created until the first save with this version.
            return {}
    for key, day, stars in rows:
        history.setdefault(key, []).append((day, stars))
    return history


def first_catalog_days() -> dict[int, str]:
    """First recorded day for entries that appeared after star tracking began."""
    if not CATALOG.is_file():
        return {}
    with closing(sqlite3.connect(CATALOG)) as db:
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'star_counts'").fetchone():
            return {}
        return dict(db.execute("""
            SELECT repository_id, MIN(day) FROM star_counts
            GROUP BY repository_id HAVING MIN(day) > (SELECT MIN(day) FROM star_counts)
        """))


def save(catalog: Catalog) -> None:
    CATALOG.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(CATALOG)) as db, db:
        db.execute("PRAGMA foreign_keys = ON")
        db.executescript("""
            CREATE TABLE IF NOT EXISTS repositories (
                id INTEGER PRIMARY KEY, full_name TEXT NOT NULL, metadata BLOB NOT NULL
            );
            CREATE TABLE IF NOT EXISTS edits (
                repository_id INTEGER PRIMARY KEY REFERENCES repositories(id), metadata BLOB NOT NULL
            );
            CREATE TABLE IF NOT EXISTS exclusions (
                repository_id INTEGER PRIMARY KEY REFERENCES repositories(id)
            );
            CREATE TABLE IF NOT EXISTS scan_state (key TEXT PRIMARY KEY, value TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS star_counts (
                repository_id INTEGER NOT NULL, day TEXT NOT NULL, stars INTEGER NOT NULL,
                PRIMARY KEY (repository_id, day)
            ) WITHOUT ROWID;
        """)
        db.execute("BEGIN IMMEDIATE")
        db.execute("DELETE FROM edits")
        db.execute("DELETE FROM exclusions")
        db.execute("DELETE FROM repositories")
        db.executemany(
            "INSERT INTO repositories VALUES (?, ?, ?)",
            ((lib.id, lib.repository, msgspec.json.encode(lib)) for lib in catalog.libraries.values()),
        )
        # One star count per library per day (the day's last save wins), for the health trend.
        day = datetime.now(UTC).date().isoformat()
        db.executemany("INSERT OR REPLACE INTO star_counts VALUES (?, ?, ?)", (
            (lib.id, day, lib.stars) for lib in catalog.libraries.values()
        ))
        db.executemany("INSERT INTO edits VALUES (?, ?)", (
            (key, msgspec.json.encode(value)) for key, value in catalog.edits.items()
        ))
        db.executemany("INSERT INTO exclusions VALUES (?)", ((key,) for key in catalog.excluded))
        db.executemany("INSERT OR REPLACE INTO scan_state VALUES (?, ?)", (
            ("discovery_page", str(catalog.discovery_page)),
            ("message", catalog.message),
            ("updated", catalog.updated),
            ("refresh_hours", str(catalog.refresh_hours)),
            ("discover_days", str(catalog.discover_days)),
            ("paused", "1" if catalog.paused else "0"),
            ("schedule_anchor", catalog.schedule_anchor),
            ("history", msgspec.json.encode(catalog.history[:HISTORY_LIMIT]).decode()),
        ))


def acquire() -> TextIO | None:
    LOCK.parent.mkdir(parents=True, exist_ok=True)
    handle = LOCK.open("a")
    try:
        fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        handle.close()
        return None
    return handle


def safe_url(value: str) -> str:
    try:
        url = urlsplit(value)
        if url.scheme in ("https", "http") and url.hostname and not url.username and not url.password:
            return value
    except ValueError:
        pass
    return ""


def display(library: Library, overrides: dict[str, str]) -> dict[str, Any]:
    fields = msgspec.to_builtins(library)
    for field, value in overrides.items():
        fields[field] = (
            [part.strip() for part in value.split(",") if part.strip()]
            if field in LIST_FIELDS else value
        )
    return fields


def description_matches(description: str) -> bool:
    return bool(
        WRAPPER.search(description) and LIBRARY.search(description)
        and not PROJECT.search(description) and not DEPENDENCY.search(description)
    )


TOPIC_REJECT = re.compile(
    r"\b(?:self-?bot|bot\b(?!s? (?:framework|library|sdk))|transcript|viewer|blaster|spammer|rpc|"
    r"rich presence|activity|webhook|template|example|documentation)", re.I,
)


TOOL_DESCRIPTION = re.compile(
    r"\b(?:self-?bot|transcript|viewer|blaster|spammer|rich presence|activity|webhook|template|example)", re.I,
)


def topic_evidence(description: str, topics: Iterable[str]) -> bool:
    """A library topic counts only when the description also calls it a library and not a bot or tool."""
    return bool(
        LIBRARY_TOPICS.intersection(topics) and LIBRARY.search(description)
        and re.search(r"discord", description, re.I)
        and not PROJECT.search(description) and not DEPENDENCY.search(description)
        and not TOPIC_REJECT.search(description)
    )


NOT_BUILT_ON = re.compile(r"-?(?:inspired|like|style)\b|\b(?:inspired by|similar to|alternative to|port of|modell?ed on|instead of)\b", re.I)


def addon_parents(description: str, intro: list[str]) -> list[str]:
    if PROJECT.search(description):
        return []
    for line in (description, *intro[:8]):
        matches = list(PARENT_NAME.finditer(line))
        parents = []
        for marker in ADDON.finditer(line):
            for parent in matches:
                before = line[marker.end():parent.start()].strip() + " "
                after = line[parent.end():marker.start()]
                between = before if marker.end() < parent.start() else after
                if NOT_BUILT_ON.search(between) or NOT_BUILT_ON.match(line[parent.end():]):
                    continue  # "a discord.py-inspired framework", "similar to discord.js": not built on it.
                if (
                    marker.end() < parent.start() and ADDON_RELATION.fullmatch(before)
                ) or (
                    parent.end() <= marker.start() and ADDON_QUALIFIER.fullmatch(after)
                ):
                    parents.append(PARENTS[parent.group().casefold()])
                    suffix = line[parent.end():]
                    for extra in PARENT_NAME.finditer(suffix):
                        if re.fullmatch(r"(?:\s*[,/&+]\s*|\s+(?:and|or)\s+)+", suffix[:extra.start()]):
                            parents.append(PARENTS[extra.group().casefold()])
                        break
        if parents:
            return list(dict.fromkeys(parents))
    return []


README_SKIP = re.compile(r"^(?:#|\[|<|!|\||> \[|[-*+] |\d+[.)] |[\"'{}]|\w[\w-]*\s*[:=]\s*[\"'{\[])")


def readme_intro(readme: str) -> list[str]:
    """The README's opening prose: no headings, badges, images, tables, list items, code or settings.
    List items usually describe other things (dependencies, features), not the project itself."""
    lines, fenced = [], False
    for line in readme[:10_000].splitlines():
        stripped = line.strip()
        if stripped.startswith(("```", "~~~")):
            fenced = not fenced
            continue
        if stripped and not fenced and not line.startswith(("    ", "\t")) and not README_SKIP.match(stripped):
            lines.append(stripped)
    return "\n".join(lines)[:1600].splitlines()


class Detection(msgspec.Struct):
    """Whether discovery accepts a repository, and every rule it checked on the way."""
    accepted: bool
    evidence: str
    parents: list[str]
    topic_match: bool
    # (rule, outcome, detail); outcome is True (passed), False (failed) or None (didn't apply).
    steps: list[tuple[str, bool | None, str]]


def _hit(pattern: re.Pattern[str], text: str) -> str:
    match = pattern.search(text)
    return f"“{match.group().strip()}”" if match else ""


def detect(repo: dict[str, Any], readme: str, *, known: bool = False, previous_parents: tuple[str, ...] = ()) -> Detection:
    """Discovery's verdict on a repository from its GitHub metadata and README. `inspect` and the
    owner's detection check both use this, so the check always explains the real rules."""
    description = repo.get("description") or ""
    topics = repo.get("topics") or ()
    steps: list[tuple[str, bool | None, str]] = []
    if repo.get("private") or not repo.get("language"):
        steps.append(("Public with a detected language", False,
                      "The repository is private." if repo.get("private") else "GitHub detected no language for it."))
        return Detection(False, "", [], False, steps)
    steps.append(("Public with a detected language", True, repo["language"]))
    if repo.get("fork") and not known:
        # Search reaches thousands of untouched copies of popular libraries. A fork counts once someone
        # has pushed their own work to it and someone else has starred it.
        own_work = (repo.get("pushed_at") or "") > (repo.get("created_at") or "~")
        stars = int(repo.get("stargazers_count") or 0)
        if not (own_work and stars):
            steps.append(("A fork with its own changes", False, "Nothing pushed since it was forked" if not own_work else "No stars yet"))
            return Detection(False, "", [], False, steps)
        steps.append(("A fork with its own changes", True, f"Pushed to since forking, {stars:,} star{'s' if stars != 1 else ''}"))

    intro = readme_intro(readme)
    described = description_matches(description)
    parents = [] if known and not previous_parents else addon_parents(description, [] if described else intro)
    # A library's README naming itself ("discordgo helpers") doesn't make it an add-on of itself.
    parents = [parent for parent in parents if parent.casefold() != str(repo.get("full_name") or "").casefold()]
    where = "the description" if parents and addon_parents(description, []) else "the README intro" if parents else "an earlier approval"
    if not parents:
        parents = list(previous_parents)
    if parents:
        steps.append(("Add-on for a known library", True, f"{', '.join(parents)}, from {where}"))
    else:
        steps.append(("Add-on for a known library", False,
                      "The description calls itself a project, not an add-on: " + _hit(PROJECT, description) if PROJECT.search(description)
                      else "No add-on word (extension, plugin, cog, handler…) next to a known library's name"))

    topic_match = topic_evidence(description, topics)
    library_topics = sorted(LIBRARY_TOPICS.intersection(topics))
    if topic_match:
        steps.append(("Library topic", True, ", ".join(library_topics)))
    elif not library_topics:
        steps.append(("Library topic", False, "None of: " + ", ".join(sorted(LIBRARY_TOPICS))))
    else:
        reason = (
            "the description doesn't call it a wrapper, library, SDK, bindings or framework" if not LIBRARY.search(description)
            else "the description doesn't mention Discord" if not re.search(r"discord", description, re.I)
            else "the description reads as a project: " + _hit(PROJECT, description) if PROJECT.search(description)
            else "the description says it depends on a library: " + _hit(DEPENDENCY, description) if DEPENDENCY.search(description)
            else "the description names a rejected kind of tool: " + _hit(TOPIC_REJECT, description)
        )
        steps.append(("Library topic", False, f"Has {', '.join(library_topics)}, but {reason}"))

    if described:
        steps.append(("Description", True, f"{_hit(WRAPPER, description)} and {_hit(LIBRARY, description)}"))
    else:
        steps.append(("Description", False,
                      "Empty" if not description
                      else "No phrase like “Discord API wrapper” or “library for Discord”" if not WRAPPER.search(description)
                      else "Mentions Discord but never says wrapper, library, SDK, bindings or framework" if not LIBRARY.search(description)
                      else "Reads as a project: " + _hit(PROJECT, description) if PROJECT.search(description)
                      else "Depends on a library rather than being one: " + _hit(DEPENDENCY, description)))

    blocked = PROJECT.search(description) or DEPENDENCY.search(description) or (
        # A README line can't overrule a description that says it's another kind of tool, like an activity changer.
        bool(description) and TOOL_DESCRIPTION.search(description))
    intro_line = next((line for line in intro[:8] if description_matches(line)), "")
    if described:
        steps.append(("README intro", None, "Not needed, the description already matched"))
    elif blocked:
        steps.append(("README intro", False, "Skipped: the description rules it out (" + (_hit(PROJECT, description) or _hit(DEPENDENCY, description)) + ")"))
    elif intro_line:
        steps.append(("README intro", True, intro_line[:240]))
    else:
        steps.append(("README intro", False, "None of the first 8 prose lines describe a Discord library" if intro else "No README prose to read"))

    accepted = bool(known or parents or topic_match or described or (not blocked and intro_line))
    if known:
        steps.append(("Known repository", True, "Seeded, already in the catalog or approved from a suggestion"))
    evidence = (
        "GitHub description or README" if parents else "GitHub description" if described
        else "GitHub topics" if topic_match else "Known repository" if known else "README"
    ) if accepted else ""
    return Detection(accepted, evidence, parents, topic_match, steps)


def repository_banner(readme: str, repository: str, branch: str) -> str:
    raw_root = f"https://raw.githubusercontent.com/{repository}/{quote(branch, safe='')}/"
    markdown = re.findall(r"!\[([^\]\n]*)\]\(<?([^\s)>]+)", readme[:18_000])
    html_images = re.findall(r"<img\b[^>]+>", readme[:18_000], re.I)
    for image in html_images:
        alt = re.search(r'\balt=["\']([^"\']*)', image, re.I)
        source = re.search(r'\bsrc=["\']([^"\']*)', image, re.I)
        if source:
            markdown.append((alt[1] if alt else "", source[1]))
    for label, target in markdown:
        if not re.search(r"\b(?:banner|hero|header|cover|logo)\b", label + " " + target, re.I):
            continue
        try:
            if target.startswith("/") and not target.startswith("//"):
                target = target.lstrip("/")
            url = safe_url(urljoin(raw_root, target))
        except ValueError:
            continue
        parsed = urlsplit(url)
        if parsed.scheme == "https" and parsed.hostname in (
            "raw.githubusercontent.com", "user-images.githubusercontent.com", "images.githubusercontent.com",
        ):
            return url
        if parsed.hostname == "github.com" and parsed.path.startswith("/user-attachments/assets/"):
            return url
    return ""


GRAPHQL_READMES = ("README.md", "README.rst", "README", "README.txt", "README.adoc", "README.markdown")
GRAPHQL_README_FIELDS = "\n".join(
    f'readme{index}: object(expression: "HEAD:{name}") {{ ... on Blob {{ text byteSize isBinary isTruncated }} }}'
    for index, name in enumerate(GRAPHQL_READMES)
)
GRAPHQL_DETAILS = """
    databaseId name nameWithOwner description primaryLanguage { name } stargazerCount
    isArchived isFork isPrivate pushedAt createdAt homepageUrl hasIssuesEnabled forkCount
    licenseInfo { spdxId }
    owner {
      avatarUrl __typename login
      ... on User { name }
      ... on Organization { name membersWithRole(first: 40) { totalCount nodes { login name } } }
    }
    codeownersRoot: object(expression: "HEAD:CODEOWNERS") { ... on Blob { text } }
    codeownersGithub: object(expression: "HEAD:.github/CODEOWNERS") { ... on Blob { text } }
    codeownersDocs: object(expression: "HEAD:docs/CODEOWNERS") { ... on Blob { text } }
    funding: object(expression: "HEAD:.github/FUNDING.yml") { ... on Blob { text } }
    maintainersFile: object(expression: "HEAD:MAINTAINERS") { ... on Blob { text } }
    maintainersMarkdown: object(expression: "HEAD:MAINTAINERS.md") { ... on Blob { text } }
    authorsFile: object(expression: "HEAD:AUTHORS") { ... on Blob { text } }
    authorsMarkdown: object(expression: "HEAD:AUTHORS.md") { ... on Blob { text } }
    parent { nameWithOwner isFork }
    repositoryTopics(first: 20) { nodes { topic { name } } pageInfo { hasNextPage } }
    latestRelease { isDraft isPrerelease tagName publishedAt url }
    tags: refs(first: 50, refPrefix: "refs/tags/", orderBy: {field: TAG_COMMIT_DATE, direction: DESC}) {
      nodes { name }
      pageInfo { hasNextPage }
    }
    root: object(expression: "HEAD:") { ... on Tree { entries { name mode type } } }
    docs: object(expression: "HEAD:docs") { ... on Tree { entries { name } } }
    github: object(expression: "HEAD:.github") { ... on Tree { entries { name } } }
""" + GRAPHQL_README_FIELDS
CHANGELOG_PATHS = (
    "CHANGELOG.md", "CHANGELOG.rst", "CHANGELOG", "CHANGES.md", "CHANGES.rst", "HISTORY.md", "HISTORY.rst",
    "NEWS.md", "docs/changelog.md", "docs/changelog.rst", "docs/CHANGELOG.md", "docs/whats_new.rst",
    "docs/whats-new.md", "docs/changes.rst", "docs/history.rst",
)
CHANGELOG_FIELDS = " ".join(
    f'changelog{index}: object(expression: "HEAD:{path}") {{ ... on Blob {{ text isTruncated }} }}'
    for index, path in enumerate(CHANGELOG_PATHS)
)
STABLE_TAG = re.compile(r"(?:^|[^0-9a-z])v?(\d+\.\d+(?:\.\d+){0,2})$", re.I)
CHANGELOG_DATE = re.compile(
    r"\b(20\d\d)[-./](0[1-9]|1[0-2])[-./](0[1-9]|[12]\d|3[01])\b"
    r"|\b(\d{1,2})(?:st|nd|rd|th)? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (20\d\d)\b"
    r"|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?,? (20\d\d)\b", re.I,
)
CHANGELOG_VERSION = re.compile(r"\bv?\d+\.\d+(?:\.\d+)?\b")
MONTHS = ("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")


def tag_dates(refs: dict[str, Any] | None) -> list[str]:
    """Dates of stable version tags (annotated tag date, else the tagged commit's), newest first."""
    dates = []
    for node in (refs or {}).get("nodes") or []:
        if not node or not STABLE_TAG.search(node["name"]):
            continue
        target = node.get("target") or {}
        stamp = (target.get("tagger") or {}).get("date") or target.get("committedDate") or (target.get("target") or {}).get("committedDate")
        if stamp:
            dates.append(stamp[:10])
    return sorted(set(dates), reverse=True)


def changelog_dates(text: str) -> list[str]:
    """Dates on changelog lines that also name a version, e.g. "## [2.1.0] - 2024-05-02"."""
    dates = set()
    for line in text[:400_000].splitlines():
        if len(line) > 160 or not CHANGELOG_VERSION.search(line):
            continue
        match = CHANGELOG_DATE.search(line)
        if not match:
            continue
        g = match.groups()
        if g[0]:
            year, month, day = g[0], g[1], g[2]
        elif g[3]:
            year, month, day = g[5], f"{MONTHS.index(g[4][:3].lower()) + 1:02}", f"{int(g[3]):02}"
        else:
            year, month, day = g[8], f"{MONTHS.index(g[6][:3].lower()) + 1:02}", f"{int(g[7]):02}"
        try:
            dates.add(datetime(int(year), int(month), int(day)).date().isoformat())
        except ValueError:
            continue
    return sorted(dates, reverse=True)


GRAPHQL_PULSE = f"""
    pulseQuarter: defaultBranchRef {{ target {{ ... on Commit {{ history(since: $quarter, first: 100) {{
      totalCount nodes {{ author {{ email name user {{ login }} }} }}
    }} }} }} }}
    pulseYear: defaultBranchRef {{ target {{ ... on Commit {{ history(since: $year, first: 100) {{
      totalCount nodes {{
        oid committedDate messageHeadline parents(first: 1) {{ totalCount }}
        author {{ email name user {{ login name }} }}
      }}
    }} }} }} }}
    releaseLog: releases(first: {RELEASE_SAMPLE}, orderBy: {{field: CREATED_AT, direction: DESC}}) {{
      totalCount nodes {{ publishedAt isDraft isPrerelease }}
    }}
    tagLog: refs(refPrefix: "refs/tags/", first: 40, orderBy: {{field: TAG_COMMIT_DATE, direction: DESC}}) {{
      totalCount nodes {{ name target {{
        ... on Commit {{ committedDate }}
        ... on Tag {{ tagger {{ date }} target {{ ... on Commit {{ committedDate }} }} }}
      }} }}
    }}
    {CHANGELOG_FIELDS}
    closedIssues: issues(states: [CLOSED]) @include(if: $issues) {{ totalCount }}
    mergedPulls: pullRequests(states: [MERGED]) {{ totalCount }}
    closedPulls: pullRequests(states: [CLOSED]) {{ totalCount }}
"""


def graphql_pulse(repo: dict[str, Any]) -> Pulse | None:
    """The health numbers from a repository query, or None when GitHub left any of them out."""
    def history(alias: str) -> dict[str, Any] | None:
        return ((repo.get(alias) or {}).get("target") or {}).get("history")

    quarter, year = history("pulseQuarter"), history("pulseYear")
    releases = repo.get("releaseLog")
    merged, closed = repo.get("mergedPulls"), repo.get("closedPulls")
    if not (quarter and year and releases and merged and closed):
        return None
    def authors(nodes: list[Any]) -> tuple[list[str], int]:
        people, bots = [], 0
        for node in nodes:
            author = (node or {}).get("author") or {}
            login = (author.get("user") or {}).get("login") or ""
            identity = login or author.get("email") or author.get("name") or ""
            if BOT_AUTHOR.search(login or author.get("name") or ""):
                bots += 1
            elif identity:
                people.append(identity.casefold())
        return people, bots

    year_nodes = year.get("nodes") or []
    maintenance_commits = []
    for node in year_nodes:
        if not node or not node.get("committedDate"):
            continue
        author = node.get("author") or {}
        identity = (author.get("user") or {}).get("login") or author.get("name") or ""
        if not BOT_AUTHOR.search(identity) and not is_branch_merge(
            node.get("messageHeadline") or "", (node.get("parents") or {}).get("totalCount") or 0,
        ):
            maintenance_commits.append((node["oid"], node["committedDate"]))
    people, bots = authors(year_nodes)
    recent, _ = authors(quarter.get("nodes") or [])
    # Who those commits came from, with a GitHub account: [login, display name, commits].
    active: Counter[str] = Counter()
    names: dict[str, str] = {}
    for node in year.get("nodes") or []:
        author = (node or {}).get("author") or {}
        user = author.get("user") or {}
        if (login := user.get("login")) and not BOT_AUTHOR.search(login):
            active[login] += 1
            names.setdefault(login, user.get("name") or author.get("name") or "")
    top_committers = [(login, names[login], count) for login, count in active.most_common(8)]
    sampled = len(people) + bots
    counts = sorted(Counter(people).values(), reverse=True)
    core, covered = 0, 0
    for count in counts:
        if covered >= 0.8 * len(people):
            break
        core, covered = core + 1, covered + count
    closed_issues = repo.get("closedIssues")
    release_dates = [
        node["publishedAt"][:10] for node in releases.get("nodes") or []
        if node and node.get("publishedAt") and not node["isDraft"] and not node["isPrerelease"]
    ]
    release_count, source = releases["totalCount"], "releases" if release_dates else ""
    if not release_dates and (tags := tag_dates(repo.get("tagLog"))):
        release_dates, release_count, source = tags[:RELEASE_SAMPLE], len(tags), "tags"
    if not release_dates:
        for index in range(len(CHANGELOG_PATHS)):
            blob = repo.get(f"changelog{index}") or {}
            if blob.get("text") and (found := changelog_dates(blob["text"])):
                release_dates, release_count, source = found[:RELEASE_SAMPLE], len(found), "changelog"
                break
    return Pulse(
        checked=now(), commits_quarter=quarter["totalCount"], commits_year=year["totalCount"],
        committers_year=len(counts), top_committer_share=round(counts[0] / len(people), 3) if people else 0.0,
        bot_share=round(bots / sampled, 3) if sampled else 0.0,
        releases=release_dates, release_total=release_count, release_dates_from=source,
        closed_issues=closed_issues["totalCount"] if closed_issues else None,
        merged_pulls=merged["totalCount"], closed_pulls=closed["totalCount"],
        committers_quarter=len(set(recent)), core_team=core, top_committers=top_committers,
        maintenance_commits=maintenance_commits,
    )


class GitHub:
    def __init__(
        self, session: aiohttp.ClientSession, token: str, on_wait: Callable[[str], None] | None = None,
    ):
        self.session = session
        self.authorization = {"Authorization": f"Bearer {token}"} if token else {}
        self.requests = asyncio.Semaphore(10)
        # What a run asked GitHub for, for its log: requests per API, answers from cache, GraphQL points.
        self.stats: Counter[str] = Counter()
        self.on_wait = on_wait
        self.rate_waits: dict[tuple[str, bool], float] = {}
        self.secondary_wait = 0.0
        self.reported_wait = 0.0

        if not CATALOG.is_file():
            save(Catalog())
        with closing(sqlite3.connect(CATALOG)) as db, db:
            db.execute("""
                CREATE TABLE IF NOT EXISTS github_http_cache (
                    key BLOB PRIMARY KEY, repository TEXT NOT NULL, etag TEXT,
                    modified TEXT, body BLOB NOT NULL, link TEXT NOT NULL, accessed REAL NOT NULL
                )
            """)

    def prune_cache(self, catalog: Catalog) -> None:
        names = {lib.repository.lower() for lib in catalog.libraries.values()}
        names.update(str(key) for key in catalog.libraries)
        with closing(sqlite3.connect(CATALOG)) as db, db:
            stale = db.execute("SELECT DISTINCT repository FROM github_http_cache WHERE repository != ''")
            db.executemany("DELETE FROM github_http_cache WHERE repository = ?", (
                (name,) for name, in stale.fetchall() if name not in names
            ))
            db.execute("""
                DELETE FROM github_http_cache WHERE key IN (
                    SELECT key FROM github_http_cache ORDER BY accessed DESC LIMIT -1 OFFSET 10000
                )
            """)

    def remember_limit(self, bucket: tuple[str, bool], remaining: int, reset: int, limit: int) -> None:
        reserve = min(100, max(1, limit // 10))
        if remaining < reserve:
            self.rate_waits[bucket] = max(self.rate_waits.get(bucket, 0), reset + 1)

    async def prime_limits(self) -> None:
        # This endpoint does not spend primary quota. A scan can start with an exhausted token.
        try:
            async with self.request("GET", "/rate_limit", headers=self.authorization) as response:
                response.raise_for_status()
                resources = (await response.json())["resources"]
                for resource in ("core", "search", "graphql"):
                    if limit := resources.get(resource):
                        self.remember_limit(
                            (resource, bool(self.authorization)), limit["remaining"], limit["reset"], limit["limit"],
                        )
        except (aiohttp.ClientError, TimeoutError, ValueError, KeyError) as exc:
            log.info("Could not read GitHub rate limits: %s", exc)

    @asynccontextmanager
    async def request(
        self, method: str, path: str, *, headers: dict[str, str], **kwargs: Any,
    ) -> AsyncIterator[aiohttp.ClientResponse]:
        authenticated = "Authorization" in headers
        resource = "graphql" if method == "POST" else "search" if path.startswith("/search/") else "core"
        bucket = resource, authenticated
        secondary_retries = 0
        while True:
            async with self.requests:
                deadline = max(self.rate_waits.get(bucket, 0), self.secondary_wait)
                if deadline <= time.time():
                    self.stats[resource] += 1
                    async with self.session.request(method, path, headers=headers, **kwargs) as response:
                        remaining = response.headers.get("X-RateLimit-Remaining", "")
                        reset = response.headers.get("X-RateLimit-Reset", "")
                        limit = response.headers.get("X-RateLimit-Limit", "")
                        ceiling = int(limit) if limit.isdecimal() else (5000 if authenticated else 60)
                        if remaining.isdecimal() and reset.isdecimal() and path != "/rate_limit":
                            self.remember_limit(bucket, int(remaining), int(reset), ceiling)
                        retry_after = response.headers.get("Retry-After", "")
                        errors: list[str] = []
                        if response.status == 403 or (resource == "graphql" and response.status == 200):
                            try:
                                payload = await response.json(content_type=None)
                            except (ValueError, TypeError):
                                payload = None
                            if isinstance(payload, dict):
                                if response.status == 403:
                                    errors.append(str(payload.get("message", "")))
                                else:
                                    errors.extend(str(error.get("message", "")) for error in payload.get("errors") or [])
                        primary = remaining == "0" and (response.status in (403, 429) or bool(errors))
                        secondary = bool(retry_after) or response.status == 429 or any(
                            "secondary rate limit" in error.lower() or "abuse detection" in error.lower()
                            for error in errors
                        )
                        if secondary and (not primary or retry_after):
                            if secondary_retries >= 6:
                                yield response
                                return
                            delay = int(retry_after) if retry_after.isdecimal() else 60 * 2 ** secondary_retries
                            self.secondary_wait = max(self.secondary_wait, time.time() + max(1, delay))
                            secondary_retries += 1
                        if not primary and not secondary:
                            yield response
                            return
                        if primary and not reset.isdecimal():
                            self.rate_waits[bucket] = time.time() + 60
                    continue
            if deadline > self.reported_wait:
                self.reported_wait = deadline
                until = datetime.fromtimestamp(deadline, UTC).strftime("%Y-%m-%d %H:%M:%S UTC")
                message = f"GitHub rate limit paused requests until {until}."
                log.info("%s", message)
                if self.on_wait:
                    self.on_wait(message)
            await asyncio.sleep(max(0, deadline - time.time()))

    async def rest(
        self, path: str, *, optional: bool, raw: bool, params: dict[str, str],
    ) -> tuple[bytes | None, str]:
        headers = {"Accept": "application/vnd.github.raw+json"} if raw else {}
        match = re.match(r"^/(?:repos/([^/]+/[^/]+)|repositories/(\d+))(?:/|$)", path)
        repository = next((group.lower() for group in match.groups() if group), "") if match else ""
        for auth in (self.authorization, {}) if self.authorization else ({},):
            key = msgspec.json.encode((path, sorted(params.items()), raw, bool(auth)))
            with closing(sqlite3.connect(CATALOG)) as db:
                cached = db.execute(
                    "SELECT etag, modified, body, link FROM github_http_cache WHERE key = ?", (key,),
                ).fetchone()
            conditional: dict[str, str] = {}
            if cached:
                etag, modified, _, _ = cached
                if etag:
                    conditional["If-None-Match"] = etag
                if modified:
                    conditional["If-Modified-Since"] = modified
            async with self.request("GET", path, params=params, headers=headers | auth | conditional) as response:
                if auth and repository and response.status in (401, 403):
                    if not response.headers.get("Retry-After") and self.secondary_wait <= time.time():
                        continue
                if response.status == 304 and cached:
                    self.stats["cached"] += 1
                    link = response.headers.get("Link", cached[3])
                    with closing(sqlite3.connect(CATALOG)) as db, db:
                        db.execute("""
                            UPDATE github_http_cache SET etag = COALESCE(?, etag),
                            modified = COALESCE(?, modified), link = ?, accessed = julianday('now') WHERE key = ?
                        """, (response.headers.get("ETag"), response.headers.get("Last-Modified"), link, key))
                    return cached[2], link
                if optional and response.status in (404, 409):
                    if cached:
                        with closing(sqlite3.connect(CATALOG)) as db, db:
                            db.execute("DELETE FROM github_http_cache WHERE key = ?", (key,))
                    return None, ""
                response.raise_for_status()
                if raw:
                    try:
                        body = await response.content.readexactly(96_000)
                    except asyncio.IncompleteReadError as exc:
                        body = exc.partial
                else:
                    body = await response.read()
                link = response.headers.get("Link", "")
                etag = response.headers.get("ETag")
                modified = response.headers.get("Last-Modified")
                if etag or modified or cached:
                    with closing(sqlite3.connect(CATALOG)) as db, db:
                        if etag or modified:
                            db.execute("""
                                INSERT OR REPLACE INTO github_http_cache VALUES (?, ?, ?, ?, ?, ?, julianday('now'))
                            """, (key, repository, etag, modified, body, link))
                        else:
                            db.execute("DELETE FROM github_http_cache WHERE key = ?", (key,))
                return body, link
        return None, ""

    async def get(self, path: str, *, optional: bool = False, raw: bool = False, **params: str) -> Any:
        body, _ = await self.rest(path, optional=optional, raw=raw, params=params)
        if body is None:
            return None
        return body.decode("utf-8", errors="replace") if raw else msgspec.json.decode(body)

    async def star_weeks(self, path: str) -> list[StarWeek] | None:
        """GitHub's weekly star counts (the first page, about seven months). Unstars aren't subtracted."""
        try:
            page = await self.get(path + "/stargazers/history", optional=True)
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return None
        if not isinstance(page, list):
            return None
        return [
            StarWeek(
                datetime.fromtimestamp(item["week"], UTC).date().isoformat(), int(item.get("total") or 0),
                [int(day) for day in item.get("days") or []][:7],
            )
            for item in page if isinstance(item, dict) and isinstance(item.get("week"), int)
        ]

    async def open_pull_total(self, path: str) -> int | None:
        """Query one open pull request per page and read the last page from Link."""
        try:
            body, link = await self.rest(
                path + "/pulls", optional=True, raw=False, params={"state": "open", "per_page": "1"},
            )
            if body is not None:
                last = re.search(r'[?&]page=(\d+)>; rel="last"', link)
                return int(last.group(1)) if last else len(msgspec.json.decode(body))
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return None
        return None

    async def read_badge(self, url: str) -> str:
        try:
            async with self.requests, self.session.get(
                url, allow_redirects=False, timeout=aiohttp.ClientTimeout(total=3),
            ) as response:
                if response.status != 200:
                    return ""
                content = await response.content.readexactly(16_384)
        except asyncio.IncompleteReadError as exc:
            content = exc.partial
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return ""
        return badge_version(content.decode(errors="replace"))

    async def version_evidence(
        self, path: str, base: str, project: str, default_branch: str, readme: str,
        tags: list[dict[str, str]] | None = None,
    ) -> tuple[str, str, str]:
        if tags is None:
            tags = await self.get(path + "/tags", optional=True, per_page="50") or []
        candidates = [
            (version, f"{base}/tree/{quote(tag['name'], safe='')}", "Tag")
            for tag in tags if (version := ref_version(tag["name"], project))
        ]
        static_badges, remote_badges = badge_sources(readme)
        candidates.extend((value, base + "#readme", "Badge") for value in static_badges)
        if not any(version_key(value)[0] for value, _, _ in candidates):
            versions = await asyncio.gather(*(self.read_badge(url) for url in remote_badges))
            candidates.extend((value, base + "#readme", "Badge") for value in versions if value)
        if candidates:
            return max(candidates, key=lambda item: version_key(item[0]))
        branches = await self.get(path + "/branches", optional=True, per_page="50") or []
        names = dict.fromkeys([default_branch, *(branch["name"] for branch in branches)])
        branch_candidates = [
            (version, f"{base}/tree/{quote(name, safe='')}", "Branch")
            for name in names if (version := ref_version(name, project))
        ]
        return max(branch_candidates, key=lambda item: version_key(item[0]), default=("", "", ""))

    async def graphql_repository(
        self, repository: str, *, details: bool = False, issues_enabled: bool = True,
    ) -> dict[str, Any]:
        if not self.authorization:
            return {}
        owner, name = repository.split("/", 1)
        query = """
          query($owner: String!, $name: String!, $count: Int!, $issues: Boolean!, $quarter: GitTimestamp!, $year: GitTimestamp!) {
            rateLimit { cost }
            repository(owner: $owner, name: $name) {
              __DETAILS__
              defaultBranchRef { name target { ... on Commit { history(first: $count) { nodes {
                oid message committedDate url additions deletions parents(first: 1) { totalCount }
                author { name avatarUrl user { login } }
              } } } } }
              issues(first: $count, orderBy: {field: UPDATED_AT, direction: DESC}) @include(if: $issues) {
                nodes { number title state updatedAt author { login } labels(first: 6) { nodes { name } } }
              }
              pullRequests(first: $count, orderBy: {field: UPDATED_AT, direction: DESC}) {
                nodes { number title state isDraft updatedAt __MERGE__ labels(first: 6) { nodes { name } } }
              }
              openIssues: issues(states: [OPEN]) { totalCount }
              openPulls: pullRequests(states: [OPEN]) { totalCount }
              recentMerged: pullRequests(first: $count, states: [MERGED], orderBy: {field: UPDATED_AT, direction: DESC}) {
                nodes { number title state updatedAt __MERGE__ labels(first: 6) { nodes { name } } }
              }
              __PULSE__
            }
          }
        """
        query = query.replace("__DETAILS__", GRAPHQL_DETAILS if details else "").replace("__PULSE__", GRAPHQL_PULSE)
        query = query.replace("__MERGE__", """
            mergedAt baseRefName mergeCommit { oid }
            author { login __typename } mergedBy { login __typename }
        """)
        today = datetime.now(UTC).replace(microsecond=0)
        try:
            async with self.request(
                "POST", "/graphql", headers=self.authorization, allow_redirects=False,
                json={"query": query, "variables": {
                    "owner": owner, "name": name, "count": ACTIVITY_LIMIT, "issues": issues_enabled,
                    "quarter": (today - timedelta(days=90)).isoformat(),
                    "year": (today - timedelta(days=365)).isoformat(),
                }},
            ) as response:
                response.raise_for_status()
                data = await response.json()
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return {}
        self.stats["points"] += int(((data.get("data") or {}).get("rateLimit") or {}).get("cost") or 0)
        if details and data.get("errors"):
            return {}
        return (data.get("data") or {}).get("repository") or {}

    README_NAMES = ("README.md", "readme.md", "Readme.md", "README.rst", "README", "README.markdown", "README.txt")

    async def readmes(self, repositories: list[str], batch: int = 25) -> dict[str, str]:
        """READMEs of many repositories through GraphQL, 25 to a query (about one point each) instead of a
        REST request per repository. Ones whose README has another name or place fall back to REST."""
        found: dict[str, str] = {}
        valid = [name for name in dict.fromkeys(repositories) if re.fullmatch(r"[\w.-]+/[\w.-]+", name)]

        async def one(chunk: list[str]) -> None:
            parts = []
            for index, name in enumerate(chunk):
                owner, repo = name.split("/", 1)
                files = " ".join(
                    f'f{number}: object(expression: "HEAD:{file}") {{ ... on Blob {{ text }} }}'
                    for number, file in enumerate(self.README_NAMES)
                )
                parts.append(f'r{index}: repository(owner: "{owner}", name: "{repo}") {{ {files} }}')
            query = "query { rateLimit { cost } " + " ".join(parts) + " }"
            try:
                async with self.request("POST", "/graphql", headers=self.authorization, json={"query": query}) as response:
                    response.raise_for_status()
                    data = await response.json()
            except (aiohttp.ClientError, TimeoutError, ValueError):
                return
            self.stats["points"] += int(((data.get("data") or {}).get("rateLimit") or {}).get("cost") or 0)
            for index, name in enumerate(chunk):
                node = (data.get("data") or {}).get(f"r{index}") or {}
                text = next((blob["text"] for key in sorted(node) if (blob := node[key]) and blob.get("text")), None)
                if text is not None:
                    found[name] = text[:96_000]

        if self.authorization:
            await asyncio.gather(*(one(valid[start:start + batch]) for start in range(0, len(valid), batch)))
        missing = [name for name in valid if name not in found]
        texts = await asyncio.gather(*(self.get(f"/repos/{name}/readme", optional=True, raw=True) for name in missing),
                                     return_exceptions=True)
        for name, text in zip(missing, texts):
            found[name] = text if isinstance(text, str) else ""
        return found

    def graphql_metadata(self, repo: dict[str, Any], expected_id: int) -> dict[str, Any] | None:
        branch = (repo.get("defaultBranchRef") or {}).get("name")
        open_issues = (repo.get("openIssues") or {}).get("totalCount")
        open_pulls = (repo.get("openPulls") or {}).get("totalCount")
        topics = repo.get("repositoryTopics") or {}
        if (
            repo.get("databaseId") != expected_id or not branch or not repo.get("pushedAt")
            or open_issues is None or open_pulls is None or topics["pageInfo"]["hasNextPage"]
        ):
            return None
        # GraphQL hides existing issues when the issue tracker is disabled.
        if not repo["hasIssuesEnabled"]:
            return None
        avatar = re.sub(
            r"^(https://avatars[.]githubusercontent[.]com/u/[0-9]+)[?]u=[^&]+&v=4$",
            r"\1?v=4", repo["owner"]["avatarUrl"],
        )
        metadata = {
            "id": expected_id, "name": repo["name"], "full_name": repo["nameWithOwner"],
            "description": repo["description"], "language": (repo.get("primaryLanguage") or {}).get("name"),
            "stargazers_count": repo["stargazerCount"], "archived": repo["isArchived"],
            "fork": repo["isFork"], "private": repo["isPrivate"], "pushed_at": repo["pushedAt"],
            "created_at": repo["createdAt"], "homepage": repo["homepageUrl"],
            "has_issues": repo["hasIssuesEnabled"], "default_branch": branch, "forks_count": repo["forkCount"],
            "open_issues_count": open_issues + open_pulls,
            "license": {"spdx_id": (repo.get("licenseInfo") or {}).get("spdxId")},
            "topics": sorted(node["topic"]["name"] for node in topics["nodes"]),
            "owner": {"avatar_url": avatar},
        }
        parent = repo.get("parent")
        if parent and not parent["isFork"]:
            # GraphQL exposes the immediate parent. It is also the source for a direct fork.
            lineage = {"full_name": parent["nameWithOwner"]}
            metadata.update(parent=lineage, source=lineage)
        return metadata

    def graphql_readme(self, repo: dict[str, Any]) -> str | None:
        root = (repo.get("root") or {}).get("entries")
        if root is None:
            return None
        # Keep GitHub's REST README selection when there are competing paths or a symlink.
        candidates = [entry for entry in root if re.match(r"^readme(?:\.|$)", entry["name"], re.I)]
        if len(candidates) != 1 or candidates[0]["mode"] not in (0o100644, 0o100755):
            return None
        for directory in ("github", "docs"):
            entries = (repo.get(directory) or {}).get("entries") or []
            if any(re.match(r"^readme(?:\.|$)", entry["name"], re.I) for entry in entries):
                return None
        name = candidates[0]["name"]
        if name not in GRAPHQL_READMES:
            return None
        blob = repo.get(f"readme{GRAPHQL_READMES.index(name)}") or {}
        if blob.get("isBinary") or blob.get("isTruncated") or blob.get("text") is None:
            return None
        encoded = blob["text"].encode("utf-8")
        if len(encoded) != blob["byteSize"]:
            return None
        return encoded[:96_000].decode("utf-8", errors="replace")

    def graphql_activity(
        self, repo: dict[str, Any],
    ) -> tuple[list[ActivityItem] | None, list[ActivityItem] | None, list[Commit] | None, int | None, int | None]:

        def total(connection: str) -> int | None:
            count = (repo.get(connection) or {}).get("totalCount")
            return count if isinstance(count, int) else None

        def items(connection: str) -> list[ActivityItem] | None:
            result = (repo.get(connection) or {}).get("nodes")
            if result is None:
                return None
            return [
                ActivityItem(
                    number=node["number"], title=node["title"],
                    state="draft" if node["state"] == "OPEN" and node.get("isDraft") else node["state"].lower(),
                    author=(node.get("author") or {}).get("login") or "", updated=node["updatedAt"],
                    merged_at=node.get("mergedAt") or "", merge_sha=(node.get("mergeCommit") or {}).get("oid") or "",
                    base_branch=node.get("baseRefName") or "",
                    human_merge=bool(node.get("mergedAt")) and human_pull(node.get("author"), node.get("mergedBy")),
                    labels=[label["name"] for label in ((node.get("labels") or {}).get("nodes") or []) if label],
                )
                for node in result if node
            ]

        pulls = items("pullRequests")
        merged = items("recentMerged") or []
        if pulls is not None or merged:
            by_number = {item.number: item for item in [*(pulls or []), *merged]}
            pulls = sorted(by_number.values(), key=lambda item: item.updated, reverse=True)
        target = (repo.get("defaultBranchRef") or {}).get("target") or {}
        nodes = (target.get("history") or {}).get("nodes")
        commits: list[Commit] | None = None
        if nodes is not None:
            commits = []
            for node in nodes:
                if node is None:
                    continue
                author = node.get("author") or {}
                commits.append(Commit(
                    sha=node["oid"], message=(node.get("message") or "").split("\n", 1)[0].strip(),
                    author=author.get("name") or "", login=(author.get("user") or {}).get("login") or "",
                    date=node.get("committedDate") or "", url=safe_url(node.get("url") or ""),
                    avatar=safe_url(author.get("avatarUrl") or ""),
                    additions=node.get("additions"), deletions=node.get("deletions"),
                    branch_merge=is_branch_merge(node.get("message") or "", (node.get("parents") or {}).get("totalCount") or 0),
                ))
        return items("issues"), pulls, commits, total("openIssues"), total("openPulls")

    async def top_forks(self, path: str) -> list[Fork] | None:
        try:
            page = await self.get(path + "/forks", optional=True, sort="stargazers", per_page=str(FORK_LIMIT))
        except (aiohttp.ClientError, TimeoutError):
            return None
        if page is None:
            return None
        return [
            Fork(
                repository=item["full_name"], description=item.get("description") or "",
                stars=item.get("stargazers_count") or 0, pushed=item.get("pushed_at") or "",
                avatar=safe_url((item.get("owner") or {}).get("avatar_url") or ""),
            )
            for item in page if not item.get("private")
        ]

    async def recent_commits(self, path: str, branch: str) -> list[Commit] | None:
        try:
            page = await self.get(path + "/commits", optional=True, sha=branch, per_page=str(ACTIVITY_LIMIT))
        except (aiohttp.ClientError, TimeoutError):
            return None
        if page is None:
            return None
        commits = []
        for item in page:
            details = item.get("commit") or {}
            user = item.get("author") or {}
            commits.append(Commit(
                sha=item["sha"], message=(details.get("message") or "").split("\n", 1)[0],
                author=(details.get("author") or {}).get("name") or "", login=user.get("login") or "",
                date=(details.get("committer") or {}).get("date") or "", url=safe_url(item.get("html_url") or ""),
                avatar=safe_url(user.get("avatar_url") or ""),
                bot=user.get("type") == "Bot",
                branch_merge=is_branch_merge(details.get("message") or "", len(item.get("parents") or [])),
            ))
        return commits

    async def recent_activity(self, path: str, *, pulls: bool) -> list[ActivityItem] | None:
        endpoint = path + ("/pulls" if pulls else "/issues")
        per_page = str(ACTIVITY_LIMIT if pulls else 60)
        params = dict(state="all", sort="updated", direction="desc", per_page=per_page)
        try:
            page = await self.get(endpoint, optional=True, **params)
            if page is None:
                return None
            entries = page if pulls else [item for item in page if "pull_request" not in item]
            if not pulls and len(page) == int(per_page) and len(entries) < ACTIVITY_LIMIT:
                extra = await self.get(endpoint, optional=True, **params, page="2") or []
                entries.extend(item for item in extra if "pull_request" not in item)
        except (aiohttp.ClientError, TimeoutError) as exc:
            log.info("Could not refresh repository activity for %s: %s", endpoint, exc)
            return None

        return [
            ActivityItem(
                number=item["number"], title=item["title"],
                state="merged" if item.get("merged_at") else "draft" if item["state"] == "open" and item.get("draft") else item["state"],
                author=(item.get("user") or {}).get("login", ""),
                updated=item.get("updated_at") or "",
                labels=[label["name"] for label in item.get("labels", []) if isinstance(label, dict)][:6],
                merged_at=item.get("merged_at") or "", merge_sha=item.get("merge_commit_sha") or "",
                base_branch=(item.get("base") or {}).get("ref") or "",
                human_merge=bool(item.get("merged_at")) and human_pull(item.get("user"), item.get("merged_by")),
            )
            for item in entries[:ACTIVITY_LIMIT]
        ]

    async def inspect(
        self, repo: dict[str, Any], *, known: bool = False, previous_parents: tuple[str, ...] = (),
        graphql: dict[str, Any] | None = None, previous: Library | None = None,
    ) -> Library | None:
        """Everything the catalog keeps about a repository. With `previous` (the library as it was last
        time), parts GitHub says can't have changed are reused instead of fetched again."""
        name = repo["full_name"]
        path = "/repos/" + name
        if repo.get("private") or not repo.get("language"):
            return None
        issues_enabled = bool(repo.get("has_issues"))
        if graphql is None:
            graphql = await self.graphql_repository(name, details=True, issues_enabled=issues_enabled)
        readme = self.graphql_readme(graphql)
        if readme is None:
            readme = await self.get(path + "/readme", optional=True, raw=True) or ""
        description = repo.get("description") or ""
        found = detect(repo, readme, known=known, previous_parents=previous_parents)
        if not found.accepted:
            return None
        parents, topic_match = found.parents, found.topic_match

        fork_details = repo
        if repo["fork"] and "parent" not in repo and "network_count" not in repo:
            fork_details = await self.get(path, optional=True) or repo
        latest = graphql.get("latestRelease")
        if "latestRelease" not in graphql or (latest and (latest["isDraft"] or latest["isPrerelease"])):
            contents, release = await asyncio.gather(
                self.get(path + "/contents", optional=True),
                self.get(path + "/releases/latest", optional=True),
            )
            release = release or {}
        else:
            contents = await self.get(path + "/contents", optional=True)
            release = {
                "html_url": latest["url"], "tag_name": latest["tagName"], "published_at": latest["publishedAt"],
            } if latest else {}
        root = contents or []
        base = "https://github.com/" + name
        branch = quote(repo["default_branch"], safe="")
        source = f"{base}/blob/{branch}/"
        references = {label.casefold(): target for label, target in REFERENCE_TARGET.findall(readme)}
        markdown_links = MARKDOWN_LINK.findall(readme) + [
            (label, references.get((reference or label).casefold(), ""))
            for label, reference in REFERENCE_LINK.findall(readme)
        ]
        links = [
            (label.casefold(), safe_url(urljoin(source, target)))
            for label, target in markdown_links if target and not target.startswith("#")
        ]
        docs = next((url for label, url in links if url and re.fullmatch(
            r"(?:api )?(?:docs|documentation|reference)|javadocs?", label
        )), "")
        changes = next((url for label, url in links if url and re.fullmatch(
            r"change\s?log|release notes|version history|(?:github )?releases", label
        )), "")
        homepage = repo.get("homepage") or ""
        if not docs and re.search(r"docs\.|readthedocs\.|/docs(?:/|$)|/documentation(?:/|$)", homepage, re.I):
            docs = safe_url(homepage)
        for item in root:
            filename = item["name"]
            if not changes and re.fullmatch(r"(?:change[_-]?log|changes|history|news)(?:\.[^.]+)?", filename, re.I):
                changes = safe_url(item.get("html_url") or "")
            if not docs and item["type"] == "dir" and filename.lower() in ("docs", "documentation"):
                docs = safe_url(item.get("html_url") or "")
        files = {item["name"] for item in root if item["type"] == "file"}
        folders = {item["name"] for item in root if item["type"] == "dir"}
        manifest_paths = sorted(
            (name for name in files if parser_for(name)),
            key=lambda name: (manifest_rank(name), name),
        )[:10]
        if "requirements" in folders and not (previous and previous.pushed == repo.get("pushed_at")):
            # Python projects that split requirements into requirements/base.txt, requirements/dev.txt and so on.
            listing = await self.get(path + "/contents/requirements", optional=True) or []
            manifest_paths += [f"requirements/{item['name']}" for item in listing
                               if isinstance(item, dict) and item.get("name", "").endswith((".txt", ".in"))][:4]
        if "packages" in folders:
            manifest_paths.append(f"packages/{repo['name']}/package.json")
        if "gradle" in folders and files & {"build.gradle", "build.gradle.kts"}:
            manifest_paths.append("gradle/libs.versions.toml")
        # Multi-module projects keep the real manifest in a folder named after the project, or "core".
        base = repo["name"].casefold().removesuffix(".jl").removesuffix(".py")
        modules = [folder for folder in sorted(folders) if folder.casefold() in (base, f"{base}-core", f"{base}-api", "core")][:2]
        for folder in modules:
            for manifest in ("Cargo.toml", "build.gradle.kts", "build.gradle", "package.json", "pyproject.toml"):
                if manifest in files:
                    manifest_paths.append(f"{folder}/{manifest}")
            if "cabal.project" in files or "stack.yaml" in files:
                manifest_paths += [f"{folder}/{folder}.cabal", f"{folder}/package.yaml"]
        solutions = sorted(name for name in files if name.endswith((".sln", ".slnx")))
        if solutions and not any(name.endswith(("proj")) for name in manifest_paths) and not (previous and previous.pushed == repo.get("pushed_at")):
            # .NET projects usually live in subfolders; the solution file says where.
            solution = await self.get(path + "/contents/" + quote(solutions[0], safe="/"), optional=True, raw=True)
            manifest_paths += solution_projects(solution or "", repo["name"])[:3]
        unchanged = bool(previous and previous.pushed and previous.pushed == repo.get("pushed_at")
                         and previous.manifest_version == MANIFEST_VERSION)
        if unchanged:
            # Package files only change with a push.
            packages = previous.packages
        else:
            manifests = await asyncio.gather(*(
                self.get(path + "/contents/" + quote(file, safe="/"), optional=True, raw=True)
                for file in manifest_paths
            ))
            packages = [
                package for file, content in zip(manifest_paths, manifests)
                if content and (package := parse_package(file, content)) is not None
            ]
        maintainer_section = re.search(
            r"^#{1,6}\s+(?:maintainers?|core team)\s*\n(.*?)(?=^#{1,6}\s|\Z)",
            readme, re.I | re.M | re.S,
        )
        readme_maintainers: list[str] = []
        if maintainer_section:
            readme_maintainers = list(dict.fromkeys(
                re.findall(r"(?:https://github\.com/|(?<![\w/])@)([\w-]+)(?=[\s)\],]|$)", maintainer_section[1][:3000])
            ))[:12]
        release_url = safe_url(release.get("html_url") or "")
        version = release.get("tag_name") or ""
        release_source = "Release" if version else ""
        if not version:
            tag_page = graphql.get("tags") or {}
            tags = tag_page.get("nodes") if not tag_page.get("pageInfo", {}).get("hasNextPage") else None
            if tags:
                keys = [version_key(version) for tag in tags if (version := ref_version(tag["name"], repo["name"]))]
                if keys and keys.count(max(keys)) > 1:
                    # REST and GraphQL may order equivalent tag versions differently.
                    tags = None
            version, release_url, release_source = await self.version_evidence(
                path, base, repo["name"], repo["default_branch"], readme, tags,
            )
        pulse = graphql_pulse(graphql) if graphql else None
        if graphql and graphql.get("owner"):
            people, maintainers, owner = collect_people(
                graphql, readme_maintainers, packages, pulse.top_committers if pulse else [],
            )
        else:
            # GitHub's query failed: keep who was known before rather than losing them.
            people = previous.people if previous else []
            maintainers = previous.maintainers if previous else readme_maintainers
            owner = {"owner_type": previous.owner_type, "owner_name": previous.owner_name,
                     "member_total": previous.member_total} if previous else {}
        license_id = (repo.get("license") or {}).get("spdx_id") or ""
        if license_id in ("", "NOASSERTION"):
            license_text = ""
            if license_id == "NOASSERTION" or any(
                re.fullmatch(r"licen[cs]e(?:\.[^.]+)?", filename, re.I) for filename in files
            ):
                try:
                    license_text = await self.get(path + "/license", optional=True, raw=True) or ""
                except (aiohttp.ClientError, TimeoutError) as exc:
                    log.info("Could not read the repository license for %s: %s", name, exc)
            # GitHub can leave the SPDX ID unset when an MIT license includes third-party notices.
            if re.match(r"(?:#\s+)?(?:The )?MIT License(?: \(MIT\))?\s*(?:\r?\n|$)",
                        license_text.lstrip("\ufeff \t\r\n"), re.I) and re.search(
                r"Permission is hereby granted,\s+free of charge,\s+to any person obtaining a copy",
                license_text[:2000], re.I,
            ):
                license_id = "MIT"
            else:
                license_id = next((package.license for package in packages if package.license), "")
        if not graphql:
            graphql = await self.graphql_repository(name, issues_enabled=issues_enabled)
        issues, pulls, commits, open_issue_count, open_pull_count = self.graphql_activity(graphql)
        if commits is None:
            commits = await self.recent_commits(path, repo["default_branch"])
        same_forks = previous is not None and previous.top_forks is not None and previous.fork_count == repo.get("forks_count")
        forks = (previous.top_forks if same_forks else await self.top_forks(path)) if repo.get("forks_count") else []
        same_stars = previous is not None and previous.star_weeks is not None and previous.stars == repo.get("stargazers_count")
        star_weeks = previous.star_weeks if same_stars else await self.star_weeks(path)
        if open_pull_count is None:
            open_pull_count = await self.open_pull_total(path)
        if not issues_enabled:
            issues = []
            open_issue_count = 0
        else:
            if open_issue_count is None and open_pull_count is not None and repo.get("open_issues_count") is not None:
                # GitHub's open_issues_count includes pull requests.
                open_issue_count = max(0, repo["open_issues_count"] - open_pull_count)
            if issues is None:
                issues = await self.recent_activity(path, pulls=False)
        if pulls is None:
            pulls = await self.recent_activity(path, pulls=True)
        return Library(
            id=repo["id"], repository=name, name=repo["name"], description=description,
            language=repo["language"], stars=repo["stargazers_count"], archived=repo["archived"],
            fork=repo["fork"], pushed=repo.get("pushed_at") or "",
            license=license_id,
            documentation=docs, changelog=changes or (base + "/releases" if release_source == "Release" else ""),
            release=version, release_url=release_url, release_source=release_source,
            released=release.get("published_at") or "", maintainers=maintainers,
            features=[name for name, pattern in FEATURES.items() if re.search(pattern, readme, re.I)],
            evidence=found.evidence,
            checked=now(), parents=parents,
            fork_parent=(fork_details.get("parent") or {}).get("full_name", ""),
            fork_source=(fork_details.get("source") or {}).get("full_name", ""),
            fork_count=repo.get("forks_count"), open_items=repo.get("open_issues_count"),
            created=repo.get("created_at") or "", default_branch=repo["default_branch"],
            homepage=safe_url(homepage), topics=repo.get("topics") or [],
            packages=packages,
            avatar=safe_url((repo.get("owner") or {}).get("avatar_url") or ""),
            banner=repository_banner(readme, name, repo["default_branch"]),
            recent_issues=issues, recent_pulls=pulls, recent_commits=commits,
            latest_commit=commits[0] if commits else None, top_forks=forks,
            open_issue_count=open_issue_count, open_pull_count=open_pull_count,
            pulse=pulse, star_weeks=star_weeks, people=people, **owner,
            manifest_version=MANIFEST_VERSION,
        )

    async def refresh(self, library: Library) -> Library | None:
        graphql = await self.graphql_repository(library.repository, details=True)
        repo = self.graphql_metadata(graphql, library.id)
        if repo is None or (repo["fork"] and "source" not in repo):
            repo = await self.get("/repositories/" + str(library.id), optional=True)
        if not repo:
            return None
        if graphql and (graphql.get("databaseId") != repo["id"] or graphql.get("nameWithOwner") != repo["full_name"]):
            graphql = None
        refreshed = await self.inspect(repo, known=True, previous_parents=tuple(library.parents), graphql=graphql, previous=library)
        if refreshed is not None:
            refreshed.manually_added = library.manually_added
            refreshed.discovered_at = library.discovered_at
            if refreshed.recent_issues is None:
                refreshed.recent_issues = library.recent_issues
            if refreshed.open_issue_count is None:
                refreshed.open_issue_count = library.open_issue_count
            if refreshed.open_pull_count is None:
                refreshed.open_pull_count = library.open_pull_count
            if refreshed.top_forks is None:
                refreshed.top_forks = library.top_forks
            if refreshed.pulse is None:
                refreshed.pulse = library.pulse
            if refreshed.star_weeks is None:
                refreshed.star_weeks = library.star_weeks
            if refreshed.recent_commits is None and refreshed.default_branch == library.default_branch:
                refreshed.recent_commits = library.recent_commits
                refreshed.latest_commit = library.latest_commit
            if refreshed.recent_pulls is None:
                refreshed.recent_pulls = library.recent_pulls
            elif library.recent_pulls:
                merged = {item.number: item for item in library.recent_pulls if item.state == "merged"}
                for item in refreshed.recent_pulls:
                    if item.state == "closed" and item.number in merged:
                        item.state = "merged"
                        prior = merged[item.number]
                        item.merged_at, item.merge_sha = prior.merged_at, prior.merge_sha
                        item.base_branch, item.human_merge = prior.base_branch, prior.human_merge
        return refreshed


def compare(before: Library, after: Library, run: ScanRun) -> None:
    """Count what a refresh changed for one library."""
    run.star_change += after.stars - before.stars
    commit_before = before.latest_commit.sha if before.latest_commit else ""
    commit_after = after.latest_commit.sha if after.latest_commit else ""
    if commit_after and commit_after != commit_before:
        run.new_commits += 1
    # A release is news only when it was published after the previous check. A version that merely
    # wasn't found last time (lookup failed, release source changed) is not a new release.
    released_since = bool(after.released and after.released > (before.checked or before.released or ""))
    new_release = bool(after.release and after.release != before.release and released_since)
    if new_release:
        run.new_releases.append(f"{after.name} {after.release}")
    fields = ("stars", "release", "pushed", "description", "archived", "open_items", "fork_count", "license")
    if (commit_after != commit_before) or any(getattr(before, f) != getattr(after, f) for f in fields):
        run.updated += 1
    items: list[str] = []
    if new_release:
        items.append(f"{before.release} → {after.release}" if before.release else f"First release {after.release}")
    if commit_after and commit_after != commit_before:
        message = after.latest_commit.message if after.latest_commit else ""
        items.append(f"New commit: {message[:80]}" if message else "New commit")
    if after.archived != before.archived:
        items.append("Archived" if after.archived else "No longer archived")
    if after.description != before.description:
        items.append("Description changed")
    if after.license != before.license and after.license:
        items.append(f"License {before.license or 'none'} → {after.license}")
    if before.open_items is not None and after.open_items is not None and after.open_items != before.open_items:
        items.append(f"Open issues and PRs {before.open_items:,} → {after.open_items:,}")
    if before.fork_count is not None and after.fork_count is not None and after.fork_count != before.fork_count:
        diff = after.fork_count - before.fork_count
        items.append(f"{diff:+,} fork{'s' if abs(diff) != 1 else ''}")
    if after.pushed != before.pushed and not (commit_after and commit_after != commit_before):
        items.append("Pushed to a branch")
    stars = after.stars - before.stars
    if stars:
        items.append(f"{stars:+,} star{'s' if abs(stars) != 1 else ''}")
    if items:
        release = after.release if new_release else ""
        run.changes.append(Change(id=after.id, repository=after.repository, name=after.name, items=items, release=release))


def record_health_changes(
    catalog: Catalog, run: ScanRun, previous: dict[int, HealthSnapshot | None],
) -> None:
    from .health import assess_catalog

    rows = [display(lib, catalog.edits.get(lib.id, {})) for lib in catalog.libraries.values()]
    stars = star_history()
    day = run.finished[:10]
    for row in rows:
        series = stars.setdefault(row["id"], [])
        if series and series[-1][0] == day:
            series[-1] = (day, row["stars"])
        else:
            series.append((day, row["stars"]))
    assess_catalog(rows, stars, now=datetime.fromisoformat(run.finished))
    changes = {change.id: change for change in run.changes}
    for row in rows:
        key = row["id"]
        if key not in previous:
            continue
        report = row["health"]
        current = HealthSnapshot(
            report["score"], report["status_label"], report["verdict_label"],
            {signal["key"]: signal["score_value"] for signal in report["signals"]},
        )
        catalog.libraries[key].health_snapshot = current
        before = previous[key]
        if before is None:
            continue
        entries = [
            f"{label} {old} → {new}"
            for label, old, new in (
                ("Health score", before.score, current.score),
                ("Health status", before.status, current.status),
                ("Health verdict", before.verdict, current.verdict),
            )
            if old != new
        ]
        if not entries:
            continue
        if before.status != current.status or before.verdict != current.verdict:
            entries.append(report["status_hint"])
        signals = [
            (signal, before.signals[signal["key"]])
            for signal in report["signals"]
            if signal["key"] in before.signals and before.signals[signal["key"]] != signal["score_value"]
        ]
        signals.sort(key=lambda pair: abs(pair[0]["score_value"] - pair[1]) * pair[0]["weight"], reverse=True)
        entries.extend(
            f"{signal['label']} {old:g} → {signal['score_value']:g} · {signal['detail']}"
            for signal, old in signals[:3]
        )
        change = changes.get(key)
        if change is None:
            change = Change(id=key, repository=row["repository"], name=row["name"])
            run.changes.append(change)
        change.health = entries


async def run_scan(token: str, action: str, library_id: int, handle: TextIO, trigger: str = "manual") -> None:
    from .discovery import Discovery

    with handle:
        catalog = load()
        run = ScanRun(action=action, trigger=trigger, started=now(), library=library_id)
        runlog = RunLog(run.started)
        clock = time.monotonic()
        # Lets the owner open this run's log while it's still going.
        with closing(sqlite3.connect(CATALOG)) as db, db:
            db.execute("INSERT OR REPLACE INTO scan_state VALUES ('running', ?)",
                       (msgspec.json.encode({"started": run.started, "action": action}).decode(),))
        waits: list[str] = []

        def report_wait(message: str) -> None:
            waits.append(message)
            runlog.add(message, "warn")
            with closing(sqlite3.connect(CATALOG)) as db, db:
                db.execute("INSERT OR REPLACE INTO scan_state VALUES ('message', ?)", (message,))

        names = {"auto": "Automatic update", "refresh-all": "Refresh of every library", "refresh": "Refresh",
                 "discover": "Discovery"}
        runlog.add(f"{names.get(action, action)} started ({'scheduled' if trigger == 'auto' else 'started by the owner'}).")
        github = None
        health_before: dict[int, HealthSnapshot | None] = {}
        try:
            headers = {"Accept": "application/vnd.github+json", "User-Agent": "discord-library-catalog"}
            async with aiohttp.ClientSession(
                base_url="https://api.github.com", headers=headers,
                timeout=aiohttp.ClientTimeout(total=15),
            ) as session:
                github = GitHub(session, token, report_wait)
                await github.prime_limits()
                messages = []
                if action in ("refresh-all", "refresh", "auto"):
                    targets = [catalog.libraries[library_id]] if library_id else list(catalog.libraries.values())
                    run.total = len(targets)
                    runlog.add(f"Refreshing {run.total} {'library' if run.total == 1 else 'libraries'}.")
                    results = await asyncio.gather(*(github.refresh(lib) for lib in targets), return_exceptions=True)
                    for before, result in zip(targets, results):
                        if isinstance(result, Library):
                            compare(before, result, run)
                            health_before[result.id] = before.health_snapshot
                            catalog.libraries[result.id] = result
                            run.refreshed += 1
                        elif result is None:
                            run.gone.append(before.repository)
                            runlog.add(f"{before.repository} is gone from GitHub (deleted, made private or renamed away).", "warn")
                        else:
                            run.failed += 1
                            log.warning("GitHub library refresh failed: %s", result)
                            runlog.add(f"Could not refresh {before.repository}: {type(result).__name__} {result}".strip(), "warn")
                    for change in run.changes[:200]:
                        runlog.add(f"{change.repository}: {'; '.join(change.items)}", "detail")
                    runlog.add(
                        f"Refreshed {run.refreshed} of {run.total}: {run.updated} changed, {run.new_commits} with new commits, "
                        f"{len(run.new_releases)} new releases, {run.star_change:+,} stars in total."
                        + (f" {run.failed} failed." if run.failed else "")
                    )
                    messages.append(f"Refreshed {run.refreshed} of {run.total} libraries.")
                if action in ("discover", "auto"):
                    outcome = await Discovery(github, catalog, runlog).run()
                    run.added = outcome.added
                    run.failed += outcome.failed
                    added = len(run.added)
                    text = f"Found {added} new {'library' if added == 1 else 'libraries'}."
                    if outcome.failed:
                        text += f" GitHub could not check {outcome.failed} candidates; they're tried again next time."
                    messages.append(text)
                catalog.message = " ".join(messages)
                catalog.updated = now()
                github.prune_cache(catalog)
        except (aiohttp.ClientError, TimeoutError, ValueError, KeyError) as exc:
            log.warning("GitHub catalog scan failed: %s", exc)
            runlog.add(f"The run stopped: {type(exc).__name__} {exc}".strip(), "warn")
            catalog.message = "GitHub scan failed. Existing library data was kept. You can retry."
        if waits:
            # Each wait is in the log; the result only says that the run had to wait.
            catalog.message += f" Waited for GitHub's rate limit {len(waits)} time{'s' if len(waits) != 1 else ''}; the log has the details."
        if github is not None:
            stats = github.stats
            runlog.add(
                f"GitHub requests: {stats['core']:,} REST ({stats['cached']:,} answered from cache), "
                f"{stats['graphql']:,} GraphQL ({stats['points']:,} points), {stats['search']:,} searches."
            )
        runlog.add(f"Finished in {time.monotonic() - clock:.0f} s.")
        run.finished = now()
        if health_before:
            await asyncio.to_thread(record_health_changes, catalog, run, health_before)
        run.message = catalog.message
        catalog.history.insert(0, run)
        save(catalog)
        with closing(sqlite3.connect(CATALOG)) as db, db:
            db.execute("DELETE FROM scan_state WHERE key = 'running'")
        prune_logs([item.started for item in catalog.history[:HISTORY_LIMIT]])


def last_run(catalog: Catalog, actions: tuple[str, ...]) -> str:
    started = next((run.started for run in catalog.history if run.action in actions and run.finished), "")
    return max(started, catalog.schedule_anchor)


def next_runs(catalog: Catalog) -> dict[str, str]:
    """When the scheduler will next refresh and discover; an empty string means it's due now."""
    def due(actions: tuple[str, ...], wait: timedelta) -> str:
        last = last_run(catalog, actions)
        return (datetime.fromisoformat(last) + wait).isoformat() if last else ""
    return {
        "refresh-all": due(("refresh-all", "auto"), timedelta(hours=catalog.refresh_hours)),
        "discover": due(("discover", "auto"), timedelta(days=catalog.discover_days)),
    }


def publish_snapshot() -> None:
    from .publish import publish
    try:
        publish()
    except (SystemExit, Exception) as exc:  # Publishing is best effort; the live database is the source of truth.
        log.warning("Could not publish the catalog snapshot: %s", exc)


async def scheduler(token: str) -> None:
    """Refresh every library and look for new ones on the owner's intervals."""
    while True:
        await asyncio.sleep(60)
        try:
            catalog = load()
            if catalog.paused or not catalog.libraries:
                continue
            current = now()
            for action, when in next_runs(catalog).items():
                if when and when > current:
                    continue
                handle = acquire()
                if handle is None:
                    break
                await run_scan(token, action, 0, handle, trigger="auto")
                await asyncio.to_thread(publish_snapshot)
                break
        except Exception:
            log.exception("Scheduled catalog run failed")
