"""What discovery lets in, and which repositories it reads first."""

import asyncio
from datetime import UTC, datetime, timedelta

import pytest

import shelf.web.app  # noqa: F401  (first, or the imports go in a circle)
from shelf.catalog.detection import detect
from shelf.models import Catalog
from shelf.refresh import discovery
from shelf.refresh.github import GitHub


def verdict(description, readme=None, name="owner/thing", topics=()):
    return detect({"full_name": name, "description": description, "topics": topics, "language": "Python"}, readme)


@pytest.mark.parametrize("name, description, readme", [
    (
        "someone/AIO-Discord-Bot",
        "All in One Discord Bot made by using Discord.JS version 14. It has many features from mod-logs to slash commands.",
        "# AIO\n\n**AIO-Bot** is an all-in-one Discord application. Built on the modern Discord.js framework.",
    ),
    ("someone/helper", "", "Helper is a multipurpose Discord bot for your server.\n\nIt has a command handler for discord.js."),
    ("someone/helper", "Keeps a server tidy", "Built on the modern Discord.js framework with a MongoDB database."),
    ("someone/KeeperBot", "Keeps a server tidy", "A command handler for discord.js with moderation built in."),
    ("someone/thing", "My Discord-Bot using JDA (The Discord Library a friend and I wrote)", None),
    ("someone/thing", "Keeper is a Tale themed Discord pet-style Bot. Programmed using the Discord.py Framework alongside MongoDB.", None),
    ("someone/thing", "Source code for the Amusement Club Discord bot using the Oceanic discord library", None),
    ("someone/thing", "Barebones version of a bot built with the Discord.py framework for demonstration of rescue processes.", None),
    ("someone/thing", "Startup script for a Discord bot built using the discord.js-commando framework.", None),
    ("someone/thing", "My first attempt at learning the discord library in python.", None),
    ("someone/thing", "This is an educational series to create a discord chatbot using Hikari, a Discord API Wrapper for Python", None),
])
def test_bots_and_lessons_stay_out(name, description, readme):
    found = verdict(description, readme, name)
    assert not found.accepted, found.steps


@pytest.mark.parametrize("name, description, readme", [
    ("someone/thing", "Discord bot framework built on top of discord.js for advanced and amazing bots.", None),
    ("someone/thing", "All in one Discord bot framework for discord.js", None),
    ("someone/thing", "A library to create a Discord bot, a wrapper for the Discord API", None),
    ("someone/thing", "JDA framework with everything you need for a modern bot!", None),
    ("someone/thing", "Create a Discord Bot with Go using this Discord API Wrapper (SDK Client).", None),
    ("someone/MetaBot", "Muffins High-Level Discord Bot Framework", "MetaBot is a high-level framework built on top of discord.js."),
    ("someone/thing", "", "A command handler for discord.js.\n\nThe example is a Discord bot with two commands."),
    ("someone/thing", "An extension of the Discord.py library to improve the bot development process.", None),
    ("someone/thing", "", "An opinionated Discord.js framework: typed commands and hooks."),
])
def test_libraries_and_frameworks_still_come_in(name, description, readme):
    found = verdict(description, readme, name)
    assert found.accepted, found.steps


def test_a_hyphen_does_not_turn_a_bot_library_into_a_bot():
    assert verdict("Easy to use Discord-bot framework.", topics=("discord-library",)).accepted


def test_quiet_repositories_need_stars_to_get_in():
    def accepted(days, stars, **more):
        repo = {"full_name": "someone/thing", "description": "A Discord API wrapper", "language": "Python",
                "pushed_at": ago(days=days), "stargazers_count": stars}
        return detect(repo, "# Thing", **more).accepted

    assert accepted(5, 0) and accepted(1700, 0) and accepted(2500, 10)
    assert not accepted(2500, 9)
    assert accepted(2500, 0, known=True)


@pytest.mark.parametrize("readme, accepted", [(None, True), ("", False), (" \n\n", False), ("# Thing", True)])
def test_a_repository_needs_a_readme(readme, accepted):
    repo = {"full_name": "someone/thing", "description": "A Discord API wrapper", "language": "Python"}
    assert detect(repo, readme).accepted is accepted
    assert detect(repo, readme, known=True).accepted


