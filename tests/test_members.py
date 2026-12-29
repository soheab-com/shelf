"""The member list: who is a person, who is a bot, and which role puts someone where."""

import pytest

from shelf.web import members

pytestmark = pytest.mark.no_database


def library(id, people=(), **values):
    return {"id": id, "name": f"lib{id}", "stars": 0, "people": list(people), **values}


def person(login, *roles, name="", commits=0):
    return {"login": login, "name": name, "roles": list(roles), "commits": commits}


def test_people_are_grouped_by_their_strongest_role():
    row = library(1, [
        person("busy", "committer", commits=9), person("lead", "codeowner", "committer", commits=2), person("org", "member"),
        person("", "author", name="Lead Name"), person("a/team", "team"), person("dependabot[bot]", "committer", commits=5),
    ], maintainers=["Extra"])
    row["people"][1]["name"] = "Lead Name"
    other, only_member = library(2, [person("BUSY", "owner")]), library(3, [person("busy", "member")])
    found = members.groups(row, [row, other, only_member], lambda id: f"/{id}")
    assert {title: [entry["login"] for entry in people] for title, people in found.items()} == {
        "Maintainers": ["lead", "Extra"], "Contributors": ["busy"], "Credited": [], "Organization": ["org"]}
    assert [entry["url"] for entry in found["Contributors"][0]["libraries"]] == ["/2"]


def test_a_bot_is_listed_once_whichever_way_github_names_it():
    row = library(1, recent_commits=[{"login": "dependabot[bot]", "avatar": "https://x/y"}, {"login": "abbot"}],
                  recent_pulls=[{"author": "dependabot"}, {"author": "someone"}])
    found = members.bots(row)
    assert [(bot["login"], bot["commits"], bot["avatar"]) for bot in found] == [("dependabot[bot]", 1, "https://x/y")]


def test_a_library_posts_its_own_tabs():
    row = library(1, repository="Example/Lib.js", description="A library.", homepage="https://github.com/Example/Lib.js/", stars=1200)
    bot = members.library_bot(row, "pulls")
    assert (bot["name"], bot["handle"], bot["links"]) == ("lib1 Activity", "lib.js-activity", [["Example/Lib.js", "https://github.com/Example/Lib.js"]])
    assert [entry["name"] for entry in members.library_bots(row, ["overview", "health", "issues", "commits"])] == ["lib1", "lib1 Health", "lib1 Activity"]
