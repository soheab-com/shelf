"""Rules that decide what counts as a Discord library, add-on or fork, and display rows."""

from __future__ import annotations

import logging
import re
from collections.abc import Iterable
from datetime import UTC, datetime, timedelta
from typing import Any
from urllib.parse import quote, urljoin, urlsplit

import msgspec

from shelf.models import (
    Detection,
    Library,
)

log = logging.getLogger(__name__)


QUERIES = (
    "topic:discord-api",
    "topic:discord-wrapper",
    '"discord api wrapper" in:description',
    '"discord library" in:description',
    '"discord api library" in:readme',
    '"discord.js" "plugin" in:description',
    '"discord.py" "extension" in:description',
    '"hikari" "command" "handler" in:description',
    "topic:discord-library",
    "topic:discord-api-wrapper",
    "topic:discord-api-library",
    "topic:discord-sdk",
    # Frameworks built on a library, like Sapphire on discord.js, call themselves bot frameworks.
    "topic:discord-bot-framework",
    "topic:discord-framework",
    '"discord bot framework" in:description',
    '"discord.js" framework in:description',
    '"discord.py" framework in:description',
)
# Topics that maintainers only use for a Discord API library itself.
LIBRARY_TOPICS = frozenset(
    {
        "discord-api-wrapper",
        "discord-api-library",
        "discord-library",
        "discord-wrapper",
        "discord-sdk",
    }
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
    r"(?<![\w.])(" + "|".join(re.escape(name) for name in PARENTS) + r")(?!\w|\.\w)",
    re.I,
)
ADDON = re.compile(
    r"\b(?:add[ -]?ons?|extensions?|plug[ -]?ins?|cogs?|command handler|(?:bot |command )?frameworks?|"
    r"sharding (?:solution|manager)|music (?:framework|player)|lavalink (?:client|wrapper)|"
    r"helpers?|utilities|adapter|middleware|sharding library)\b",
    re.I,
)
ADDON_RELATION = re.compile(
    r"^(?:[\w-]+ ){0,3}(?:for|of|to|around|extending|supplementing) (?:[\w.,/-]+ ){0,5}$", re.I
)
ADDON_QUALIFIER = re.compile(r"^\s*(?:[\w-]+ ){0,2}$")
SEEDS = (
    "discordjs/discord.js",
    "Rapptz/discord.py",
    "Pycord-Development/pycord",
    "nextcord/nextcord",
    "DisnakeDev/disnake",
    "hikari-py/hikari",
    "discord-net/Discord.Net",
    "discord-jda/JDA",
    "bwmarrin/discordgo",
    "serenity-rs/serenity",
    "twilight-rs/twilight",
    "DSharpPlus/DSharpPlus",
    "kordlib/kord",
    "abalabahaha/eris",
    "discordeno/discordeno",
    "discordrb/discordrb",
    "discord-php/DiscordPHP",
    "discordcr/discordcr",
    "NostrumProject/nostrum",
    "joyn-gg/discord.http",
)
WRAPPER = re.compile(
    r"(?:discord(?:'s)? (?:bot |rest |gateway |voice )?(?:api|library|sdk|wrapper)|"
    r"(?:wrapper|library|sdk|client|framework) (?:for|around) (?:the )?discord)",
    re.I,
)
LIBRARY = re.compile(
    r"\b(?:wrapper|library|sdk|bindings|framework|implementation)\b", re.I
)
PROJECT = re.compile(
    r"^(?:(?:an?|the|official|unofficial|simple|powerful|modern|async|asynchronous|"
    r"lightweight|open.source|self.hosted|pretty|basic|personal|custom)\s+)*"
    r"(?:discord bot\b(?! (?:framework|library|sdk|wrapper))|"
    r"(?:collection|list|mirror|documentation|example|template|starter|tutorial|types)\b)"
    # Also a project when the bot, template or game is the subject anywhere: "A multipurpose Discord bot
    # built on discord.js", "Arashi is a public Discord bot", "…, an advanced Discord payment bot". Up to four
    # describing words may come between, but not "to", "for" and the like, so "a library to create a bot"
    # still counts as a library. "Bot framework", "bot library" and plural "bots" never match.
    # "All in one" is the exception among the small words, and "Discord-Bot" counts like "Discord bot".
    r"|(?:^\W*(?:this is |it(?:'s| is) )?(?:an?\s+|the\s+|my\s+|our\s+)?|\bis\s+an?\s+|,\s*an?\s+)"
    r"(?:all[ -]in[ -]one\s+|(?!(?:to|for|with|of|and|or|a|an|the|your|my|in|on|that|which|using|built|every|any|all)\b)"
    r"[\w.'’+,-]+\s+){0,6}"
    r"(?:(?:[\w.'’]+-){0,3}\w*bot|template|boilerplate|game)\b(?!s\b|-)"
    r"(?!\s*(?:(?!(?:to|for|with|of|in|on|every|any|all|using)\b)[\w.'’-]+\s+){0,2}?(?:framework|library|libraries|lib|sdk|wrapper|api|maker|builder|toolkit|kit|creation|"
    r"development|developers?|handler|commands?|core|base|engine|platform|tools?|modules?|packages?|clients?|"
    r"interactions?|plugins?|extensions?|add-?ons?)\b)"
    # The code of one bot, and what someone made to learn or to teach.
    r"|\b(?:source code|(?:start-?up )?scripts?|(?:barebones?|bare|demo) version) (?:for|of) (?:[\w.'’&-]+ ){0,5}[\w-]*bot\b"
    r"(?! (?:framework|library|sdk))"
    r"|\bmy (?:very )?first (?:\w+ ){0,3}(?:attempts?|bot|project|time|try)\b|\b(?:educational|tutorial|video) series\b"
    r"|\bdemonstrates? (?:how to )?(?:building|build|creating|create|making|make)\b|\bteaching the basics\b",
    re.I,
)
DEPENDENCY = re.compile(
    r"\b(?:uses? (?:the |a )?|powered by |built (?:on|with|using) |"
    r"based on |compatibility with |for (?:the |a )?)(?:[\w.#+-]+ ){0,3}discord (?:api )?library\b"
    r"|\b(?:lavalink|music framework|command handler|sharding solution|library compatibility)\b",
    re.I,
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
EDITABLE = (
    "name",
    "description",
    "documentation",
    "changelog",
    "maintainers",
    "features",
    "parents",
)
LIST_FIELDS = ("features", "maintainers", "parents")
REPOSITORY_NAME = re.compile(r"[A-Za-z0-9-]+/[A-Za-z0-9_.-]+")


ACTIVITY_LIMIT = 15
FORK_LIMIT = 20
RELEASE_SAMPLE = 20
BOT_AUTHOR = re.compile(
    r"\[bot\]$|^(?:dependabot|renovate|github-actions|pre-commit-ci|allcontributors|snyk-bot)\b",
    re.I,
)


def is_branch_merge(message: str, parents: int = 0) -> bool:
    headline = message.casefold()
    return not headline.startswith("merge pull request #") and (
        parents > 1
        or headline.startswith(("merge branch ", "merge remote-tracking branch "))
    )


def human_pull(*actors: dict[str, Any] | None) -> bool:
    return any(
        actor
        and (login := actor.get("login"))
        and not BOT_AUTHOR.search(login)
        and (actor.get("__typename") or actor.get("type")) != "Bot"
        for actor in actors
    )


def safe_url(value: str) -> str:
    try:
        url = urlsplit(value)
        if (
            url.scheme in ("https", "http")
            and url.hostname
            and not url.username
            and not url.password
        ):
            return value
    except ValueError:
        pass
    return ""


def display(library: Library, overrides: dict[str, str]) -> dict[str, Any]:
    fields = msgspec.to_builtins(library)
    for field, value in overrides.items():
        fields[field] = (
            [part.strip() for part in value.split(",") if part.strip()]
            if field in LIST_FIELDS
            else value
        )
    return fields


def description_matches(description: str) -> bool:
    return bool(
        WRAPPER.search(description)
        and LIBRARY.search(description)
        and not PROJECT.search(description)
        and not DEPENDENCY.search(description)
    )


TOPIC_REJECT = re.compile(
    r"\b(?:self-?bot|bot\b(?!s? (?:framework|library|sdk))|transcript|viewer|blaster|spammer|rpc|"
    r"rich presence|activity|webhook|template|example|documentation)",
    re.I,
)


TOOL_DESCRIPTION = re.compile(
    r"\b(?:self-?bot|transcript|viewer|blaster|spammer|rich presence|activity|webhook|template|example)",
    re.I,
)


def topic_evidence(description: str, topics: Iterable[str]) -> bool:
    """A library topic counts only when the description also calls it a library and not a bot or tool."""
    return bool(
        LIBRARY_TOPICS.intersection(topics)
        and LIBRARY.search(description)
        and re.search(r"discord", description, re.I)
        and not PROJECT.search(description)
        and not DEPENDENCY.search(description)
        and not TOPIC_REJECT.search(description)
    )


NOT_BUILT_ON = re.compile(
    r"-?(?:inspired|like|style)\b|\b(?:inspired by|similar to|alternative to|port of|modell?ed on|instead of)\b",
    re.I,
)


# "Built with the Discord.py framework" calls discord.py itself a framework: the project only uses it.
MADE_WITH = re.compile(
    r"(?<![\w-])(?:(?:built|made|written|coded|programmed|created|developed|powered|based|runs?|running)"
    r"(?: up)? (?:on|in|with|by|using|via|from)|using|uses|utili[sz](?:es|ing))(?: top of)?(?: (?:the|a|modern|latest|popular|powerful|official)){0,4}\s*$",
    re.I,
)
ITSELF = re.compile(r"\s*(?:v?\d[\w.]*\s+)?(?:framework|library)\b", re.I)


def addon_parents(description: str, intro: list[str]) -> list[str]:
    if PROJECT.search(description):
        return []
    for line in (description, *intro[:8]):
        matches = list(PARENT_NAME.finditer(line))
        parents = []
        for marker in ADDON.finditer(line):
            for parent in matches:
                before = line[marker.end() : parent.start()].strip() + " "
                after = line[parent.end() : marker.start()]
                between = before if marker.end() < parent.start() else after
                if (
                    parent.end() <= marker.start()
                    and ITSELF.fullmatch(line[parent.end() : marker.end()])
                    and MADE_WITH.search(line[: parent.start()])
                ):
                    continue
                if NOT_BUILT_ON.search(between) or NOT_BUILT_ON.match(
                    line[parent.end() :]
                ):
                    continue  # "a discord.py-inspired framework", "similar to discord.js": not built on it.
                if (
                    marker.end() < parent.start() and ADDON_RELATION.fullmatch(before)
                ) or (
                    parent.end() <= marker.start() and ADDON_QUALIFIER.fullmatch(after)
                ):
                    parents.append(PARENTS[parent.group().casefold()])
                    suffix = line[parent.end() :]
                    for extra in PARENT_NAME.finditer(suffix):
                        if re.fullmatch(
                            r"(?:\s*[,/&+]\s*|\s+(?:and|or)\s+)+",
                            suffix[: extra.start()],
                        ):
                            parents.append(PARENTS[extra.group().casefold()])
                        break
        if parents:
            return list(dict.fromkeys(parents))
    return []


README_SKIP = re.compile(
    r"^(?:#|\[|<|!|\||> \[|[-*+] |\d+[.)] |[\"'{}]|\w[\w-]*\s*[:=]\s*[\"'{\[])"
)


def readme_intro(readme: str) -> list[str]:
    """The README's opening prose: no headings, badges, images, tables, list items, code or settings.
    List items usually describe other things (dependencies, features), not the project itself."""
    lines, fenced = [], False
    for line in readme[:10_000].splitlines():
        stripped = line.strip()
        if stripped.startswith(("```", "~~~")):
            fenced = not fenced
            continue
        if (
            stripped
            and not fenced
            and not line.startswith(("    ", "\t"))
            and not README_SKIP.match(stripped)
        ):
            lines.append(stripped)
    return "\n".join(lines)[:1600].splitlines()


# Without a push for this long, a repository needs some stars to be added.
QUIET = timedelta(days=5 * 365)
QUIET_STARS = 10


def forgotten(repo: dict[str, Any]) -> bool:
    pushed = repo.get("pushed_at") or ""
    return bool(
        pushed
        and pushed[:10] < (datetime.now(UTC) - QUIET).date().isoformat()
        and int(repo.get("stargazers_count") or 0) < QUIET_STARS
    )


BOT_NAME = re.compile(r"bot(?:[-_.]?(?:v?\d[\d.]*|js|ts|py))?$", re.I)
USES = re.compile(r"\b(?:using|via|with|from|by|utili[sz]ing)\b", re.I)


def named_like_a_bot(repo: dict[str, Any]) -> bool:
    """Named "…bot", and the description doesn't say it's a library or add-on before it says what it uses."""
    name = str(repo.get("full_name") or "").rpartition("/")[2]
    claim = USES.split(repo.get("description") or "", maxsplit=1)[0]
    return bool(BOT_NAME.search(name) and not (LIBRARY.search(claim) or ADDON.search(claim)))


def readme_project(intro: list[str]) -> str:
    """What the README's opening calls the project, when that's a bot or the like and not a library."""
    for line in intro[:3]:
        if description_matches(line) or addon_parents("", [line]):
            return ""
        if hit := _hit(PROJECT, line):
            return hit
    return ""


def _hit(pattern: re.Pattern[str], text: str) -> str:
    match = pattern.search(text)
    return f"“{match.group().strip()}”" if match else ""


def detect(
    repo: dict[str, Any],
    readme: str | None,
    *,
    known: bool = False,
    previous_parents: tuple[str, ...] = (),
) -> Detection:
    """Discovery's verdict on a repository from its GitHub metadata and README. `inspect` and the
    owner's detection check both use this, so the check always explains the real rules.
    `readme` is None while it hasn't been read, and empty when there is none."""
    description = repo.get("description") or ""
    topics = repo.get("topics") or ()
    steps: list[tuple[str, bool | None, str]] = []
    if repo.get("private") or not repo.get("language"):
        steps.append(
            (
                "Public with a detected language",
                False,
                "The repository is private."
                if repo.get("private")
                else "GitHub detected no language for it.",
            )
        )
        return Detection(False, "", [], False, steps)
    steps.append(("Public with a detected language", True, repo["language"]))
    if repo.get("fork") and not known:
        # Search reaches thousands of untouched copies of popular libraries. A fork counts once someone
        # has pushed their own work to it and someone else has starred it.
        own_work = (repo.get("pushed_at") or "") > (repo.get("created_at") or "~")
        stars = int(repo.get("stargazers_count") or 0)
        if not (own_work and stars):
            steps.append(
                (
                    "A fork with its own changes",
                    False,
                    "Nothing pushed since it was forked"
                    if not own_work
                    else "No stars yet",
                )
            )
            return Detection(False, "", [], False, steps)
        steps.append(
            (
                "A fork with its own changes",
                True,
                f"Pushed to since forking, {stars:,} star{'s' if stars != 1 else ''}",
            )
        )

    if not known and forgotten(repo):
        steps.append(
            (
                "Active or well known",
                False,
                f"Last push {repo['pushed_at'][:10]}, over 5 years ago, and fewer than {QUIET_STARS} stars",
            )
        )
        return Detection(False, "", [], False, steps)

    if not known and named_like_a_bot(repo):
        steps.append(
            (
                "Not named like a bot",
                False,
                "Its name ends in “bot”, and the description doesn't call it a library or an add-on",
            )
        )
        return Detection(False, "", [], False, steps)

    if not known and readme is not None and not readme.strip():
        steps.append(("Has a README", False, "There's no README, or it's empty"))
        return Detection(False, "", [], False, steps)

    intro = readme_intro(readme or "")
    unfit = "" if known else readme_project(intro)
    described = description_matches(description)
    parents = (
        []
        if known and not previous_parents
        else addon_parents(description, [] if described or unfit else intro)
    )
    # A library's README naming itself ("discordgo helpers") doesn't make it an add-on of itself.
    parents = [
        parent
        for parent in parents
        if parent.casefold() != str(repo.get("full_name") or "").casefold()
    ]
    where = (
        "the description"
        if parents and addon_parents(description, [])
        else "the README intro"
        if parents
        else "an earlier approval"
    )
    if not parents:
        parents = list(previous_parents)
    if parents:
        steps.append(
            ("Add-on for a known library", True, f"{', '.join(parents)}, from {where}")
        )
    else:
        steps.append(
            (
                "Add-on for a known library",
                False,
                "The description calls itself a project, not an add-on: "
                + _hit(PROJECT, description)
                if PROJECT.search(description)
                else f"The README opens with a project: {unfit}"
                if unfit
                else "No add-on word (extension, plugin, cog, handler…) next to a known library's name",
            )
        )

    topic_match = topic_evidence(description, topics)
    library_topics = sorted(LIBRARY_TOPICS.intersection(topics))
    if topic_match:
        steps.append(("Library topic", True, ", ".join(library_topics)))
    elif not library_topics:
        steps.append(
            ("Library topic", False, "None of: " + ", ".join(sorted(LIBRARY_TOPICS)))
        )
    else:
        reason = (
            "the description doesn't call it a wrapper, library, SDK, bindings or framework"
            if not LIBRARY.search(description)
            else "the description doesn't mention Discord"
            if not re.search(r"discord", description, re.I)
            else "the description reads as a project: " + _hit(PROJECT, description)
            if PROJECT.search(description)
            else "the description says it depends on a library: "
            + _hit(DEPENDENCY, description)
            if DEPENDENCY.search(description)
            else "the description names a rejected kind of tool: "
            + _hit(TOPIC_REJECT, description)
        )
        steps.append(
            ("Library topic", False, f"Has {', '.join(library_topics)}, but {reason}")
        )

    if described:
        steps.append(
            (
                "Description",
                True,
                f"{_hit(WRAPPER, description)} and {_hit(LIBRARY, description)}",
            )
        )
    else:
        steps.append(
            (
                "Description",
                False,
                "Empty"
                if not description
                else "No phrase like “Discord API wrapper” or “library for Discord”"
                if not WRAPPER.search(description)
                else "Mentions Discord but never says wrapper, library, SDK, bindings or framework"
                if not LIBRARY.search(description)
                else "Reads as a project: " + _hit(PROJECT, description)
                if PROJECT.search(description)
                else "Depends on a library rather than being one: "
                + _hit(DEPENDENCY, description),
            )
        )

    blocked = (
        PROJECT.search(description)
        or DEPENDENCY.search(description)
        or (
            # A README line can't overrule a description that says it's another kind of tool, like an activity changer.
            bool(description) and TOOL_DESCRIPTION.search(description)
        )
    )
    intro_line = next((line for line in intro[:8] if description_matches(line)), "")
    if described:
        steps.append(
            ("README intro", None, "Not needed, the description already matched")
        )
    elif blocked:
        steps.append(
            (
                "README intro",
                False,
                "Skipped: the description rules it out ("
                + (_hit(PROJECT, description) or _hit(DEPENDENCY, description))
                + ")",
            )
        )
    elif unfit:
        steps.append(("README intro", False, f"Skipped: it opens with a project, {unfit}"))
    elif intro_line:
        steps.append(("README intro", True, intro_line[:240]))
    else:
        steps.append(
            (
                "README intro",
                False,
                "None of the first 8 prose lines describe a Discord library"
                if intro
                else "No README prose to read",
            )
        )

    accepted = bool(
        known
        or parents
        or topic_match
        or described
        or (not blocked and not unfit and intro_line)
    )
    if known:
        steps.append(
            (
                "Known repository",
                True,
                "Seeded, already on Shelf or approved from a suggestion",
            )
        )
    evidence = (
        (
            "GitHub description or README"
            if parents
            else "GitHub description"
            if described
            else "GitHub topics"
            if topic_match
            else "Known repository"
            if known
            else "README"
        )
        if accepted
        else ""
    )
    return Detection(accepted, evidence, parents, topic_match, steps)


def repository_banner(readme: str, repository: str, branch: str) -> str:
    raw_root = (
        f"https://raw.githubusercontent.com/{repository}/{quote(branch, safe='')}/"
    )
    markdown = re.findall(r"!\[([^\]\n]*)\]\(<?([^\s)>]+)", readme[:18_000])
    html_images = re.findall(r"<img\b[^>]+>", readme[:18_000], re.I)
    for image in html_images:
        alt = re.search(r'\balt=["\']([^"\']*)', image, re.I)
        source = re.search(r'\bsrc=["\']([^"\']*)', image, re.I)
        if source:
            markdown.append((alt[1] if alt else "", source[1]))
    for label, target in markdown:
        if not re.search(
            r"\b(?:banner|hero|header|cover|logo)\b", label + " " + target, re.I
        ):
            continue
        try:
            if target.startswith("/") and not target.startswith("//"):
                target = target.lstrip("/")
            url = safe_url(urljoin(raw_root, target))
        except ValueError:
            continue
        parsed = urlsplit(url)
        if parsed.scheme == "https" and parsed.hostname in (
            "raw.githubusercontent.com",
            "user-images.githubusercontent.com",
            "images.githubusercontent.com",
        ):
            return url
        if parsed.hostname == "github.com" and parsed.path.startswith(
            "/user-attachments/assets/"
        ):
            return url
    return ""


def social_preview(repo: dict[str, Any]) -> str:
    """The repository's own social preview image. GitHub's generated card (used when none is set) is skipped."""
    if not repo.get("usesCustomOpenGraphImage"):
        return ""
    url = safe_url(repo.get("openGraphImageUrl") or "")
    parsed = urlsplit(url)
    if (
        parsed.scheme == "https"
        and parsed.hostname == "repository-images.githubusercontent.com"
    ):
        return url
    return ""


