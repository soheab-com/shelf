"""Detect Discord support server invites for libraries and enrich via Discord API."""

from __future__ import annotations

import asyncio
import logging
import re
import socket
import time
from datetime import UTC, datetime
from html import unescape
from ipaddress import ip_address
from urllib.parse import quote, urlsplit

import msgspec
import pyqwest

from shelf.refresh.http import HTTPClient
from shelf.models import (
    FEATURE_LABELS,
    VERIFICATION_LABELS,
    DiscordInviteResponse,
    DiscordWidgetResponse,
    SupportServer,
)

log = logging.getLogger(__name__)

DISCORD_API_BASE = "https://discord.com/api/v10"
DISCORD_CDN_BASE = "https://cdn.discordapp.com"
RAW_GITHUB_BASE = "https://raw.githubusercontent.com"

_CACHE_TTL_SECONDS = 3600.0
_MISS_TTL_SECONDS = 900.0

# Matches discord.gg/<code>, discord.com/invite/<code>, discordapp.com/invite/<code>
_INVITE_RE = re.compile(
    r"(?:https?://)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com/invite)/([A-Za-z0-9-]{2,64})(?![A-Za-z0-9-])",
    re.I,
)
# Matches img.shields.io/discord/<guild_id> and discord.com/api/guilds/<guild_id>/widget.png
_GUILD_BADGE_RE = re.compile(
    r"(?:img\.shields\.io/discord|discord(?:app)?\.com/api(?:/v\d+)?/guilds)/(\d{17,20})\b",
    re.I,
)
_LINKED_BADGE_RE = re.compile(
    r'\[!\[[^\]\n]*\]\(([^\s)]+)\)\]\(<?([^\s)>]+)'
    r'|<a\b[^>]*\shref=["\']([^"\']+)["\'][^>]*>\s*'
    r'<img\b[^>]*\ssrc=["\']([^"\']+)["\']',
    re.I,
)

# Shared ecosystem hubs: valid fallbacks, but dedicated project servers rank ahead of them.
_SHARED_HUB_CODES = frozenset({"discord-api", "discord-developers", "dapi", "ddevs"})
_SHARED_HUB_GUILD_IDS = frozenset({"81384788765712384", "613425648685547541"})
_IGNORED_CODES = frozenset(
    {
        "invite",
        "login",
        "app",
        "channels",
        "developers",
        "new",
        "terms",
        "privacy",
        "guidelines",
    }
)


def extract_discord_links(
    text: str = "",
    *,
    homepage: str | None = None,
    description: str | None = None,
) -> tuple[list[str], list[str]]:
    """Extract deduplicated Discord invite codes and guild IDs, prioritizing dedicated servers."""
    combined = "\n".join(part for part in (homepage, description, text) if part)
    if not combined:
        return [], []

    seen_codes: dict[str, str] = {}
    for match in _INVITE_RE.finditer(combined):
        code = match.group(1).strip("-")
        key = code.casefold()
        if len(code) < 2 or key in _IGNORED_CODES or key in seen_codes:
            continue
        seen_codes[key] = code

    dedicated_codes = [c for k, c in seen_codes.items() if k not in _SHARED_HUB_CODES]
    hub_codes = [c for k, c in seen_codes.items() if k in _SHARED_HUB_CODES]

    seen_guilds: list[str] = []
    for match in _GUILD_BADGE_RE.finditer(combined):
        gid = match.group(1)
        if gid not in seen_guilds:
            seen_guilds.append(gid)
    dedicated_guilds = [g for g in seen_guilds if g not in _SHARED_HUB_GUILD_IDS]
    hub_guilds = [g for g in seen_guilds if g in _SHARED_HUB_GUILD_IDS]

    return dedicated_codes + hub_codes, dedicated_guilds + hub_guilds


def primary_invite_code(
    text: str = "",
    *,
    homepage: str | None = None,
    description: str | None = None,
) -> str | None:
    """Return the best single invite code found in repo metadata/README, if any."""
    codes, _ = extract_discord_links(text, homepage=homepage, description=description)
    return codes[0] if codes else None


def _cdn_url(
    kind: str, guild_id: str, asset_hash: str | None, *, size: int
) -> str | None:
    if not asset_hash:
        return None
    ext = "gif" if asset_hash.startswith("a_") else "webp"
    return f"{DISCORD_CDN_BASE}/{kind}/{guild_id}/{asset_hash}.{ext}?size={size}"


