"""The member list of the Discord server design: a library's people and bots, by role, each with what their profile shows."""

from __future__ import annotations

from collections import Counter
from collections.abc import Callable, Iterable
from typing import Any

from shelf.catalog.people import MAINTAINING

ROLES = {
    "maintainer": ("Maintainer", "gold"), "codeowner": ("Code Owner", "orange"), "owner": ("Owner", "red"),
    "sponsorable": ("Sponsorable", "pink"), "author": ("Author", "blue"), "committer": ("Contributor", "green"), "member": ("Organization", "purple"),
}
# Pull requests name a bot without the "[bot]" that commits have. The numbers are the pictures of their GitHub apps.
BOTS = {"dependabot": 29110, "renovate": 2740, "github-actions": 15368, "pre-commit-ci": 68672, "snyk-bot": 0, "semantic-release-bot": 0}
JOBS = {
    "dependabot": "Dependencies", "renovate": "Dependencies", "depfu": "Dependencies", "github-actions": "Automation", "pre-commit-ci": "Code Checks",
    "snyk-bot": "Security", "semantic-release-bot": "Releases", "allcontributors": "Contributors", "copilot-swe-agent": "Coding Agent",
}
SHOWN_LIBRARIES = 6


def bot_name(login: str) -> str:
    """The bot's name, or nothing for a person."""
    name = login.lower()
    return login[:-5] if name.endswith("[bot]") else name if name in BOTS else ""


def bots(row: dict[str, Any]) -> list[dict[str, Any]]:
    """Whoever isn't a person in the recent commits, pull requests and issues, the busiest first."""
    work: dict[str, Counter[str]] = {}
    pictures: dict[str, str] = {}
    apps: set[str] = set()
    for key, label in (("recent_commits", "Recent commits"), ("recent_pulls", "Recent pull requests"), ("recent_issues", "Recent issues")):
        for item in row.get(key) or []:
            login = item.get("login") or item.get("author") or ""
            if not (name := bot_name(login)):
                continue
            work.setdefault(name, Counter())[label] += 1
            if login.endswith("[bot]"):
                apps.add(name)
            if item.get("avatar"):
                pictures.setdefault(name, item["avatar"])
    found = []
    for name, counts in sorted(work.items(), key=lambda entry: -entry[1].total()):
        app = name in apps or bool(BOTS.get(name))
        picture = pictures.get(name) or (f"https://avatars.githubusercontent.com/in/{BOTS[name]}?v=4" if BOTS.get(name) else "" if app else f"https://avatars.githubusercontent.com/{name}?size=96")
        found.append({
            "name": name, "login": name + "[bot]" if app else name, "handle": name, "app": True, "avatar": picture,
            "url": f"https://github.com/{'apps/' if app else ''}{name}", "commits": counts["Recent commits"],
            "roles": [["GitHub App" if app else "GitHub Bot", "gray"], *([[JOBS[name], "blue"]] if name in JOBS else [])],
            "facts": [[label, f"{count:,}"] for label, count in counts.items()],
        })
    return found


# A library posts its own pages: which bot is behind each tab, its name after the library's, and what it does.
SENDERS = {
    "": ("", "blurple", "library"), "health": ("Health", "green", "health"), "community": ("Discord", "purple", "discord"),
    "features": ("Features", "purple", "features"), "activity": ("Activity", "gold", "activity"), "packages": ("Packages", "orange", "packages"),
    "addons": ("Add-ons", "blue", "addons"), "forks": ("Forks", "red", "forks"), "reviews": ("Reviews", "pink", "reviews"),
}
ACTIVITY = ("issues", "pulls", "commits", "stars", "changes")


