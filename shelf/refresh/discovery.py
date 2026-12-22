"""Finding new libraries on GitHub.

Each run does two things with the discovery searches:

* A **recent sweep**: every search sorted by most recently updated, read back to the previous run. Anything
  created, pushed to or edited (a new topic, a new description) since then is seen, however few stars it has.
* A **deep crawl**: a fixed number of result pages, shared out across the searches, continuing where the last
  run stopped. Each search keeps its own place, so short searches start over often and long ones keep going.
  It reads by last push, newest first across all searches: a repository nobody pushed to for years only
  comes up once everything newer has been read. GitHub search stops at 1,000 results, so a date range with
  more is split in two, and every repository is reachable.

Repositories that were judged and left out are remembered with the time GitHub last updated them, and only
judged again once that changes. A README is fetched only when the decision depends on it, and the full
inspection only runs for repositories that pass.
"""

from __future__ import annotations

import asyncio
from datetime import UTC, date, datetime, timedelta
from typing import TYPE_CHECKING, Any

import msgspec

from shelf.catalog.detection import PROJECT, QUERIES, QUIET, detect
from shelf.catalog.store import now
from shelf.db.database import database
from shelf.models import REST, Catalog, Cursor, Library, Outcome, State

if TYPE_CHECKING:
    from shelf.refresh.github import GitHub
    from shelf.refresh.scan import RunLog

PAGE_SIZE = 100  # GitHub's largest search page.
SEARCH_LIMIT = (
    1_000  # GitHub search never returns more than this many results for one query.
)
DEEP_PAGES = 16  # Deep-crawl search pages per run, shared out across the searches.
SWEEP_PAGES = (
    3  # At most this many pages of recently updated results per search and run.
)
FIRST_REPOSITORY = date(2008, 1, 1)
SCOPE = "is:public fork:true"


async def load_state(key: str = "discovery") -> State:
    raw = await database.load_discovery_state(key)
    if raw:
        try:
            return msgspec.json.decode(raw, type=State)
        except msgspec.DecodeError:
            pass
    return State()


async def save_state(state: State, key: str = "discovery") -> None:
    await database.save_discovery_state(msgspec.json.encode(state).decode(), key)


class Seen:
    """Repositories already judged and left out, with GitHub's `updated_at` at the time.

    Runtime-only: the published snapshot drops this table."""

    def __init__(self) -> None:
        self.known: dict[int, str] = {}
        self.pending: list[tuple[int, str, str, str, str]] = []

    async def load(self) -> None:
        self.known = await database.load_discovery_seen()

    def unchanged(self, repo: dict[str, Any]) -> bool:
        return self.known.get(repo["id"]) == repo.get("updated_at")

    def remember(self, repo: dict[str, Any], reason: str) -> None:
        self.pending.append(
            (repo["id"], repo["full_name"], repo.get("updated_at") or "", reason, now())
        )

    async def forget(self, ids: set[int]) -> None:
        """Libraries now in the catalog (added by hand or by a suggestion) don't need remembering."""
        await database.forget_discovery_seen(ids)

    async def save(self) -> None:
        if self.pending:
            await database.save_discovery_seen(self.pending)
            self.pending.clear()


def short_reason(steps: list[tuple[str, bool | None, str]]) -> str:
    """The most telling failed rule, for the log and the seen table."""
    failed = {label: detail for label, outcome, detail in steps if outcome is False}
    for label in (
        "Public with a detected language",
        "A fork with its own changes",
        "Active or well known",
        "Not named like a bot",
        "Has a README",
        "Description",
        "Add-on for a known library",
        "Library topic",
    ):
        if label in failed:
            return f"{label}: {failed[label]}"
    return "No rule matched"


def push_ranges() -> list[str]:
    """The deep crawl's ranges of last push, newest first: the past year, up to 5 years ago, and before that."""
    today = datetime.now(UTC).date()
    year, quiet = today - timedelta(days=365), today - QUIET
    day = timedelta(days=1)
    return [f"{year}..{today}", f"{quiet}..{year - day}", f"{FIRST_REPOSITORY}..{quiet - day}"]


def split_range(span: str) -> list[str]:
    """Both halves of a date range, newest first; empty when it's a single day."""
    first, last = map(date.fromisoformat, span.split(".."))
    if first >= last:
        return []
    middle = first + (last - first) / 2
    return [f"{middle + timedelta(days=1)}..{last}", f"{first}..{middle}"]


