"""Models for Discord support server detection, invite metadata, and widget data."""

from __future__ import annotations

import msgspec

VERIFICATION_LABELS: dict[int, str] = {
    0: "None",
    1: "Low (verified email)",
    2: "Medium (registered > 5 min)",
    3: "High (member > 10 min)",
    4: "Highest (verified phone)",
}

FEATURE_LABELS: dict[str, str] = {
    "VERIFIED": "Verified",
    "PARTNERED": "Partnered",
    "COMMUNITY": "Community",
    "DISCOVERABLE": "Discoverable",
    "VANITY_URL": "Vanity URL",
    "ANIMATED_ICON": "Animated icon",
    "ANIMATED_BANNER": "Animated banner",
    "BANNER": "Server banner",
    "INVITE_SPLASH": "Invite splash",
    "WELCOME_SCREEN_ENABLED": "Welcome screen",
    "NEWS": "Announcement channels",
    "PREVIEW_ENABLED": "Server preview",
    "ROLE_ICONS": "Role icons",
    "AUTO_MODERATION": "AutoMod",
    "DEVELOPER_SUPPORT_SERVER": "Developer support",
    "GUILD_ONBOARDING": "Onboarding",
    "GUILD_SERVER_GUIDE": "Server guide",
    "SOUNDBOARD": "Soundboard",
}


class InviteGuild(msgspec.Struct, frozen=True, omit_defaults=True):
    id: str
    name: str
    description: str | None = None
    icon: str | None = None
    splash: str | None = None
    banner: str | None = None
    vanity_url_code: str | None = None
    verification_level: int | None = None
    nsfw_level: int | None = None
    premium_subscription_count: int | None = None
    premium_tier: int | None = None
    features: list[str] = msgspec.field(default_factory=list)


class InviteChannel(msgspec.Struct, frozen=True, omit_defaults=True):
    id: str
    name: str | None = None
    type: int = 0


class DiscordInviter(msgspec.Struct, frozen=True, omit_defaults=True):
    username: str
    global_name: str | None = None


class DiscordInviteResponse(msgspec.Struct, frozen=True, omit_defaults=True):
    code: str
    guild: InviteGuild | None = None
    channel: InviteChannel | None = None
    approximate_member_count: int | None = None
    approximate_presence_count: int | None = None
    expires_at: str | None = None
    inviter: DiscordInviter | None = None
    raw_json: bytes = b""


class DiscordWidgetChannel(msgspec.Struct, frozen=True, omit_defaults=True):
    id: str
    name: str
    position: int = 0


class DiscordWidgetMember(msgspec.Struct, frozen=True, omit_defaults=True):
    id: str
    username: str
    status: str = "online"
    avatar_url: str | None = None
    channel_id: str | None = None


class DiscordWidgetResponse(msgspec.Struct, frozen=True, omit_defaults=True):
    id: str
    name: str
    instant_invite: str | None = None
    presence_count: int | None = None
    channels: list[DiscordWidgetChannel] = msgspec.field(default_factory=list)
    members: list[DiscordWidgetMember] = msgspec.field(default_factory=list)
    raw_json: bytes = b""


class SupportServer(msgspec.Struct, frozen=True, kw_only=True, omit_defaults=True):
    """Normalized Discord support server details for a catalogued library."""

    guild_id: str
    name: str
    invite_url: str | None = None
    code: str | None = None
    description: str | None = None
    icon_url: str | None = None
    banner_url: str | None = None
    splash_url: str | None = None
    vanity_url_code: str | None = None
    member_count: int | None = None
    online_count: int | None = None
    boost_count: int | None = None
    verification_label: str | None = None
    channel_name: str | None = None
    expires_at: str | None = None
    verified: bool = False
    partnered: bool = False
    discoverable: bool = False
    shared_hub: bool = False
    feature_labels: tuple[str, ...] = ()
    widget_enabled: bool = False
    widget_url: str | None = None
    widget_channels: tuple[str, ...] = ()
    widget_members: tuple[DiscordWidgetMember, ...] = ()
    detected_from: str | None = None
    boost_level: int | None = None
    age_restriction: str | None = None
    invite_creator: str | None = None
    invite_channel_id: str | None = None
    invite_json: str | None = None
    widget_json: str | None = None
    observed_at: str | None = None
