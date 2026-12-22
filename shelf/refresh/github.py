"""GitHub REST and GraphQL access for refreshing one repository."""

from __future__ import annotations

import asyncio

import logging
import math
import re
from collections import Counter
from collections.abc import Iterable
from datetime import UTC, datetime, timedelta
from typing import Any
from urllib.parse import quote, urljoin

import msgspec

from shelf.catalog.detection import (
    ACTIVITY_LIMIT,
    BOT_AUTHOR,
    FEATURES,
    FORK_LIMIT,
    MARKDOWN_LINK,
    REFERENCE_LINK,
    REFERENCE_TARGET,
    RELEASE_SAMPLE,
    detect,
    human_pull,
    is_branch_merge,
    repository_banner,
    safe_url,
    social_preview,
)
from shelf.catalog.manifests import (
    manifest_rank,
    parse_package,
    parser_for,
    solution_projects,
)
from shelf.catalog.people import collect as collect_people
from shelf.catalog.release_notes import release_line
from shelf.catalog.store import MANIFEST_VERSION, now
from shelf.catalog.versions import (
    badge_sources,
    badge_version,
    ref_version,
    version_key,
)
from shelf.models import (
    ActivityItem,
    Catalog,
    Commit,
    Fork,
    Library,
    PeopleCommitWindow,
    Pulse,
    StarWeek,
)
from shelf.refresh.http import HTTPClient, HTTPError, RateLimitBudgetExceeded
from shelf.refresh.support_server import primary_invite_code

log = logging.getLogger(__name__)


GRAPHQL_READMES = (
    "README.md",
    "README.rst",
    "README",
    "README.txt",
    "README.adoc",
    "README.markdown",
)
GRAPHQL_README_FIELDS = "\n".join(
    f'readme{index}: object(expression: "HEAD:{name}") {{ ... on Blob {{ text byteSize isBinary isTruncated }} }}'
    for index, name in enumerate(GRAPHQL_READMES)
)
GRAPHQL_DETAILS = (
    """
    databaseId name nameWithOwner description primaryLanguage { name } stargazerCount
    isArchived isFork isPrivate pushedAt createdAt homepageUrl hasIssuesEnabled forkCount
    licenseInfo { spdxId } openGraphImageUrl usesCustomOpenGraphImage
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
    latestRelease { isDraft isPrerelease tagName publishedAt url name description }
    tags: refs(first: 50, refPrefix: "refs/tags/", orderBy: {field: TAG_COMMIT_DATE, direction: DESC}) {
      nodes { name }
      pageInfo { hasNextPage }
    }
    root: object(expression: "HEAD:") { ... on Tree { entries { name mode type } } }
    docs: object(expression: "HEAD:docs") { ... on Tree { entries { name } } }
    github: object(expression: "HEAD:.github") { ... on Tree { entries { name } } }
"""
    + GRAPHQL_README_FIELDS
)
CHANGELOG_PATHS = (
    "CHANGELOG.md",
    "CHANGELOG.rst",
    "CHANGELOG",
    "CHANGES.md",
    "CHANGES.rst",
    "HISTORY.md",
    "HISTORY.rst",
    "NEWS.md",
    "docs/changelog.md",
    "docs/changelog.rst",
    "docs/CHANGELOG.md",
    "docs/whats_new.rst",
    "docs/whats-new.md",
    "docs/changes.rst",
    "docs/history.rst",
)
CHANGELOG_FIELDS = " ".join(
    f'changelog{index}: object(expression: "HEAD:{path}") {{ ... on Blob {{ text isTruncated }} }}'
    for index, path in enumerate(CHANGELOG_PATHS)
)
STABLE_TAG = re.compile(r"(?:^|[^0-9a-z])v?(\d+\.\d+(?:\.\d+){0,2})$", re.I)
CHANGELOG_DATE = re.compile(
    r"\b(20\d\d)[-./](0[1-9]|1[0-2])[-./](0[1-9]|[12]\d|3[01])\b"
    r"|\b(\d{1,2})(?:st|nd|rd|th)? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (20\d\d)\b"
    r"|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?,? (20\d\d)\b",
    re.I,
)
CHANGELOG_VERSION = re.compile(r"\bv?\d+\.\d+(?:\.\d+)?\b")
MONTHS = (
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
)


def tag_dates(refs: dict[str, Any] | None) -> list[str]:
    """Dates of stable version tags (annotated tag date, else the tagged commit's), newest first."""
    dates = []
    for node in (refs or {}).get("nodes") or []:
        if not node or not STABLE_TAG.search(node["name"]):
            continue
        target = node.get("target") or {}
        stamp = (
            (target.get("tagger") or {}).get("date")
            or target.get("committedDate")
            or (target.get("target") or {}).get("committedDate")
        )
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
            year, month, day = (
                g[5],
                f"{MONTHS.index(g[4][:3].lower()) + 1:02}",
                f"{int(g[3]):02}",
            )
        else:
            year, month, day = (
                g[8],
                f"{MONTHS.index(g[6][:3].lower()) + 1:02}",
                f"{int(g[7]):02}",
            )
        try:
            dates.add(datetime(int(year), int(month), int(day)).date().isoformat())
        except ValueError:
            continue
    return sorted(dates, reverse=True)