async def _badge_redirect_code(url: str) -> str | None:
    """Read one HTTPS redirect using only pinned public DNS results."""
    try:
        target = urlsplit(url)
        hostname = target.hostname
        if (
            target.scheme != "https"
            or not hostname
            or re.search(r"[\\\x00-\x20\x7f]", url)
            or target.netloc.lower() != hostname
            or not re.fullmatch(r"[a-z0-9-]+(?:\.[a-z0-9-]+)+", hostname)
            or not hostname.rsplit(".", 1)[-1].isalpha()
        ):
            return None
        codes, _ = extract_discord_links(f"{hostname}{target.path}")
        if hostname in {"discord.gg", "discord.com", "discordapp.com"} and codes:
            return codes[0]
        async with asyncio.timeout(3.0):
            records = await asyncio.get_running_loop().getaddrinfo(
                hostname, 443, type=socket.SOCK_STREAM
            )
            addresses = {record[4][0] for record in records}
            if not addresses or any(
                not (ip := ip_address(address)).is_global or ip.is_multicast
                or getattr(ip, "ipv4_mapped", None) is not None
                for address in addresses
            ):
                return None
            client = pyqwest.Client(pyqwest.HTTPTransport(
                dns_overrides={hostname: sorted(addresses)},
                tls_include_system_certs=True,
                follow_redirects=False,
                enable_otel=False,
            ))
            response = await client.execute("HEAD", url)
        if response.status not in {301, 302, 303, 307, 308}:
            return None
        location = response.headers.get("location", "")
        destination = urlsplit(location)
        if destination.scheme != "https" or destination.netloc.lower() not in {
            "discord.gg", "www.discord.gg", "discord.com", "www.discord.com",
            "discordapp.com", "www.discordapp.com",
        }:
            return None
        return primary_invite_code(f"{destination.netloc}{destination.path}")
    except (ValueError, OSError, pyqwest.RemoteProtocolError, pyqwest.ReadError, pyqwest.WriteError):
        return None


