"""Who is behind a library: everyone the repository names, merged into one list.

Sources, strongest first:

* **Maintainers**: a "Maintainers" or "Core team" section of the README, a MAINTAINERS file, and the
  maintainers listed in package files (pyproject.toml, package.json, Cargo.toml, pom.xml and so on).
* **Code owners**: people and teams named in CODEOWNERS (root, .github/ or docs/).
* **Authors**: package-file authors and contributors, and an AUTHORS file.
* **Sponsorable**: GitHub accounts in .github/FUNDING.yml.
* **Owner**: the account that owns the repository, when it's a person. For an organisation, its public members.
* **Committers**: the most active people among the past year's sampled commits.

A person found in several places is listed once, with every role and where each came from. Names without a
GitHub username get one when an organisation member or committer has the same display name.
"""

from __future__ import annotations

import re
from typing import Any

from shelf.models import Package, Person

ROLE_ORDER = (
    "maintainer",
    "codeowner",
    "owner",
    "sponsorable",
    "author",
    "committer",
    "member",
    "team",
)
# Roles that make someone count as a maintainer for the library's "Maintainers" field.
MAINTAINING = ("maintainer", "codeowner", "sponsorable")
LOGIN = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
MENTION = re.compile(
    r"(?:https?://github\.com/|(?<![\w/@.])@)([A-Za-z0-9][A-Za-z0-9-]{0,38})(?:/([\w.-]+))?(?=[\s)\],.:;!?]|$)"
)
NOT_PEOPLE = frozenset(
    {
        "sponsors",
        "orgs",
        "apps",
        "features",
        "topics",
        "marketplace",
        "settings",
        "issues",
        "pulls",
        "about",
    }
)


class PeopleCollector:
    def __init__(self, known_names: dict[str, str] | None = None) -> None:
        self.person_type = Person
        self.people: dict[str, Person] = {}
        # Display name -> login, from organisation members and committers, to give names a username.
        self.known_names = {
            name.casefold(): login
            for name, login in (known_names or {}).items()
            if name
        }

    def add(
        self,
        *,
        login: str = "",
        name: str = "",
        role: str,
        source: str,
        commits: int = 0,
    ) -> None:
        login, name = login.strip().lstrip("@"), " ".join(name.split())
        if login and not LOGIN.match(login) and "/" not in login:
            login, name = "", name or login
        if not login and name:
            login = self.known_names.get(name.casefold(), "")
        key = (login or name).casefold()
        if not key or key in NOT_PEOPLE:
            return
        entry = self.people.get(key) or (
            self.people.get(name.casefold()) if login and name else None
        )
        if entry is None:
            entry = self.people[key] = self.person_type(
                login=login, name=name if name != login else ""
            )
        else:
            if login and not entry.login:
                # First seen by name ("Rapptz" in pyproject.toml), now with the account itself.
                if entry.name.casefold() == login.casefold():
                    entry.name = ""
                entry.login = login
                self.people[login.casefold()] = entry
            if (
                name
                and name != entry.login
                and (
                    not entry.name
                    or (entry.login and entry.name.casefold() == entry.login.casefold())
                )
            ):
                entry.name = name
        if role not in entry.roles:
            entry.roles.append(role)
        if source not in entry.sources:
            entry.sources.append(source)
        entry.commits = max(entry.commits, commits)

    def add_text(self, text: str, *, role: str, source: str, limit: int = 30) -> None:
        """A free-form list of people (README section, MAINTAINERS or AUTHORS file): @mentions and
        github.com profile links, or else "Name <email>" lines."""
        found = 0
        for login, rest in MENTION.findall(text[:6000]):
            if not rest and found < limit:
                self.add(login=login, role=role, source=source)
                found += 1
        if found:
            return
        from shelf.catalog.manifests import person

        for line in text[:4000].splitlines():
            line = line.strip().lstrip("-*+ ").strip()
            if (
                not line
                or line.startswith(("#", "//", "<!--", "=", "|"))
                or len(line) > 120
                or found >= limit
            ):
                continue
            if "<" not in line and "@" not in line and "(" not in line:
                continue  # Prose, not a list of people.
            who = person(line)
            if who.startswith("@"):
                self.add(login=who, role=role, source=source)
            elif who:
                self.add(name=who, role=role, source=source)
            found += 1

    def add_codeowners(self, text: str, source: str = "CODEOWNERS") -> None:
        for line in text.splitlines():
            line = line.split("#", 1)[0].strip()
            for token in line.split()[1:]:
                if token.startswith("@") and "/" in token:
                    self.add(login=token[1:], role="team", source=source)
                elif token.startswith("@"):
                    self.add(login=token, role="codeowner", source=source)

    def add_funding(self, text: str) -> None:
        match = re.search(r"^github:\s*(.+)$", text, re.M)
        if match:
            for login in re.findall(
                r"[A-Za-z0-9][A-Za-z0-9-]{0,38}", match[1].split("#", 1)[0]
            ):
                self.add(login=login, role="sponsorable", source="FUNDING.yml")

    def add_package(self, package: Package) -> None:
        source = package.file.rsplit("/", 1)[-1]
        for role, names in (
            ("maintainer", package.maintainers),
            ("author", package.authors),
        ):
            for name in names:
                if name.startswith("@"):
                    self.add(login=name, role=role, source=source)
                else:
                    self.add(name=name, role=role, source=source)

    def result(self, limit: int = 80) -> list[Person]:
        unique = list({id(entry): entry for entry in self.people.values()}.values())

        def rank(entry: Person) -> tuple[int, int, str]:
            best = min(
                (ROLE_ORDER.index(role) for role in entry.roles if role in ROLE_ORDER),
                default=len(ROLE_ORDER),
            )
            return best, -entry.commits, (entry.login or entry.name or "").casefold()

        for entry in unique:
            entry.roles.sort(
                key=lambda role: ROLE_ORDER.index(role) if role in ROLE_ORDER else 99
            )
        return sorted(unique, key=rank)[:limit]

    def maintainers(self, people: list[Person], limit: int = 12) -> list[str]:
        """GitHub usernames for the library's "Maintainers" field."""

        def maintains(entry: Person) -> bool:
            # Named as one, owns the (personal) repository, or is an organisation member who commits to it.
            return (
                any(role in MAINTAINING for role in entry.roles)
                or "owner" in entry.roles
                or ("member" in entry.roles and "committer" in entry.roles)
            )

        return [
            entry.login
            for entry in people
            if entry.login and "/" not in entry.login and maintains(entry)
        ][:limit]


