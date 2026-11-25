"""GitHub discovery and the shared on-disk catalog."""

from __future__ import annotations

import asyncio
import fcntl
import logging
import os
import sqlite3
import re
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path
from typing import Any, TextIO
from urllib.parse import quote, urljoin, urlsplit

import aiohttp
import msgspec

from .manifests import KNOWN_FILES, Package, parse_package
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
)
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
    r"\b(?:add[ -]?ons?|extensions?|plug[ -]?ins?|cogs?|command (?:handler|framework)|"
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
    r"(?:discord(?:'s)? (?:bot |rest |gateway )?(?:api|library|sdk|wrapper)|"
    r"(?:wrapper|library|sdk|client|framework) (?:for|around) (?:the )?discord)", re.I
)
LIBRARY = re.compile(r"\b(?:wrapper|library|sdk|bindings|framework)\b", re.I)
PROJECT = re.compile(
    r"^(?:(?:an?|the|official|unofficial|simple|powerful|modern|async|asynchronous|"
    r"lightweight|open.source|self.hosted|pretty|basic|personal|custom)\s+)*"
    r"(?:discord bot\b(?! (?:framework|library|sdk|wrapper))|"
    r"(?:collection|list|mirror|documentation|example|template|starter|tutorial|types)\b)", re.I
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


ACTIVITY_LIMIT = 15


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


class Catalog(msgspec.Struct):
    libraries: dict[int, Library] = msgspec.field(default_factory=dict)
    edits: dict[int, dict[str, str]] = msgspec.field(default_factory=dict)
    discovery_page: int = 1
    message: str = ""
    updated: str = ""
    excluded: list[int] = msgspec.field(default_factory=list)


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
        )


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
        """)
        db.execute("BEGIN IMMEDIATE")
        db.execute("DELETE FROM edits")
        db.execute("DELETE FROM exclusions")
        db.execute("DELETE FROM repositories")
        db.executemany(
            "INSERT INTO repositories VALUES (?, ?, ?)",
            ((lib.id, lib.repository, msgspec.json.encode(lib)) for lib in catalog.libraries.values()),
        )
        db.executemany("INSERT INTO edits VALUES (?, ?)", (
            (key, msgspec.json.encode(value)) for key, value in catalog.edits.items()
        ))
        db.executemany("INSERT INTO exclusions VALUES (?)", ((key,) for key in catalog.excluded))
        db.executemany("INSERT OR REPLACE INTO scan_state VALUES (?, ?)", (
            ("discovery_page", str(catalog.discovery_page)),
            ("message", catalog.message),
            ("updated", catalog.updated),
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


class GitHub:
    def __init__(self, session: aiohttp.ClientSession, token: str):
        self.session = session
        self.authorization = {"Authorization": f"Bearer {token}"} if token else {}
        self.requests = asyncio.Semaphore(6)

    async def get(self, path: str, *, optional: bool = False, raw: bool = False, **params: str) -> Any:
        headers = {"Accept": "application/vnd.github.raw+json"} if raw else {}
        async with self.requests:
            # Public repositories can reject the configured token under their org policy.
            for auth in (self.authorization, {}):
                async with self.session.get(path, params=params, headers=headers | auth) as response:
                    if auth and response.status in (401, 403) and path.startswith(("/repos/", "/repositories/")):
                        if response.headers.get("X-RateLimit-Remaining") != "0" and not response.headers.get("Retry-After"):
                            continue
                    if optional and response.status in (404, 409):
                        return None
                    response.raise_for_status()
                    if raw:
                        try:
                            content = await response.content.readexactly(96_000)
                        except asyncio.IncompleteReadError as exc:
                            content = exc.partial
                        return content.decode("utf-8", errors="replace")
                    return await response.json()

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
    ) -> tuple[str, str, str]:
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

    async def graphql_activity(
        self, repository: str, issues_enabled: bool,
    ) -> tuple[list[ActivityItem] | None, list[ActivityItem] | None]:
        if not self.authorization:
            return None, None
        owner, name = repository.split("/", 1)
        query = """
          query($owner: String!, $name: String!, $count: Int!, $issues: Boolean!) {
            repository(owner: $owner, name: $name) {
              issues(first: $count, orderBy: {field: UPDATED_AT, direction: DESC}) @include(if: $issues) {
                nodes { number title state updatedAt author { login } labels(first: 6) { nodes { name } } }
              }
              pullRequests(first: $count, orderBy: {field: UPDATED_AT, direction: DESC}) {
                nodes { number title state isDraft updatedAt author { login } labels(first: 6) { nodes { name } } }
              }
              recentMerged: pullRequests(first: $count, states: [MERGED], orderBy: {field: UPDATED_AT, direction: DESC}) {
                nodes { number title state updatedAt author { login } labels(first: 6) { nodes { name } } }
              }
            }
          }
        """
        try:
            async with self.requests, self.session.post(
                "/graphql", headers=self.authorization, allow_redirects=False,
                json={"query": query, "variables": {
                    "owner": owner, "name": name, "count": ACTIVITY_LIMIT, "issues": issues_enabled,
                }},
            ) as response:
                response.raise_for_status()
                data = await response.json()
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return None, None
        repo = (data.get("data") or {}).get("repository") or {}

        def items(connection: str) -> list[ActivityItem] | None:
            result = (repo.get(connection) or {}).get("nodes")
            if result is None:
                return None
            return [
                ActivityItem(
                    number=node["number"], title=node["title"],
                    state="draft" if node["state"] == "OPEN" and node.get("isDraft") else node["state"].lower(),
                    author=(node.get("author") or {}).get("login") or "", updated=node["updatedAt"],
                    labels=[label["name"] for label in ((node.get("labels") or {}).get("nodes") or []) if label],
                )
                for node in result if node
            ]

        pulls = items("pullRequests")
        merged = items("recentMerged") or []
        if pulls is not None:
            by_number = {item.number: item for item in [*pulls, *merged]}
            pulls = sorted(by_number.values(), key=lambda item: item.updated, reverse=True)
        return items("issues"), pulls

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
                state="draft" if item["state"] == "open" and item.get("draft") else item["state"],
                author=(item.get("user") or {}).get("login", ""),
                updated=item.get("updated_at") or "",
                labels=[label["name"] for label in item.get("labels", []) if isinstance(label, dict)][:6],
            )
            for item in entries[:ACTIVITY_LIMIT]
        ]

    async def inspect(
        self, repo: dict[str, Any], *, known: bool = False, previous_parents: tuple[str, ...] = (),
    ) -> Library | None:
        name = repo["full_name"]
        path = "/repos/" + name
        if repo.get("private") or not repo.get("language"):
            return None
        readme = await self.get(path + "/readme", optional=True, raw=True) or ""
        description = repo.get("description") or ""
        intro = "\n".join(
            line.strip() for line in readme[:10_000].splitlines()
            if line.strip() and not line.lstrip().startswith(("#", "[", "<", "!", "|", "> ["))
        )[:1600].splitlines()
        parents = [] if known and not previous_parents else addon_parents(
            description, [] if description_matches(description) else intro,
        )
        if not parents:
            parents = list(previous_parents)
        if not known and not parents and not (
            description_matches(description)
            or (
                not PROJECT.search(description) and not DEPENDENCY.search(description)
                and any(description_matches(line) for line in intro[:8])
            )
        ):
            return None

        fork_details = repo
        if repo["fork"] and "parent" not in repo and "network_count" not in repo:
            fork_details = await self.get(path, optional=True) or repo
        root, release = await asyncio.gather(
            self.get(path + "/contents", optional=True),
            self.get(path + "/releases/latest", optional=True),
        )
        root = root or []
        release = release or {}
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
        manifest_paths = [
            item["name"] for item in root if item["type"] == "file"
            and (item["name"] in KNOWN_FILES or item["name"].endswith((".gemspec", ".csproj", ".fsproj")))
        ][:8]
        if any(item["name"] == "packages" and item["type"] == "dir" for item in root):
            manifest_paths.append(f"packages/{repo['name']}/package.json")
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
        maintainers = []
        if maintainer_section:
            maintainers = list(dict.fromkeys(
                re.findall(r"(?:https://github\.com/|(?<![\w/])@)([\w-]+)(?=[\s)\],]|$)", maintainer_section[1][:3000])
            ))[:12]
        release_url = safe_url(release.get("html_url") or "")
        version = release.get("tag_name") or ""
        release_source = "Release" if version else ""
        if not version:
            version, release_url, release_source = await self.version_evidence(
                path, base, repo["name"], repo["default_branch"], readme,
            )
        maintainers = list(dict.fromkeys([*maintainers, *(name for package in packages for name in package.maintainers)]))
        license_id = (repo.get("license") or {}).get("spdx_id") or ""
        if license_id in ("", "NOASSERTION"):
            license_id = next((package.license for package in packages if package.license), "")
        issues_enabled = bool(repo.get("has_issues"))
        issues, pulls = await self.graphql_activity(name, issues_enabled)
        if not issues_enabled:
            issues = []
        elif issues is None:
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
            evidence=("GitHub description or README" if parents
                      else "GitHub description" if description_matches(description)
                      else "Known repository" if known else "README"),
            checked=now(), parents=parents,
            fork_parent=(fork_details.get("parent") or {}).get("full_name", ""),
            fork_source=(fork_details.get("source") or {}).get("full_name", ""),
            fork_count=repo.get("forks_count"), open_items=repo.get("open_issues_count"),
            created=repo.get("created_at") or "", default_branch=repo["default_branch"],
            homepage=safe_url(homepage), topics=repo.get("topics") or [],
            packages=packages,
            avatar=safe_url((repo.get("owner") or {}).get("avatar_url") or ""),
            banner=repository_banner(readme, name, repo["default_branch"]),
            recent_issues=issues, recent_pulls=pulls,
        )

    async def discover(self, catalog: Catalog) -> tuple[bool, int]:
        results = await asyncio.gather(*(
            self.get("/search/repositories", q=f"{query} is:public fork:true", sort="stars",
                     order="desc", per_page="25", page=str(catalog.discovery_page))
            for query in QUERIES
        ))
        candidates = {
            repo["id"]: (repo, False) for result in results for repo in result["items"]
            if repo["id"] not in catalog.libraries
        }
        if not catalog.libraries:
            seeds = await asyncio.gather(*(self.get("/repos/" + name, optional=True) for name in SEEDS))
            candidates.update({repo["id"]: (repo, True) for repo in seeds if repo and repo["id"] not in catalog.libraries})
        results_with_errors = await asyncio.gather(
            *(self.inspect(repo, known=known) for repo, known in candidates.values()),
            return_exceptions=True,
        )
        failed = 0
        for library in results_with_errors:
            if isinstance(library, Library):
                catalog.libraries[library.id] = library
            elif isinstance(library, Exception):
                failed += 1
                log.warning("GitHub candidate inspection failed: %s", library)
        more = any(min(result["total_count"], 1000) > catalog.discovery_page * 25 for result in results)
        if not failed:
            catalog.discovery_page = catalog.discovery_page + 1 if more else 1
        return more, failed

    async def refresh(self, library: Library) -> Library | None:
        repo = await self.get("/repositories/" + str(library.id), optional=True)
        if not repo:
            return None
        refreshed = await self.inspect(repo, known=True, previous_parents=tuple(library.parents))
        if refreshed is not None:
            if refreshed.recent_issues is None:
                refreshed.recent_issues = library.recent_issues
            if refreshed.recent_pulls is None:
                refreshed.recent_pulls = library.recent_pulls
            elif library.recent_pulls:
                merged = {item.number for item in library.recent_pulls if item.state == "merged"}
                for item in refreshed.recent_pulls:
                    if item.state == "closed" and item.number in merged:
                        item.state = "merged"
        return refreshed


async def run_scan(token: str, action: str, library_id: int, handle: TextIO) -> None:
    with handle:
        catalog = load()
        try:
            headers = {"Accept": "application/vnd.github+json", "User-Agent": "discord-library-catalog"}
            async with aiohttp.ClientSession(
                base_url="https://api.github.com", headers=headers,
                timeout=aiohttp.ClientTimeout(total=15),
            ) as session, asyncio.timeout(max(120, len(catalog.libraries) * 2) if action == "refresh-all" else 120):
                github = GitHub(session, token)
                if action == "discover":
                    before = len(catalog.libraries)
                    more, failed = await github.discover(catalog)
                    added = len(catalog.libraries) - before
                    catalog.message = f"Found {added} new {'library' if added == 1 else 'libraries'}."
                    if failed:
                        catalog.message += f" GitHub could not check {failed} candidates. Retry discovery to check this page again."
                    elif more:
                        catalog.message += " Run discovery again to scan the next search page."
                else:
                    targets = [catalog.libraries[library_id]] if library_id else list(catalog.libraries.values())
                    results = await asyncio.gather(*(github.refresh(lib) for lib in targets), return_exceptions=True)
                    count = 0
                    for result in results:
                        if isinstance(result, Library):
                            catalog.libraries[result.id] = result
                            count += 1
                        elif isinstance(result, Exception):
                            log.warning("GitHub library refresh failed: %s", result)
                    catalog.message = f"Refreshed {count} of {len(targets)} libraries."
                catalog.updated = now()
        except (aiohttp.ClientError, TimeoutError, ValueError, KeyError) as exc:
            log.warning("GitHub catalog scan failed: %s", exc)
            catalog.message = "GitHub scan failed. Existing library data was kept. You can retry."
        save(catalog)