class Discovery:
    def __init__(self, github: GitHub, catalog: Catalog, log: RunLog) -> None:
        self.github = github
        self.catalog = catalog
        self.log = log
        self.state = State()
        self.scope = SCOPE
        self.seen = Seen()
        self.outcome = Outcome()

    # -- Searching -----------------------------------------------------------------------------------

    async def search(self, query: str, **params: str) -> dict[str, Any] | None:
        self.outcome.searches += 1
        try:
            result = await self.github.get(
                "/search/repositories",
                q=f"{query} {self.scope}",
                per_page=str(PAGE_SIZE),
                **params,
            )
        except Exception as exc:  # One failed search shouldn't stop the others.
            await self.log.add(f"Search failed: {query} ({exc})", "warn")
            return None
        return result if isinstance(result, dict) else None

    async def sweep(self) -> list[dict[str, Any]]:
        """Every search's most recently updated results, back to the previous sweep."""
        since = self.state.swept or (datetime.now(UTC) - timedelta(days=30)).isoformat()
        # A day's overlap: GitHub's search index lags a little behind repository updates.
        since = (datetime.fromisoformat(since) - timedelta(days=1)).isoformat()
        # A new star also counts as an update, so without this old, quiet repositories would jump the queue.
        pushed = f"pushed:>={(datetime.now(UTC) - QUIET).date().isoformat()}"
        found: list[dict[str, Any]] = []

        async def one(query: str) -> None:
            for page in range(1, SWEEP_PAGES + 1):
                result = await self.search(
                    f"{query} {pushed}", sort="updated", order="desc", page=str(page)
                )
                items = (result or {}).get("items") or []
                found.extend(items)
                if (
                    len(items) < PAGE_SIZE
                    or (items[-1].get("updated_at") or "") < since
                ):
                    break

        await asyncio.gather(*(one(query) for query in QUERIES))
        recent = [item for item in found if (item.get("updated_at") or "") >= since]
        await self.log.add(
            f"Recent sweep: {len(recent)} results updated since {since[:10]}, from {len(QUERIES)} searches."
        )
        return recent

    async def crawl(self) -> list[dict[str, Any]]:
        """The next pages of the deep crawl, always from the search whose next range was pushed to last."""
        found: list[dict[str, Any]] = []
        budget = DEEP_PAGES
        order = (
            QUERIES[self.state.turn % len(QUERIES) :]
            + QUERIES[: self.state.turn % len(QUERIES)]
        )
        self.state.turn = (self.state.turn + 1) % len(QUERIES)
        active = {}
        for query in order:
            cursor = self.state.places.setdefault(query, Cursor())
            if not cursor.resting():
                cursor.slices = cursor.slices or push_ranges()
                active[query] = cursor
        while budget > 0 and active:
            # Between equals, the first in this run's order.
            query = max(active, key=lambda query: active[query].slices[active[query].slice].split("..")[1])
            cursor = active[query]
            span = cursor.slices[cursor.slice]
            result = await self.search(
                f"{query} pushed:{span}", sort="stars", order="desc", page=str(cursor.page)
            )
            budget -= 1
            if result is None:
                del active[query]  # Try the same page again next run.
                continue
            found.extend(result.get("items") or [])
            total = int(result.get("total_count") or 0)
            halves = split_range(span) if total > SEARCH_LIMIT and cursor.page == 1 else []
            if halves:
                cursor.slices[cursor.slice : cursor.slice + 1] = halves
                await self.log.add(f"Split “{query}”, pushed {span} ({total:,} results), in two.")
            elif cursor.page < -(-min(total, SEARCH_LIMIT) // PAGE_SIZE):
                cursor.page += 1
            elif cursor.slice + 1 < len(cursor.slices):
                cursor.slice, cursor.page = cursor.slice + 1, 1
            else:
                # Every result read: the next pass starts again from the top, with fresh date ranges.
                cursor.passes += 1
                cursor.slice, cursor.page, cursor.slices = 0, 1, []
                cursor.finished = now()
                del active[query]
                await self.log.add(f"Finished a full pass of “{query}” (pass {cursor.passes}).")
        await self.log.add(
            f"Deep crawl: {len(found)} results from {DEEP_PAGES - budget} pages."
        )
        return found

    # -- Judging -------------------------------------------------------------------------------------

    async def judge(self, candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """The candidates that pass, fetching only what each decision needs: the search result settles
        most, and the rest get their README, fetched in batches."""
        passed, unsure = [], []
        for repo in candidates:
            quick = detect(repo, None)
            if quick.accepted:
                passed.append(repo)
                continue
            decided = any(
                label
                in ("Public with a detected language", "A fork with its own changes", "Active or well known", "Not named like a bot")
                and outcome is False
                for label, outcome, _ in quick.steps
            )
            if decided or PROJECT.search(repo.get("description") or ""):
                await self.reject(repo, short_reason(quick.steps))
            else:
                unsure.append(repo)
        if unsure:
            readmes = await self.github.readmes([repo["full_name"] for repo in unsure])
            await self.log.add(f"Checked {len(readmes)} repositories for README evidence.")
            for repo in unsure:
                if repo["full_name"] not in readmes:
                    self.outcome.failed += 1
                    continue
                found = detect(repo, readmes[repo["full_name"]])
                if found.accepted:
                    passed.append(repo)
                else:
                    await self.reject(repo, short_reason(found.steps))
        return passed

    async def reject(self, repo: dict[str, Any], reason: str) -> None:
        self.seen.remember(repo, reason)
        self.outcome.reasons[reason.split(":", 1)[0]] += 1
        if sum(self.outcome.reasons.values()) <= 150:
            await self.log.add(f"Left out {repo['full_name']}: {reason}", "detail")

    # -- Running -------------------------------------------------------------------------------------

    async def run(self, *, popular: bool = False) -> Outcome:
        started = now()
        await self.seen.load()
        await self.seen.forget(set(self.catalog.libraries) & set(self.seen.known))
        state_key = "discovery"
        self.scope = SCOPE
        if popular:
            minimum = self.catalog.popular_min_stars
            self.scope = f"{SCOPE} stars:>={minimum}"
            state_key = f"discovery_popular:{minimum}"
            await self.log.add(f"Searching for repositories with at least {minimum} stars.")
        self.state = await load_state(state_key)
        recent, deep = await asyncio.gather(self.sweep(), self.crawl())
        candidates: dict[int, dict[str, Any]] = {}
        known = unchanged = 0
        for repo in [*recent, *deep]:
            if repo["id"] in candidates:
                continue
            if repo["id"] in self.catalog.libraries:
                known += 1
            elif self.seen.unchanged(repo):
                unchanged += 1
            else:
                candidates[repo["id"]] = repo
        self.outcome.candidates = len(candidates)
        # Newest push first, so when GitHub's allowance runs out it's the quiet ones that wait.
        ordered = sorted(candidates.values(), key=lambda repo: repo.get("pushed_at") or "", reverse=True)
        await self.log.add(
            f"{len(candidates)} to judge; skipped {known} already on Shelf and "
            f"{unchanged} left out before and unchanged since."
        )
        passed = await self.judge(ordered)
        passed.sort(key=lambda repo: repo.get("pushed_at") or "", reverse=True)
        # Only repositories that pass are read in full.
        results = await asyncio.gather(
            *(self.github.inspect(repo) for repo in passed), return_exceptions=True
        )
        for repo, result in zip(passed, results):
            if isinstance(result, Library):
                result.discovered_at = now()
                self.catalog.libraries[result.id] = result
                self.outcome.added.append(result.repository)
                kind = (
                    f"add-on for {', '.join(result.parents)}"
                    if result.parents
                    else "library"
                )
                await self.log.add(
                    f"Added {result.repository} ({kind}, found through {result.evidence}).",
                    "good",
                )
            elif result is None:
                await self.reject(repo, "Left out on full inspection")
            else:
                self.outcome.failed += 1
                await self.log.add(
                    f"Could not check {repo['full_name']}: {result}", "warn"
                )
        if self.outcome.reasons:
            plain = {
                "Public with a detected language": "private or with no detected language",
                "A fork with its own changes": "forks nobody changed or starred",
                "Active or well known": "quiet for over 5 years with few stars",
                "Not named like a bot": "named like a bot",
                "Has a README": "without a README",
                "Description": "not a library by their description",
                "No rule matched": "matched no rule",
                "Left out on full inspection": "left out after a full read",
            }
            summary = ", ".join(
                f"{count} {plain.get(reason, reason.lower())}"
                for reason, count in self.outcome.reasons.most_common()
            )
            await self.log.add(
                f"Left out {sum(self.outcome.reasons.values())}: {summary}."
            )
        await self.seen.save()
        # An interrupted run may have read pages it couldn't fully inspect.
        if not self.github.http.rate_wait_exceeded:
            self.state.swept = started
            await save_state(self.state, state_key)
            if not popular:
                # The regular deep crawl's position, for the About page.
                self.catalog.discovery_page = max(
                    (cursor.page for cursor in self.state.places.values()), default=1
                )
        return self.outcome


async def describe_state() -> list[dict[str, Any]]:
    """Each search's place in the deep crawl, for the owner's Updates page."""
    state = await load_state()
    rows = []
    for query in QUERIES:
        cursor = state.places.get(query, Cursor())
        where = f"page {cursor.page}"
        if cursor.slices:
            where = (
                f"range {cursor.slice + 1} of {len(cursor.slices)}, last pushed {cursor.slices[cursor.slice].replace('..', ' to ')}, "
                + where
            )
        if cursor.resting():
            where = f"read to the end; starts again after {(datetime.fromisoformat(cursor.finished) + REST).date().isoformat()}"
        rows.append({"query": query, "where": where, "passes": cursor.passes})
    return rows


async def state_json() -> str:
    return msgspec.json.encode(await load_state()).decode()