def collect(
    graphql: dict[str, Any],
    readme_maintainers: list[str],
    packages: list[Package],
    top_committers: list[tuple[str, str, int]],
) -> tuple[list[Person], list[str], dict[str, Any]]:
    """(people, maintainer usernames, owner details) for one repository."""
    owner = graphql.get("owner") or {}
    members = (
        ((owner.get("membersWithRole") or {}).get("nodes") or [])
        if owner.get("__typename") == "Organization"
        else []
    )
    known = {
        node.get("name") or "": node["login"]
        for node in members
        if node and node.get("login")
    }
    known.update({name: login for login, name, _ in top_committers if name})
    collector = PeopleCollector(known)
    for login in readme_maintainers:
        collector.add(login=login, role="maintainer", source="README")
    for alias, source in (
        ("maintainersFile", "MAINTAINERS"),
        ("maintainersMarkdown", "MAINTAINERS.md"),
    ):
        if text := (graphql.get(alias) or {}).get("text"):
            collector.add_text(text, role="maintainer", source=source)
    for package in packages:
        collector.add_package(package)
    for alias in ("codeownersRoot", "codeownersGithub", "codeownersDocs"):
        if text := (graphql.get(alias) or {}).get("text"):
            collector.add_codeowners(text)
    for alias, source in (
        ("authorsFile", "AUTHORS"),
        ("authorsMarkdown", "AUTHORS.md"),
    ):
        if text := (graphql.get(alias) or {}).get("text"):
            collector.add_text(text, role="author", source=source)
    if text := (graphql.get("funding") or {}).get("text"):
        collector.add_funding(text)
    if owner.get("__typename") == "User" and owner.get("login"):
        collector.add(
            login=owner["login"],
            name=owner.get("name") or "",
            role="owner",
            source="GitHub",
        )
    for login, name, commits in top_committers:
        collector.add(
            login=login, name=name, role="committer", source="commits", commits=commits
        )
    for node in members:
        if node and node.get("login"):
            collector.add(
                login=node["login"],
                name=node.get("name") or "",
                role="member",
                source="organisation",
            )
    people = collector.result()
    details = {
        "owner_type": owner.get("__typename") or "",
        "owner_name": owner.get("name") or "",
        "member_total": int(
            ((owner.get("membersWithRole") or {}).get("totalCount")) or 0
        ),
    }
    return people, collector.maintainers(people), details