GRAPHQL_PULSE = f"""
    pulseQuarter: defaultBranchRef {{ target {{ ... on Commit {{ history(since: $quarter, first: 100) {{
      totalCount nodes {{ author {{ email name user {{ login }} }} }}
    }} }} }} }}
    pulseYear: defaultBranchRef {{ name target {{ ... on Commit {{ oid history(since: $year, until: $until, first: 100) {{
      pageInfo {{ hasNextPage endCursor }}
      totalCount nodes {{
        oid committedDate messageHeadline parents(first: 1) {{ totalCount }}
        author {{ email name user {{ login name }} }}
      }}
    }} }} }} }}
    releaseLog: releases(first: {RELEASE_SAMPLE}, orderBy: {{field: CREATED_AT, direction: DESC}}) {{
      totalCount nodes {{ tagName publishedAt isDraft isPrerelease }}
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


def pulse_since(today: datetime, created: str, *, fork: bool) -> str:
    """Where the past year's commit history starts. A fork's history includes the original's commits,
    so for a fork made within the year it starts when the fork was made."""
    since = today - timedelta(days=365)
    if fork and created:
        try:
            made = datetime.fromisoformat(created.replace("Z", "+00:00"))
        except ValueError:
            made = since
        since = max(since, made)
    return since.isoformat()


def committers(nodes: Iterable[Any]) -> list[tuple[str, str, int]]:
    active: Counter[str] = Counter()
    names: dict[str, str] = {}
    for node in nodes:
        author = (node or {}).get("author") or {}
        user = author.get("user") or {}
        if (login := user.get("login")) and not BOT_AUTHOR.search(login):
            active[login] += 1
            names.setdefault(login, user.get("name") or author.get("name") or "")
    return [(login, names[login], count) for login, count in active.most_common()]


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
            node.get("messageHeadline") or "",
            (node.get("parents") or {}).get("totalCount") or 0,
        ):
            maintenance_commits.append((node["oid"], node["committedDate"]))
    people, bots = authors(year_nodes)
    recent, _ = authors(quarter.get("nodes") or [])
    sampled = len(people) + bots
    counts = sorted(Counter(people).values(), reverse=True)
    core, covered = 0, 0
    for count in counts:
        if covered >= 0.8 * len(people):
            break
        core, covered = core + 1, covered + count
    closed_issues = repo.get("closedIssues")
    published = [
        (node["publishedAt"][:10], node.get("tagName") or "")
        for node in releases.get("nodes") or []
        if node
        and node.get("publishedAt")
        and not node["isDraft"]
        and not node["isPrerelease"]
    ]
    release_dates = [day for day, _ in published]
    release_count, source = releases["totalCount"], "releases" if release_dates else ""
    if not release_dates and (tags := tag_dates(repo.get("tagLog"))):
        release_dates, release_count, source = tags[:RELEASE_SAMPLE], len(tags), "tags"
    if not release_dates:
        for index in range(len(CHANGELOG_PATHS)):
            blob = repo.get(f"changelog{index}") or {}
            if blob.get("text") and (found := changelog_dates(blob["text"])):
                release_dates, release_count, source = (
                    found[:RELEASE_SAMPLE],
                    len(found),
                    "changelog",
                )
                break
    return Pulse(
        checked=now(),
        commits_quarter=quarter["totalCount"],
        commits_year=year["totalCount"],
        committers_year=len(counts),
        top_committer_share=round(counts[0] / len(people), 3) if people else 0.0,
        bot_share=round(bots / sampled, 3) if sampled else 0.0,
        releases=release_dates,
        release_total=release_count,
        release_dates_from=source,
        release_tags=[tag for _, tag in published],
        closed_issues=closed_issues["totalCount"] if closed_issues else None,
        merged_pulls=merged["totalCount"],
        closed_pulls=closed["totalCount"],
        committers_quarter=len(set(recent)),
        core_team=core,
        top_committers=committers(year_nodes)[:8],
        maintenance_commits=maintenance_commits,
    )


class GitHub:
    def __init__(self, http: HTTPClient) -> None:
        self.http = http

    @property
    def stats(self) -> Counter[str]:
        return self.http.stats

    @property
    def authorization(self) -> dict[str, str]:
        return self.http.authorization

    async def prune_cache(self, catalog: Catalog) -> None:
        names = {lib.repository.lower() for lib in catalog.libraries.values()}
        names.update(str(key) for key in catalog.libraries)
        await self.http.prune_cache(names)

    async def prime_limits(self) -> None:
        await self.http.prime_limits()

    async def rest(
        self,
        path: str,
        *,
        optional: bool = False,
        raw: bool = False,
        params: dict[str, str] | None = None,
    ) -> tuple[bytes | None, str]:
        return await self.http.rest(path, optional=optional, raw=raw, params=params)

    async def get(
        self, path: str, *, optional: bool = False, raw: bool = False, **params: str
    ) -> Any:
        return await self.http.get(path, optional=optional, raw=raw, **params)

    async def star_weeks(self, path: str) -> list[StarWeek] | None:
        """GitHub's weekly star counts (the first page, about seven months). Unstars aren't subtracted."""
        try:
            page = await self.get(path + "/stargazers/history", optional=True)
        except (HTTPError, TimeoutError, ValueError):
            return None
        if not isinstance(page, list):
            return None
        return [
            StarWeek(
                datetime.fromtimestamp(item["week"], UTC).date().isoformat(),
                int(item.get("total") or 0),
                [int(day) for day in item.get("days") or []][:7],
            )
            for item in page
            if isinstance(item, dict) and isinstance(item.get("week"), int)
        ]

    async def open_pull_total(self, path: str) -> int | None:
        """Query one open pull request per page and read the last page from Link."""
        try:
            body, link = await self.rest(
                path + "/pulls",
                optional=True,
                raw=False,
                params={"state": "open", "per_page": "1"},
            )
            if body is not None:
                last = re.search(r'[?&]page=(\d+)>; rel="last"', link)
                return int(last.group(1)) if last else len(msgspec.json.decode(body))
        except (HTTPError, TimeoutError, ValueError):
            return None
        return None

    async def read_badge(self, url: str) -> str:
        content = await self.http.fetch_bytes(
            url, limit=16_384, timeout=3.0, allow_redirects=False
        )
        if content is None:
            return ""
        return badge_version(content.decode(errors="replace"))

    async def version_evidence(
        self,
        path: str,
        base: str,
        project: str,
        default_branch: str,
        readme: str,
        tags: list[dict[str, str]] | None = None,
    ) -> tuple[str, str, str]:
        if tags is None:
            tags = await self.get(path + "/tags", optional=True, per_page="50") or []
        candidates = [
            (version, f"{base}/tree/{quote(tag['name'], safe='')}", "Tag")
            for tag in tags
            if (version := ref_version(tag["name"], project))
        ]
        static_badges, remote_badges = badge_sources(readme)
        candidates.extend((value, base + "#readme", "Badge") for value in static_badges)
        if not any(version_key(value)[0] for value, _, _ in candidates):
            versions = await asyncio.gather(
                *(self.read_badge(url) for url in remote_badges)
            )
            candidates.extend(
                (value, base + "#readme", "Badge") for value in versions if value
            )
        if candidates:
            return max(candidates, key=lambda item: version_key(item[0]))
        branches = (
            await self.get(path + "/branches", optional=True, per_page="50") or []
        )
        names = dict.fromkeys(
            [default_branch, *(branch["name"] for branch in branches)]
        )
        branch_candidates = [
            (version, f"{base}/tree/{quote(name, safe='')}", "Branch")
            for name in names
            if (version := ref_version(name, project))
        ]
        return max(
            branch_candidates,
            key=lambda item: version_key(item[0]),
            default=("", "", ""),
        )

    async def graphql_repository(
        self,
        repository: str,
        *,
        details: bool = False,
        issues_enabled: bool = True,
        fork_created: str = "",
    ) -> dict[str, Any]:
        if not self.authorization:
            return {}
        owner, name = repository.split("/", 1)
        query = """
          query($owner: String!, $name: String!, $count: Int!, $issues: Boolean!, $quarter: GitTimestamp!, $year: GitTimestamp!, $until: GitTimestamp!) {
            rateLimit { cost }
            repository(owner: $owner, name: $name) {
              __DETAILS__
              defaultBranchRef { name target { ... on Commit { history(first: $count) { nodes {
                oid message committedDate url additions deletions parents(first: 1) { totalCount }
                author { name avatarUrl user { login } }
              } } } } }
              issues(first: $count, orderBy: {field: UPDATED_AT, direction: DESC}) @include(if: $issues) {
                nodes { number title state createdAt updatedAt author { login } labels(first: 6) { nodes { name } } }
              }
              pullRequests(first: $count, orderBy: {field: UPDATED_AT, direction: DESC}) {
                nodes { number title state isDraft createdAt updatedAt __MERGE__ labels(first: 6) { nodes { name } } }
              }
              openIssues: issues(states: [OPEN]) { totalCount }
              openPulls: pullRequests(states: [OPEN]) { totalCount }
              recentMerged: pullRequests(first: $count, states: [MERGED], orderBy: {field: UPDATED_AT, direction: DESC}) {
                nodes { number title state createdAt updatedAt __MERGE__ labels(first: 6) { nodes { name } } }
              }
              __PULSE__
            }
          }
        """
        query = query.replace(
            "__DETAILS__", GRAPHQL_DETAILS if details else ""
        ).replace("__PULSE__", GRAPHQL_PULSE)
        query = query.replace(
            "__MERGE__",
            """
            mergedAt baseRefName mergeCommit { oid }
            author { login __typename } mergedBy { login __typename }
        """,
        )
        today = datetime.now(UTC).replace(microsecond=0)
        since = pulse_since(today, fork_created, fork=bool(fork_created))
        until = today.isoformat()
        data = await self.http.graphql(
            query,
            {
                "owner": owner,
                "name": name,
                "count": ACTIVITY_LIMIT,
                "issues": issues_enabled,
                "quarter": (today - timedelta(days=90)).isoformat(),
                "year": since,
                "until": until,
            },
            allow_redirects=False,
        )
        if not data:
            return {}
        if details and data.get("errors"):
            return {}
        repo = (data.get("data") or {}).get("repository") or {}
        if repo and not data.get("errors"):
            repo["_year_window"] = (since, until)
        return repo

    async def fork_comparison(
        self, details: dict[str, Any]
    ) -> tuple[int | None, int | None, list[tuple[str, str, str]] | None]:
        """How many commits a fork is ahead of and behind its parent's default branch, and the
        fork's own commits (the newest 100), so its health isn't built on the parent's work."""
        parent = details.get("parent") or {}
        if not parent.get("full_name") or not details.get("full_name"):
            return None, None, None
        base = f"{parent['full_name'].split('/')[0]}:{parent.get('default_branch') or 'main'}"
        head = f"{details['full_name'].split('/')[0]}:{details.get('default_branch') or 'main'}"
        path = f"/repos/{parent['full_name']}/compare/{base}...{head}"
        compared = await self.get(path, optional=True, per_page="1")
        if not isinstance(compared, dict) or "ahead_by" not in compared:
            return None, None, None
        ahead, behind = compared["ahead_by"], compared.get("behind_by")
        if not ahead:
            return ahead, behind, []
        # Compare lists commits oldest first and stops at 250; the last page has the newest.
        page = await self.get(
            path, optional=True, per_page="100", page=str(math.ceil(min(ahead, 250) / 100))
        )
        own = []
        for item in (page or {}).get("commits") or []:
            login = (item.get("author") or {}).get("login") or ""
            commit = item.get("commit") or {}
            stamp = (commit.get("committer") or {}).get("date") or (commit.get("author") or {}).get("date")
            if not stamp or BOT_AUTHOR.search(login or (commit.get("author") or {}).get("name") or ""):
                continue
            if is_branch_merge(commit.get("message") or "", len(item.get("parents") or [])):
                continue
            own.append((item["sha"], stamp, login))
        return ahead, behind, own[::-1][:100]

    async def people_commit_history(
        self, repository: str, graphql: dict[str, Any]
    ) -> tuple[PeopleCommitWindow, list[tuple[str, str, int]]] | None:
        branch = graphql.get("pulseYear") or {}
        target = branch.get("target") or {}
        page = target.get("history")
        window = graphql.get("_year_window")
        if not (page and window and branch.get("name") and target.get("oid")):
            return None

        since, until = window
        owner, name = repository.split("/", 1)
        query = """
          query($owner: String!, $name: String!, $head: GitObjectID!, $since: GitTimestamp!, $until: GitTimestamp!, $after: String!) {
            rateLimit { cost }
            repository(owner: $owner, name: $name) {
              object(oid: $head) { ... on Commit {
                history(since: $since, until: $until, first: 100, after: $after) {
                  nodes { oid author { name user { login name } } }
                  pageInfo { hasNextPage endCursor }
                }
              } }
            }
          }
        """
        nodes = {}
        cursors = set()
        while page:
            page_info = page.get("pageInfo")
            page_nodes = page.get("nodes")
            if not page_info or page_nodes is None or any(
                not node or not node.get("oid") for node in page_nodes
            ):
                return None
            nodes.update((node["oid"], node) for node in page_nodes)
            if not page_info["hasNextPage"]:
                return PeopleCommitWindow(branch["name"], since, until), committers(
                    nodes.values()
                )
            cursor = page_info.get("endCursor")
            if not cursor or cursor in cursors:
                return None
            cursors.add(cursor)
            # Keep the original branch tip and time bounds for every page.
            response = await self.http.graphql(
                query,
                {
                    "owner": owner,
                    "name": name,
                    "head": target["oid"],
                    "since": since,
                    "until": until,
                    "after": cursor,
                },
                allow_redirects=False,
            )
            if response.get("errors"):
                return None
            repo = (response.get("data") or {}).get("repository") or {}
            page = (repo.get("object") or {}).get("history")
        return None

    README_NAMES = (
        "README.md",
        "readme.md",
        "Readme.md",
        "README.rst",
        "README",
        "README.markdown",
        "README.txt",
    )

    async def readmes(self, repositories: list[str], batch: int = 25) -> dict[str, str]:
        """READMEs of many repositories through GraphQL, 25 to a query (about one point each) instead of a
        REST request per repository. Ones whose README has another name or place fall back to REST."""
        found: dict[str, str] = {}
        valid = [
            name
            for name in dict.fromkeys(repositories)
            if re.fullmatch(r"[\w.-]+/[\w.-]+", name)
        ]

        async def one(chunk: list[str]) -> None:
            parts = []
            for index, name in enumerate(chunk):
                owner, repo = name.split("/", 1)
                files = " ".join(
                    f'f{number}: object(expression: "HEAD:{file}") {{ ... on Blob {{ text }} }}'
                    for number, file in enumerate(self.README_NAMES)
                )
                parts.append(
                    f'r{index}: repository(owner: "{owner}", name: "{repo}") {{ {files} }}'
                )
            query = "query { rateLimit { cost } " + " ".join(parts) + " }"
            data = await self.http.graphql(query)
            if not data:
                return
            for index, name in enumerate(chunk):
                node = (data.get("data") or {}).get(f"r{index}") or {}
                text = next(
                    (
                        blob["text"]
                        for key in sorted(node)
                        if (blob := node[key]) and blob.get("text")
                    ),
                    None,
                )
                if text is not None:
                    found[name] = text[:96_000]

        if self.authorization:
            await asyncio.gather(
                *(
                    one(valid[start : start + batch])
                    for start in range(0, len(valid), batch)
                )
            )
        missing = [name for name in valid if name not in found]
        texts = await asyncio.gather(
            *(
                self.get(f"/repos/{name}/readme", optional=True, raw=True)
                for name in missing
            ),
            return_exceptions=True,
        )
        for name, text in zip(missing, texts):
            # Without an answer it's left out here, so discovery tries it again instead of calling it empty.
            if not isinstance(text, BaseException):
                found[name] = text if isinstance(text, str) else ""
        return found

    def graphql_metadata(
        self, repo: dict[str, Any], expected_id: int
    ) -> dict[str, Any] | None:
        branch = (repo.get("defaultBranchRef") or {}).get("name")
        open_issues = (repo.get("openIssues") or {}).get("totalCount")
        open_pulls = (repo.get("openPulls") or {}).get("totalCount")
        topics = repo.get("repositoryTopics") or {}
        if (
            repo.get("databaseId") != expected_id
            or not branch
            or not repo.get("pushedAt")
            or open_issues is None
            or open_pulls is None
            or topics["pageInfo"]["hasNextPage"]
        ):
            return None
        # GraphQL hides existing issues when the issue tracker is disabled.
        if not repo["hasIssuesEnabled"]:
            return None
        avatar = re.sub(
            r"^(https://avatars[.]githubusercontent[.]com/u/[0-9]+)[?]u=[^&]+&v=4$",
            r"\1?v=4",
            repo["owner"]["avatarUrl"],
        )
        metadata = {
            "id": expected_id,
            "name": repo["name"],
            "full_name": repo["nameWithOwner"],
            "description": repo["description"],
            "language": (repo.get("primaryLanguage") or {}).get("name"),
            "stargazers_count": repo["stargazerCount"],
            "archived": repo["isArchived"],
            "fork": repo["isFork"],
            "private": repo["isPrivate"],
            "pushed_at": repo["pushedAt"],
            "created_at": repo["createdAt"],
            "homepage": repo["homepageUrl"],
            "has_issues": repo["hasIssuesEnabled"],
            "default_branch": branch,
            "forks_count": repo["forkCount"],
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
        candidates = [
            entry for entry in root if re.match(r"^readme(?:\.|$)", entry["name"], re.I)
        ]
        if len(candidates) != 1 or candidates[0]["mode"] not in (0o100644, 0o100755):
            return None
        for directory in ("github", "docs"):
            entries = (repo.get(directory) or {}).get("entries") or []
            if any(
                re.match(r"^readme(?:\.|$)", entry["name"], re.I) for entry in entries
            ):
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
        self,
        repo: dict[str, Any],
    ) -> tuple[
        list[ActivityItem] | None,
        list[ActivityItem] | None,
        list[Commit] | None,
        int | None,
        int | None,
    ]:

        def total(connection: str) -> int | None:
            count = (repo.get(connection) or {}).get("totalCount")
            return count if isinstance(count, int) else None

        def items(connection: str) -> list[ActivityItem] | None:
            result = (repo.get(connection) or {}).get("nodes")
            if result is None:
                return None
            return [
                ActivityItem(
                    number=node["number"],
                    title=node["title"],
                    state="draft"
                    if node["state"] == "OPEN" and node.get("isDraft")
                    else node["state"].lower(),
                    author=(node.get("author") or {}).get("login") or "",
                    updated=node["updatedAt"],
                    created=node.get("createdAt") or "",
                    merged_at=node.get("mergedAt") or "",
                    merge_sha=(node.get("mergeCommit") or {}).get("oid") or "",
                    base_branch=node.get("baseRefName") or "",
                    human_merge=bool(node.get("mergedAt"))
                    and human_pull(node.get("author"), node.get("mergedBy")),
                    labels=[
                        label["name"]
                        for label in ((node.get("labels") or {}).get("nodes") or [])
                        if label
                    ],
                )
                for node in result
                if node
            ]

        pulls = items("pullRequests")
        merged = items("recentMerged") or []
        if pulls is not None or merged:
            by_number = {item.number: item for item in [*(pulls or []), *merged]}
            pulls = sorted(
                by_number.values(), key=lambda item: item.updated, reverse=True
            )
        target = (repo.get("defaultBranchRef") or {}).get("target") or {}
        nodes = (target.get("history") or {}).get("nodes")
        commits: list[Commit] | None = None
        if nodes is not None:
            commits = []
            for node in nodes:
                if node is None:
                    continue
                author = node.get("author") or {}
                commits.append(
                    Commit(
                        sha=node["oid"],
                        message=(node.get("message") or "").split("\n", 1)[0].strip(),
                        author=author.get("name") or "",
                        login=(author.get("user") or {}).get("login") or "",
                        date=node.get("committedDate") or "",
                        url=safe_url(node.get("url") or ""),
                        avatar=safe_url(author.get("avatarUrl") or ""),
                        additions=node.get("additions"),
                        deletions=node.get("deletions"),
                        branch_merge=is_branch_merge(
                            node.get("message") or "",
                            (node.get("parents") or {}).get("totalCount") or 0,
                        ),
                    )
                )
        return items("issues"), pulls, commits, total("openIssues"), total("openPulls")

    async def repository_forks(self, path: str, *, sort: str) -> list[Fork] | None:
        try:
            page = await self.get(
                path + "/forks",
                optional=True,
                sort=sort,
                per_page=str(FORK_LIMIT),
            )
        except (HTTPError, TimeoutError):
            return None
        if page is None:
            return None
        return [
            Fork(
                repository=item["full_name"],
                description=item.get("description") or "",
                stars=item.get("stargazers_count") or 0,
                pushed=item.get("pushed_at") or "",
                created=item.get("created_at") or "",
                avatar=safe_url((item.get("owner") or {}).get("avatar_url") or ""),
            )
            for item in page
            if not item.get("private")
        ]

    async def recent_commits(self, path: str, branch: str) -> list[Commit] | None:
        try:
            page = await self.get(
                path + "/commits",
                optional=True,
                sha=branch,
                per_page=str(ACTIVITY_LIMIT),
            )
        except (HTTPError, TimeoutError):
            return None
        if page is None:
            return None
        commits = []
        for item in page:
            details = item.get("commit") or {}
            user = item.get("author") or {}
            commits.append(
                Commit(
                    sha=item["sha"],
                    message=(details.get("message") or "").split("\n", 1)[0],
                    author=(details.get("author") or {}).get("name") or "",
                    login=user.get("login") or "",
                    date=(details.get("committer") or {}).get("date") or "",
                    url=safe_url(item.get("html_url") or ""),
                    avatar=safe_url(user.get("avatar_url") or ""),
                    bot=user.get("type") == "Bot",
                    branch_merge=is_branch_merge(
                        details.get("message") or "", len(item.get("parents") or [])
                    ),
                )
            )
        return commits

    async def recent_activity(
        self, path: str, *, pulls: bool
    ) -> list[ActivityItem] | None:
        endpoint = path + ("/pulls" if pulls else "/issues")
        per_page = str(ACTIVITY_LIMIT if pulls else 60)
        params = dict(state="all", sort="updated", direction="desc", per_page=per_page)
        try:
            page = await self.get(endpoint, optional=True, **params)
            if page is None:
                return None
            entries = (
                page if pulls else [item for item in page if "pull_request" not in item]
            )
            if (
                not pulls
                and len(page) == int(per_page)
                and len(entries) < ACTIVITY_LIMIT
            ):
                extra = (
                    await self.get(endpoint, optional=True, **params, page="2") or []
                )
                entries.extend(item for item in extra if "pull_request" not in item)
        except (HTTPError, TimeoutError) as exc:
            log.info("Could not refresh repository activity for %s: %s", endpoint, exc)
            return None

        return [
            ActivityItem(
                number=item["number"],
                title=item["title"],
                state="merged"
                if item.get("merged_at")
                else "draft"
                if item["state"] == "open" and item.get("draft")
                else item["state"],
                author=(item.get("user") or {}).get("login", ""),
                updated=item.get("updated_at") or "",
                created=item.get("created_at") or "",
                labels=[
                    label["name"]
                    for label in item.get("labels", [])
                    if isinstance(label, dict)
                ][:6],
                merged_at=item.get("merged_at") or "",
                merge_sha=item.get("merge_commit_sha") or "",
                base_branch=(item.get("base") or {}).get("ref") or "",
                human_merge=bool(item.get("merged_at"))
                and human_pull(item.get("user"), item.get("merged_by")),
            )
            for item in entries[:ACTIVITY_LIMIT]
        ]

    async def inspect(
        self,
        repo: dict[str, Any],
        *,
        known: bool = False,
        previous_parents: tuple[str, ...] = (),
        graphql: dict[str, Any] | None = None,
        previous: Library | None = None,
        slim: bool = False,
    ) -> Library | None:
        """Everything the catalog keeps about a repository. With `previous` (the library as it was last
        time), parts GitHub says can't have changed are reused instead of fetched again."""
        name = repo["full_name"]
        path = "/repos/" + name
        if repo.get("private") or not repo.get("language"):
            return None
        issues_enabled = bool(repo.get("has_issues"))
        if graphql is None:
            graphql = await self.graphql_repository(
                name,
                details=True,
                issues_enabled=issues_enabled,
                fork_created=(repo.get("created_at") or "") if repo["fork"] else "",
            )
        readme = self.graphql_readme(graphql)
        if readme is None:
            readme = await self.get(path + "/readme", optional=True, raw=True) or ""
        description = repo.get("description") or ""
        found = detect(repo, readme, known=known, previous_parents=previous_parents)
        if not found.accepted:
            return None
        parents = found.parents

        fork_details = repo
        if repo["fork"] and "parent" not in repo and "network_count" not in repo:
            fork_details = await self.get(path, optional=True) or repo
        fork_ahead, fork_behind, fork_commits = (
            await self.fork_comparison(fork_details) if repo["fork"] else (None, None, None)
        )
        latest = graphql.get("latestRelease")
        if "latestRelease" not in graphql or (
            latest and (latest["isDraft"] or latest["isPrerelease"])
        ):
            contents, release = await asyncio.gather(
                self.get(path + "/contents", optional=True),
                self.get(path + "/releases/latest", optional=True),
            )
            release = release or {}
        else:
            contents = await self.get(path + "/contents", optional=True)
            release = (
                {
                    "html_url": latest["url"],
                    "tag_name": latest["tagName"],
                    "published_at": latest["publishedAt"],
                    "name": latest.get("name"),
                    "body": latest.get("description"),
                }
                if latest
                else {}
            )
        root = contents or []
        base = "https://github.com/" + name
        branch = quote(repo["default_branch"], safe="")
        source = f"{base}/blob/{branch}/"
        references = {
            label.casefold(): target
            for label, target in REFERENCE_TARGET.findall(readme)
        }
        markdown_links = MARKDOWN_LINK.findall(readme) + [
            (label, references.get((reference or label).casefold(), ""))
            for label, reference in REFERENCE_LINK.findall(readme)
        ]
        links = [
            (label.casefold(), safe_url(urljoin(source, target)))
            for label, target in markdown_links
            if target and not target.startswith("#")
        ]
        docs = next(
            (
                url
                for label, url in links
                if url
                and re.fullmatch(
                    r"(?:api )?(?:docs|documentation|reference)|javadocs?", label
                )
            ),
            "",
        )
        changes = next(
            (
                url
                for label, url in links
                if url
                and re.fullmatch(
                    r"change\s?log|release notes|version history|(?:github )?releases",
                    label,
                )
            ),
            "",
        )
        homepage = repo.get("homepage") or ""
        if not docs and re.search(
            r"docs\.|readthedocs\.|/docs(?:/|$)|/documentation(?:/|$)", homepage, re.I
        ):
            docs = safe_url(homepage)
        for item in root:
            filename = item["name"]
            if not changes and re.fullmatch(
                r"(?:change[_-]?log|changes|history|news)(?:\.[^.]+)?", filename, re.I
            ):
                changes = safe_url(item.get("html_url") or "")
            if (
                not docs
                and item["type"] == "dir"
                and filename.lower() in ("docs", "documentation")
            ):
                docs = safe_url(item.get("html_url") or "")
        files = {item["name"] for item in root if item["type"] == "file"}
        folders = {item["name"] for item in root if item["type"] == "dir"}
        manifest_paths = sorted(
            (name for name in files if parser_for(name)),
            key=lambda name: (manifest_rank(name), name),
        )[:10]
        if "requirements" in folders and not (
            previous and previous.pushed == repo.get("pushed_at")
        ):
            # Python projects that split requirements into requirements/base.txt, requirements/dev.txt and so on.
            listing = (
                await self.get(path + "/contents/requirements", optional=True) or []
            )
            manifest_paths += [
                f"requirements/{item['name']}"
                for item in listing
                if isinstance(item, dict)
                and item.get("name", "").endswith((".txt", ".in"))
            ][:4]
        if "packages" in folders:
            manifest_paths.append(f"packages/{repo['name']}/package.json")
        if "gradle" in folders and files & {"build.gradle", "build.gradle.kts"}:
            manifest_paths.append("gradle/libs.versions.toml")
        # Multi-module projects keep the real manifest in a folder named after the project, or "core".
        base = repo["name"].casefold().removesuffix(".jl").removesuffix(".py")
        modules = [
            folder
            for folder in sorted(folders)
            if folder.casefold() in (base, f"{base}-core", f"{base}-api", "core")
        ][:2]
        for folder in modules:
            for manifest in (
                "Cargo.toml",
                "build.gradle.kts",
                "build.gradle",
                "package.json",
                "pyproject.toml",
            ):
                if manifest in files:
                    manifest_paths.append(f"{folder}/{manifest}")
            if "cabal.project" in files or "stack.yaml" in files:
                manifest_paths += [f"{folder}/{folder}.cabal", f"{folder}/package.yaml"]
        solutions = sorted(name for name in files if name.endswith((".sln", ".slnx")))
        if (
            solutions
            and not any(name.endswith("proj") for name in manifest_paths)
            and not (previous and previous.pushed == repo.get("pushed_at"))
        ):
            # .NET projects usually live in subfolders; the solution file says where.
            solution = await self.get(
                path + "/contents/" + quote(solutions[0], safe="/"),
                optional=True,
                raw=True,
            )
            manifest_paths += solution_projects(solution or "", repo["name"])[:3]
        unchanged = bool(
            previous
            and previous.pushed
            and previous.pushed == repo.get("pushed_at")
            and previous.manifest_version == MANIFEST_VERSION
        )
        if unchanged:
            # Package files only change with a push.
            packages = previous.packages
        else:
            manifests = await asyncio.gather(
                *(
                    self.get(
                        path + "/contents/" + quote(file, safe="/"),
                        optional=True,
                        raw=True,
                    )
                    for file in manifest_paths
                )
            )
            packages = [
                package
                for file, content in zip(manifest_paths, manifests)
                if content and (package := parse_package(file, content)) is not None
            ]
        maintainer_section = re.search(
            r"^#{1,6}\s+(?:maintainers?|core team)\s*\n(.*?)(?=^#{1,6}\s|\Z)",
            readme,
            re.I | re.M | re.S,
        )
        readme_maintainers: list[str] = []
        if maintainer_section:
            readme_maintainers = list(
                dict.fromkeys(
                    re.findall(
                        r"(?:https://github\.com/|(?<![\w/])@)([\w-]+)(?=[\s)\],]|$)",
                        maintainer_section[1][:3000],
                    )
                )
            )[:12]
        release_url = safe_url(release.get("html_url") or "")
        version = release.get("tag_name") or ""
        release_source = "Release" if version else ""
        release_summary, release_breaking = release_line(
            release.get("name") or "", release.get("body") or ""
        )
        if not version:
            tag_page = graphql.get("tags") or {}
            tags = (
                tag_page.get("nodes")
                if not tag_page.get("pageInfo", {}).get("hasNextPage")
                else None
            )
            if tags:
                keys = [
                    version_key(version)
                    for tag in tags
                    if (version := ref_version(tag["name"], repo["name"]))
                ]
                if keys and keys.count(max(keys)) > 1:
                    # REST and GraphQL may order equivalent tag versions differently.
                    tags = None
            version, release_url, release_source = await self.version_evidence(
                path,
                base,
                repo["name"],
                repo["default_branch"],
                readme,
                tags,
            )
        pulse = graphql_pulse(graphql) if graphql else None
        people_commit_window = None
        if graphql and graphql.get("owner"):
            history = (
                None if slim else await self.people_commit_history(name, graphql)
            )
            if history is not None:
                people_commit_window, contributors = history
            else:
                contributors = pulse.top_committers if pulse else []
            people, maintainers, owner = collect_people(
                graphql,
                readme_maintainers,
                packages,
                contributors,
            )
        else:
            # GitHub's query failed: keep who was known before rather than losing them.
            people = previous.people if previous else []
            people_commit_window = previous.people_commit_window if previous else None
            maintainers = previous.maintainers if previous else readme_maintainers
            owner = (
                {
                    "owner_type": previous.owner_type,
                    "owner_name": previous.owner_name,
                    "member_total": previous.member_total,
                }
                if previous
                else {}
            )
        license_id = (repo.get("license") or {}).get("spdx_id") or ""
        if license_id in ("", "NOASSERTION"):
            license_text = ""
            if license_id == "NOASSERTION" or any(
                re.fullmatch(r"licen[cs]e(?:\.[^.]+)?", filename, re.I)
                for filename in files
            ):
                try:
                    license_text = (
                        await self.get(path + "/license", optional=True, raw=True) or ""
                    )
                except (HTTPError, TimeoutError) as exc:
                    log.info(
                        "Could not read the repository license for %s: %s", name, exc
                    )
            # GitHub can leave the SPDX ID unset when an MIT license includes third-party notices.
            if re.match(
                r"(?:#\s+)?(?:The )?MIT License(?: \(MIT\))?\s*(?:\r?\n|$)",
                license_text.lstrip("\ufeff \t\r\n"),
                re.I,
            ) and re.search(
                r"Permission is hereby granted,\s+free of charge,\s+to any person obtaining a copy",
                license_text[:2000],
                re.I,
            ):
                license_id = "MIT"
            else:
                license_id = next(
                    (package.license for package in packages if package.license), ""
                )
        if not graphql:
            graphql = await self.graphql_repository(
                name,
                issues_enabled=issues_enabled,
                fork_created=(repo.get("created_at") or "") if repo["fork"] else "",
            )
        issues, pulls, commits, open_issue_count, open_pull_count = (
            self.graphql_activity(graphql)
        )
        if slim:
            # Slim repos keep the pulse summary and counts but not the activity lists.
            commits = issues = pulls = None
        elif commits is None:
            commits = await self.recent_commits(path, repo["default_branch"])
        same_forks = (
            previous is not None
            and previous.top_forks is not None
            and previous.fork_count == repo.get("forks_count")
        )
        if slim:
            forks = None
        elif repo.get("forks_count"):
            forks = (
                previous.top_forks
                if same_forks
                else await self.repository_forks(path, sort="stargazers")
            )
        else:
            forks = []
        recent_forks = None if slim else []
        if repo.get("forks_count") and not slim:
            if same_forks and previous.recent_forks is not None:
                recent_forks = previous.recent_forks
            else:
                recent_forks = await self.repository_forks(path, sort="newest")
        same_stars = (
            previous is not None
            and previous.star_weeks is not None
            and previous.stars == repo.get("stargazers_count")
        )
        star_weeks = (
            previous.star_weeks
            if same_stars or (slim and previous is not None)
            else await self.star_weeks(path)
        )
        if open_pull_count is None:
            open_pull_count = await self.open_pull_total(path)
        if not issues_enabled:
            issues = []
            open_issue_count = 0
        else:
            if (
                open_issue_count is None
                and open_pull_count is not None
                and repo.get("open_issues_count") is not None
            ):
                # GitHub's open_issues_count includes pull requests.
                open_issue_count = max(0, repo["open_issues_count"] - open_pull_count)
            if issues is None and not slim:
                issues = await self.recent_activity(path, pulls=False)
        if pulls is None and not slim:
            pulls = await self.recent_activity(path, pulls=True)
        return Library(
            id=repo["id"],
            repository=name,
            name=repo["name"],
            description=description,
            language=repo["language"],
            stars=repo["stargazers_count"],
            archived=repo["archived"],
            fork=repo["fork"],
            pushed=repo.get("pushed_at") or "",
            license=license_id,
            documentation=docs,
            changelog=changes
            or (base + "/releases" if release_source == "Release" else ""),
            release=version,
            release_url=release_url,
            release_source=release_source,
            release_summary=release_summary,
            release_breaking=release_breaking,
            released=release.get("published_at") or "",
            maintainers=maintainers,
            features=[
                name
                for name, pattern in FEATURES.items()
                if re.search(pattern, readme, re.I)
            ],
            evidence=found.evidence,
            checked=now(),
            parents=parents,
            fork_parent=(fork_details.get("parent") or {}).get("full_name", ""),
            fork_source=(fork_details.get("source") or {}).get("full_name", ""),
            fork_count=repo.get("forks_count"),
            fork_ahead=fork_ahead,
            fork_behind=fork_behind,
            fork_commits=fork_commits,
            open_items=repo.get("open_issues_count"),
            created=repo.get("created_at") or "",
            default_branch=repo["default_branch"],
            homepage=safe_url(homepage),
            topics=repo.get("topics") or [],
            packages=packages,
            avatar=safe_url((repo.get("owner") or {}).get("avatar_url") or ""),
            banner=social_preview(graphql)
            or repository_banner(readme, name, repo["default_branch"]),
            recent_issues=issues,
            recent_pulls=pulls,
            recent_commits=commits,
            latest_commit=commits[0] if commits else None,
            top_forks=forks,
            recent_forks=recent_forks,
            open_issue_count=open_issue_count,
            open_pull_count=open_pull_count,
            pulse=pulse,
            star_weeks=star_weeks,
            people=people,
            people_commit_window=people_commit_window,
            discord_invite=primary_invite_code(
                readme, homepage=homepage, description=description
            ),
            **owner,
            manifest_version=MANIFEST_VERSION,
        )

    async def refresh(self, library: Library, *, slim: bool = False) -> Library | None:
        """Fetch a library again. `slim` skips the activity lists (commits, issues, pulls, forks)
        and drops any stored ones; the pulse summary and counts are kept."""
        graphql = await self.graphql_repository(
            library.repository,
            details=True,
            fork_created=library.created if library.fork else "",
        )
        repo = self.graphql_metadata(graphql, library.id)
        if repo is None or (repo["fork"] and "source" not in repo):
            repo = await self.get("/repositories/" + str(library.id), optional=True)
        if not repo:
            return None
        if graphql and (
            graphql.get("databaseId") != repo["id"]
            or graphql.get("nameWithOwner") != repo["full_name"]
        ):
            graphql = None
        refreshed = await self.inspect(
            repo,
            known=True,
            previous_parents=tuple(library.parents),
            graphql=graphql,
            previous=library,
            slim=slim,
        )
        if refreshed is not None and slim:
            for field in ("open_issue_count", "open_pull_count", "pulse", "star_weeks"):
                if getattr(refreshed, field) is None:
                    setattr(refreshed, field, getattr(library, field))
            refreshed.manually_added = library.manually_added
            refreshed.discovered_at = library.discovered_at
        elif refreshed is not None:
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
            if refreshed.recent_forks is None:
                refreshed.recent_forks = library.recent_forks
            if refreshed.pulse is None:
                refreshed.pulse = library.pulse
            if refreshed.star_weeks is None:
                refreshed.star_weeks = library.star_weeks
            if (
                refreshed.recent_commits is None
                and refreshed.default_branch == library.default_branch
            ):
                refreshed.recent_commits = library.recent_commits
                refreshed.latest_commit = library.latest_commit
            if refreshed.recent_pulls is None:
                refreshed.recent_pulls = library.recent_pulls
            elif library.recent_pulls:
                merged = {
                    item.number: item
                    for item in library.recent_pulls
                    if item.state == "merged"
                }
                for item in refreshed.recent_pulls:
                    if item.state == "closed" and item.number in merged:
                        item.state = "merged"
                        prior = merged[item.number]
                        item.merged_at, item.merge_sha = (
                            prior.merged_at,
                            prior.merge_sha,
                        )
                        item.base_branch, item.human_merge = (
                            prior.base_branch,
                            prior.human_merge,
                        )
        return refreshed


