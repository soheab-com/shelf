"""Library, repository activity, people, health snapshot, and detection models."""

from __future__ import annotations

import msgspec

from shelf.models.manifest import Package


class ActivityItem(msgspec.Struct, omit_defaults=True):
    number: int
    title: str
    state: str
    author: str
    updated: str
    labels: list[str]
    merged_at: str | None = None
    merge_sha: str | None = None
    base_branch: str | None = None
    human_merge: bool = False
    created: str = ""


class Commit(msgspec.Struct, omit_defaults=True):
    sha: str
    message: str
    author: str
    login: str
    date: str
    url: str
    avatar: str | None = None
    additions: int | None = None
    deletions: int | None = None
    bot: bool = False
    branch_merge: bool = False


class Fork(msgspec.Struct, omit_defaults=True):
    repository: str
    description: str
    stars: int
    pushed: str
    avatar: str | None = None
    created: str = ""


class StarWeek(msgspec.Struct, array_like=True):
    """New stars in one week (Sunday start, YYYY-MM-DD), from GitHub's stargazer history."""

    week: str
    total: int
    # New stars on each day of the week, Sunday first.
    days: list[int] = msgspec.field(default_factory=list)


class Person(msgspec.Struct, omit_defaults=True):
    login: str | None = None  # GitHub username, when known for sure
    name: str | None = None
    # maintainer, codeowner, author, sponsorable, owner, member, committer, team
    roles: list[str] = msgspec.field(default_factory=list)
    # Where each role was found: "README", "pyproject.toml", "CODEOWNERS", "FUNDING.yml", "organisation", "commits".
    sources: list[str] = msgspec.field(default_factory=list)
    commits: int = 0  # Among the past year's sampled commits, for committers.


class Pulse(msgspec.Struct, omit_defaults=True):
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
    # Where `releases` came from: "releases", "tags" or "changelog" (None when none had dates).
    release_dates_from: str | None = None
    # The tag of each date in `releases`, when they came from GitHub releases.
    release_tags: list[str] = msgspec.field(default_factory=list)
    # The most active committers among the past year's sampled commits: [login, name, commits], bots left out.
    top_committers: list[tuple[str, str, int]] = msgspec.field(default_factory=list)
    maintenance_commits: list[tuple[str, str]] | None = None


class HealthSnapshot(msgspec.Struct):
    score: int
    status: str
    verdict: str
    signals: dict[str, float]
    recorded: str = ""
    # Which version of Shelf's Health rules produced this reading (see health.HEALTH_MODEL).
    model: int = 1


class PeopleCommitWindow(msgspec.Struct):
    branch: str
    since: str
    until: str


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
    fork_parent: str | None = None
    fork_source: str | None = None
    fork_count: int | None = None
    # Commits the fork has that its parent doesn't, and the parent's commits it hasn't taken in.
    fork_ahead: int | None = None
    fork_behind: int | None = None
    # The fork's own commits (newest first, up to 100, bots and merges left out): [sha, date, login].
    fork_commits: list[tuple[str, str, str]] | None = None
    open_items: int | None = None
    created: str | None = None
    default_branch: str | None = None
    homepage: str | None = None
    topics: list[str] = msgspec.field(default_factory=list)
    packages: list[Package] = msgspec.field(default_factory=list)
    release_source: str | None = None
    # One line from the release's notes, and whether they warn about breaking changes (see release_notes.py).
    release_summary: str = ""
    release_breaking: bool = False
    avatar: str | None = None
    banner: str | None = None
    recent_issues: list[ActivityItem] | None = None
    recent_pulls: list[ActivityItem] | None = None
    # GitHub's totals of open issues and open pull requests (None until fetched).
    open_issue_count: int | None = None
    open_pull_count: int | None = None
    latest_commit: Commit | None = None
    top_forks: list[Fork] | None = None
    recent_forks: list[Fork] | None = None
    recent_commits: list[Commit] | None = None
    pulse: Pulse | None = None
    # Up to 30 weeks of new stars, newest first. GitHub no longer lists stargazers, only these totals.
    star_weeks: list[StarWeek] | None = None
    # Which version of the package-file reader produced `packages`; an older one means read them again.
    manifest_version: int = 0
    # Everyone the repository names, with what they do and where that was found (see people.py).
    people: list[Person] = msgspec.field(default_factory=list)
    people_commit_window: PeopleCommitWindow | None = None
    # "Organization" or "User", and how many public members an organisation shows.
    owner_type: str | None = None
    owner_name: str | None = None
    member_total: int = 0
    manually_added: str | None = None
    discovered_at: str | None = None
    discord_invite: str | None = None
    health_snapshot: HealthSnapshot | None = None


class Detection(msgspec.Struct, frozen=True):
    """Whether discovery accepts a repository, and every rule it checked on the way."""

    accepted: bool
    evidence: str
    parents: list[str]
    topic_match: bool
    # (rule, outcome, detail); outcome is True (passed), False (failed) or None (didn't apply).
    steps: list[tuple[str, bool | None, str]]