def library_bot(row: dict[str, Any], tab: str = "") -> dict[str, Any]:
    """The library itself, as whoever posts this tab. Its bio is what the repository says about itself."""
    label, tone, command = SENDERS.get("activity" if tab in ACTIVITY else tab, SENDERS[""])
    links = [(row["repository"], f"https://github.com/{row['repository']}"), ("Documentation", row.get("documentation")), ("Website", row.get("homepage"))]
    facts = [("Command", f"/{command}"), ("Stars", f"{row.get('stars') or 0:,}"), ("Language", row.get("language")), ("License", row.get("license")), ("Latest version", row.get("release"))]
    seen: set[str] = set()
    return {
        "name": f"{row['name']} {label}".strip(), "handle": row["repository"].split("/")[-1].lower() + (f"-{command}" if label else ""), "login": "",
        "app": True, "avatar": row.get("avatar") or "", "about": row.get("description") or "", "commits": 0,
        "links": [[name, url] for name, url in links if url and url.startswith(("https://", "http://")) and not (url.rstrip("/") in seen or seen.add(url.rstrip("/")))],
        "roles": [["Library", "blurple"], *([[label, tone]] if label else [])],
        "facts": [[name, value] for name, value in facts if value],
    }


def library_bots(row: dict[str, Any], tabs: Iterable[str]) -> list[dict[str, Any]]:
    """One for the library and one for each of its channels."""
    shown = dict.fromkeys("activity" if tab in ACTIVITY else tab for tab in tabs)
    return [library_bot(row), *(library_bot(row, tab) for tab in SENDERS if tab and tab in shown)]


def libraries_by_person(rows: Iterable[dict[str, Any]]) -> dict[str, list[dict[str, Any]]]:
    """Every library someone works on, the most starred first. Being in its organization alone doesn't count."""
    found: dict[str, list[dict[str, Any]]] = {}
    for row in sorted(rows, key=lambda row: -(row.get("stars") or 0)):
        for person in row.get("people") or []:
            if person.get("login") and set(person["roles"]) - {"member", "team"}:
                found.setdefault(person["login"].lower(), []).append(row)
    return found


def groups(row: dict[str, Any], rows: Iterable[dict[str, Any]], library_url: Callable[[int], str]) -> dict[str, list[dict[str, Any]]]:
    elsewhere = libraries_by_person(rows)
    maintainers = {login.lower() for login in row.get("maintainers") or []}
    everyone = [person for person in row.get("people") or [] if "team" not in person["roles"] and not bot_name(person.get("login") or "")]
    known = {(person.get("login") or "").lower() for person in everyone}
    everyone += [{"login": login, "name": "", "roles": ["maintainer"]} for login in row.get("maintainers") or [] if login.lower() not in known]
    # The same name without an account is most likely who has one here.
    names = {person["name"].casefold() for person in everyone if person.get("login") and person.get("name")}

    listed: dict[str, list[dict[str, Any]]] = {"Maintainers": [], "Contributors": [], "Credited": [], "Organization": []}
    for person in everyone:
        login, name, commits = person.get("login") or "", person.get("name") or "", person.get("commits") or 0
        if not login and (not name or name.casefold() in names):
            continue
        roles = set(person["roles"])
        if login.lower() in maintainers:
            roles.add("maintainer")
        group = ("Maintainers" if roles & {*MAINTAINING, "owner"} else "Contributors" if commits
                 else "Credited" if roles & {"author", "committer"} else "Organization")
        others = [other for other in elsewhere.get(login.lower(), []) if other["id"] != row["id"]] if login else []
        listed[group].append({
            "name": name or login, "login": login, "handle": login, "commits": commits,
            "url": f"https://github.com/{login}" if login else "", "avatar": f"https://avatars.githubusercontent.com/{login}?size=96" if login else "",
            "roles": [ROLES[role] for role in ROLES if role in roles],
            "facts": [["Commits in the past year", f"{commits:,}"]] if commits else [],
            "libraries": [{"name": other["name"], "url": library_url(other["id"]), "avatar": other.get("avatar") or ""} for other in others[:SHOWN_LIBRARIES]],
            "library_count": len(others),
        })
    for people in listed.values():
        people.sort(key=lambda person: (-person["commits"], person["name"].casefold()))
    return listed