def test_a_readme_that_failed_to_load_is_not_an_empty_one():
    async def get(path, **_):
        if "broken" in path:
            raise TimeoutError
        return None if "none" in path else "# Thing"

    github = GitHub.__new__(GitHub)
    github.http = type("Http", (), {"authorization": ""})()
    github.get = get
    found = asyncio.run(github.readmes(["someone/thing", "someone/none", "someone/broken"]))
    assert found == {"someone/thing": "# Thing", "someone/none": ""}


def test_a_listed_library_is_never_dropped_for_its_name():
    repo = {"full_name": "someone/KeeperBot", "description": "Keeps a server tidy", "topics": (), "language": "Python"}
    assert detect(repo, "", known=True).accepted


def ago(**days):
    return (datetime.now(UTC) - timedelta(**days)).strftime("%Y-%m-%dT%H:%M:%SZ")


class Log:
    async def add(self, *_):
        pass


class SearchOnly:
    """GitHub's search over a few made-up repositories; `crowded` has too many results for one search."""

    def __init__(self, repositories=(), crowded=lambda query: False):
        self.repositories, self.crowded, self.asked = repositories, crowded, []

    async def get(self, path, **params):
        self.asked.append(params["q"])
        first, last = params["q"].split("pushed:")[1].split()[0].split("..")
        items = [repo for repo in self.repositories if first <= repo["pushed_at"][:10] <= last]
        return {"items": items, "total_count": 1_500 if self.crowded(params["q"]) else len(items)}


def crawler(github):
    return discovery.Discovery(github, Catalog(), Log())


def ranges(github):
    return [query.split("pushed:")[1].split()[0].split("..") for query in github.asked]


def test_deep_crawl_reads_the_newest_commits_first_across_all_searches():
    github = SearchOnly()
    asyncio.run(crawler(github).crawl())
    # Every search's last year comes before any search's older years.
    year = (datetime.now(UTC) - timedelta(days=366)).date().isoformat()
    assert len(github.asked) == discovery.DEEP_PAGES
    assert all(first >= year for first, _ in ranges(github))


def test_quiet_repositories_wait_until_everything_newer_is_read():
    github = SearchOnly()
    found = crawler(github)
    for _ in range(12):
        asyncio.run(found.crawl())
    ends = [last for _, last in ranges(github)]
    assert ends == sorted(ends, reverse=True)
    quiet = (datetime.now(UTC) - discovery.QUIET).date().isoformat()
    assert sum(last <= quiet for last in ends) == len(discovery.QUERIES)


def test_a_crowded_range_is_split_and_the_newer_half_read_first():
    github = SearchOnly()
    github.crowded = lambda query: len(github.asked) == 1
    asyncio.run(crawler(github).crawl())
    (whole, whole_end), (newer, newer_end) = ranges(github)[:2]
    assert newer_end == whole_end and newer > whole


def test_the_recent_sweep_skips_quiet_repositories():
    github = SearchOnly()
    found = crawler(github)
    asked = []

    async def get(path, **params):
        asked.append(params["q"])
        return {"items": [], "total_count": 0}

    github.get = get
    asyncio.run(found.sweep())
    quiet = (datetime.now(UTC) - discovery.QUIET).date().isoformat()
    assert asked and all(f"pushed:>={quiet}" in query for query in asked)


def test_newer_commits_are_judged_first(monkeypatch):
    repos = [
        {"id": number, "full_name": f"owner/{number}", "pushed_at": ago(days=days), "updated_at": ago(days=1)}
        for number, days in enumerate((2500, 3, 400), 1)
    ]
    found = crawler(SearchOnly())
    judged = []

    async def nothing(*_, **__):
        return []

    async def results():
        return repos

    async def judge(candidates):
        judged.extend(repo["id"] for repo in candidates)
        return []

    for name in ("load", "forget", "save"):
        monkeypatch.setattr(found.seen, name, nothing)
    monkeypatch.setattr(discovery, "load_state", lambda key: asyncio.sleep(0, discovery.State()))
    monkeypatch.setattr(discovery, "save_state", nothing)
    monkeypatch.setattr(found, "sweep", results)
    monkeypatch.setattr(found, "crawl", nothing)
    monkeypatch.setattr(found, "judge", judge)
    found.github.http = type("Http", (), {"rate_wait_exceeded": False})()
    asyncio.run(found.run())
    assert judged == [2, 3, 1]