class SupportServerCache:
    """Detects and caches Discord support server metadata per repository."""

    def __init__(self) -> None:
        self._cache: dict[str, tuple[float, SupportServer | None]] = {}
        self._locks: dict[tuple[int, str], asyncio.Lock] = {}

    def _lock(self, key: str) -> asyncio.Lock:
        slot = (id(asyncio.get_running_loop()), key)
        lock = self._locks.get(slot)
        if lock is None:
            lock = asyncio.Lock()
            self._locks[slot] = lock
        return lock

    async def _fetch_readme(
        self, http: HTTPClient, repository: str, default_branch: str | None
    ) -> str:
        branch = quote(default_branch or "HEAD", safe="")
        for filename in (
            "README.md",
            "readme.md",
            "README.rst",
            "README.txt",
            "README",
        ):
            raw = await http.fetch_bytes(
                f"{RAW_GITHUB_BASE}/{repository}/{branch}/{filename}",
                limit=98_304,
                timeout=3.5,
                allow_redirects=True,
            )
            if raw:
                return raw.decode("utf-8", errors="replace")
        return ""

    async def _fetch_invite(
        self, http: HTTPClient, code: str
    ) -> DiscordInviteResponse | None:
        raw, _ = await http.fetch_json(
            f"{DISCORD_API_BASE}/invites/{quote(code, safe='')}?with_counts=true&with_expiration=true",
            timeout=4.5,
        )
        if not raw:
            return None
        try:
            invite = msgspec.json.decode(raw, type=DiscordInviteResponse)
        except msgspec.DecodeError:
            return None
        return msgspec.structs.replace(invite, raw_json=raw) if invite.guild is not None else None

    async def _fetch_widget(
        self, http: HTTPClient, guild_id: str
    ) -> DiscordWidgetResponse | None:
        raw, _ = await http.fetch_json(
            f"{DISCORD_API_BASE}/guilds/{quote(guild_id, safe='')}/widget.json",
            timeout=3.5,
        )
        if not raw:
            return None
        try:
            widget = msgspec.json.decode(raw, type=DiscordWidgetResponse)
            return msgspec.structs.replace(widget, raw_json=raw)
        except msgspec.DecodeError:
            return None

    async def _resolve(
        self,
        *,
        repository: str,
        stored_invite: str | None,
        homepage: str | None,
        description: str | None,
        default_branch: str | None,
    ) -> SupportServer | None:
        codes: list[str] = []
        guild_ids: list[str] = []
        source = "Repository README"

        if stored_invite:
            codes, guild_ids = extract_discord_links(stored_invite)
            if not codes and re.fullmatch(r"[A-Za-z0-9-]{2,64}", stored_invite.strip()):
                codes = [stored_invite.strip()]
            source = "Shelf metadata"

        meta_codes, meta_guilds = extract_discord_links(
            homepage=homepage, description=description
        )
        for code in meta_codes:
            if code.casefold() not in {c.casefold() for c in codes}:
                codes.append(code)
        for gid in meta_guilds:
            if gid not in guild_ids:
                guild_ids.append(gid)

        readme_codes: list[str] = []
        badge_links: dict[tuple[str, str], None] = {}
        if all(code.casefold() in _SHARED_HUB_CODES for code in codes):
            async with HTTPClient() as http:
                readme = await self._fetch_readme(http, repository, default_branch)
            readme_codes, readme_guild_ids = extract_discord_links(readme)
            for markdown_image, markdown_link, html_link, html_image in _LINKED_BADGE_RE.findall(readme):
                badge = _GUILD_BADGE_RE.search(markdown_image or html_image)
                if badge:
                    badge_links[badge[1], unescape(markdown_link or html_link)] = None
            known_codes = {code.casefold() for code in codes}
            codes.extend(
                code for code in readme_codes if code.casefold() not in known_codes
            )
            guild_ids.extend(gid for gid in readme_guild_ids if gid not in guild_ids)

        # These API responses are displayed publicly, so fetch them without credentials.
        async with HTTPClient(base_url=DISCORD_API_BASE, timeout=5.0) as http:
            invite: DiscordInviteResponse | None = None
            widget: DiscordWidgetResponse | None = None

            dedicated_codes = [
                c for c in codes if c.casefold() not in _SHARED_HUB_CODES
            ]
            hub_codes = [c for c in codes if c.casefold() in _SHARED_HUB_CODES]
            dedicated_guilds = [g for g in guild_ids if g not in _SHARED_HUB_GUILD_IDS]
            hub_guilds = [g for g in guild_ids if g in _SHARED_HUB_GUILD_IDS]

            # 1. Try dedicated project invites first.
            for code in dedicated_codes[:3]:
                invite = await self._fetch_invite(http, code)
                if invite and invite.guild:
                    if code in readme_codes:
                        source = "Repository README"
                    break

            if invite is None:
                for guild_id, url in list(badge_links)[:3]:
                    code = await _badge_redirect_code(url)
                    if code:
                        candidate = await self._fetch_invite(http, code)
                        if candidate and candidate.guild and candidate.guild.id == guild_id:
                            invite = candidate
                            source = "Discord badge link"
                            break

            # 2. Try dedicated project guild badges (e.g. shields.io/discord/<id>) before shared hubs.
            if invite is None and dedicated_guilds:
                for gid in dedicated_guilds[:2]:
                    widget = await self._fetch_widget(http, gid)
                    if widget:
                        if widget.instant_invite:
                            w_codes, _ = extract_discord_links(widget.instant_invite)
                            if w_codes:
                                invite = await self._fetch_invite(http, w_codes[0])
                                if invite:
                                    source = "Discord badge widget"
                        break

            # 3. Fall back to shared community hubs (e.g. Discord API / Discord Developers).
            if invite is None and widget is None:
                for code in hub_codes[:2]:
                    invite = await self._fetch_invite(http, code)
                    if invite and invite.guild:
                        break
            if invite is None and widget is None and hub_guilds:
                for gid in hub_guilds[:1]:
                    widget = await self._fetch_widget(http, gid)
                    if widget and widget.instant_invite:
                        w_codes, _ = extract_discord_links(widget.instant_invite)
                        if w_codes:
                            invite = await self._fetch_invite(http, w_codes[0])

            # If invite resolved, also probe widget.json for live voice channels & embeddable widget support.
            if invite and invite.guild and (widget is None or widget.id != invite.guild.id):
                widget = await self._fetch_widget(http, invite.guild.id)

            if invite and invite.guild:
                guild = invite.guild
                features = set(guild.features)
                code = invite.code
                if source != "Discord badge link" and guild.vanity_url_code:
                    code = guild.vanity_url_code
                labels = tuple(
                    label for key, label in FEATURE_LABELS.items() if key in features
                )
                return SupportServer(
                    guild_id=guild.id,
                    name=guild.name,
                    invite_url=f"https://discord.gg/{code}",
                    code=code,
                    description=(guild.description or "").strip() or None,
                    icon_url=_cdn_url("icons", guild.id, guild.icon, size=256),
                    banner_url=_cdn_url("banners", guild.id, guild.banner, size=2048),
                    splash_url=_cdn_url("splashes", guild.id, guild.splash, size=2048),
                    vanity_url_code=guild.vanity_url_code,
                    member_count=invite.approximate_member_count,
                    online_count=invite.approximate_presence_count
                    if invite.approximate_presence_count is not None
                    else (widget.presence_count if widget else None),
                    boost_count=guild.premium_subscription_count,
                    boost_level=guild.premium_tier,
                    age_restriction={0: "None", 1: "Explicit", 2: "Safe", 3: "Age-restricted"}.get(guild.nsfw_level),
                    verification_label=VERIFICATION_LABELS.get(guild.verification_level)
                    if guild.verification_level is not None
                    else None,
                    channel_name=invite.channel.name if invite.channel else None,
                    invite_channel_id=invite.channel.id if invite.channel else None,
                    invite_creator=(invite.inviter.global_name or invite.inviter.username) if invite.inviter else None,
                    expires_at=invite.expires_at,
                    verified="VERIFIED" in features,
                    partnered="PARTNERED" in features,
                    discoverable="DISCOVERABLE" in features,
                    shared_hub=(
                        guild.id in _SHARED_HUB_GUILD_IDS
                        or code.casefold() in _SHARED_HUB_CODES
                    ),
                    feature_labels=labels,
                    widget_enabled=widget is not None,
                    widget_url=f"https://discord.com/widget?id={guild.id}&theme=dark"
                    if widget is not None
                    else None,
                    widget_channels=tuple(
                        ch.name
                        for ch in sorted(widget.channels, key=lambda c: c.position)
                    )
                    if widget
                    else (),
                    widget_members=tuple(widget.members[:12]) if widget else (),
                    detected_from=source,
                    invite_json=msgspec.json.format(invite.raw_json).decode() if invite.raw_json else None,
                    widget_json=msgspec.json.format(widget.raw_json).decode() if widget and widget.raw_json else None,
                    observed_at=datetime.now(UTC).isoformat(),
                )

            if widget is not None:
                widget_codes, _ = extract_discord_links(widget.instant_invite or "")
                return SupportServer(
                    guild_id=widget.id,
                    name=widget.name,
                    invite_url=f"https://discord.gg/{widget_codes[0]}" if widget_codes else None,
                    online_count=widget.presence_count,
                    shared_hub=widget.id in _SHARED_HUB_GUILD_IDS,
                    widget_enabled=True,
                    widget_url=f"https://discord.com/widget?id={widget.id}&theme=dark",
                    widget_channels=tuple(
                        ch.name
                        for ch in sorted(widget.channels, key=lambda c: c.position)
                    ),
                    widget_members=tuple(widget.members[:12]),
                    detected_from="Discord badge widget",
                    widget_json=msgspec.json.format(widget.raw_json).decode() if widget.raw_json else None,
                    observed_at=datetime.now(UTC).isoformat(),
                )

            return None

    def current(self, repository: str) -> tuple[bool, SupportServer | None]:
        cached = self._cache.get(repository.casefold())
        if cached is not None and time.monotonic() < cached[0]:
            return True, cached[1]
        return False, None

    async def server_for(
        self,
        repository: str,
        *,
        stored_invite: str | None = None,
        homepage: str | None = None,
        description: str | None = None,
        default_branch: str | None = None,
    ) -> SupportServer | None:
        key = repository.casefold()
        now = time.monotonic()
        cached = self._cache.get(key)
        if cached is not None and now < cached[0]:
            return cached[1]
        async with self._lock(key):
            cached = self._cache.get(key)
            if cached is not None and time.monotonic() < cached[0]:
                return cached[1]
            try:
                server = await self._resolve(
                    repository=repository,
                    stored_invite=stored_invite,
                    homepage=homepage,
                    description=description,
                    default_branch=default_branch,
                )
                ttl = _CACHE_TTL_SECONDS if server is not None else _MISS_TTL_SECONDS
                self._cache[key] = (time.monotonic() + ttl, server)
                return server
            except Exception as exc:
                log.info(
                    "Could not resolve Discord support server for %s: %s",
                    repository,
                    exc,
                )
                self._cache[key] = (time.monotonic() + 180.0, None)
                return None


support_servers = SupportServerCache()

__all__ = [
    "SupportServer",
    "SupportServerCache",
    "extract_discord_links",
    "primary_invite_code",
    "support_servers",
]
