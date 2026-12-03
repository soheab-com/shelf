"""Finding new libraries on GitHub.

Each run does two things with the discovery searches:

* A **recent sweep**: every search sorted by most recently updated, read back to the previous run. Anything
  created, pushed to or edited (a new topic, a new description) since then is seen, however few stars it has.
* A **deep crawl**: a fixed number of result pages, shared out across the searches, continuing where the last
  run stopped. Each search keeps its own place, so short searches start over often and long ones keep going.
  GitHub search stops at 1,000 results, so searches with more are split into date ranges by creation date
  that each stay under it, and every repository is reachable.

Repositories that were judged and left out are remembered with the time GitHub last updated them, and only
judged again once that changes. A README is fetched only when the decision depends on it, and the full
inspection only runs for repositories that pass.
"""

from __future__ import annotations

import asyncio
import json
from datetime import UTC, date, datetime, timedelta
from typing import TYPE_CHECKING, Any

import msgspec

from .catalog import PROJECT, QUERIES, detect, now
from .database import database
from .http import RateLimitBudgetExceeded
from .models import REST, Catalog, Cursor, Library, Outcome, State

if TYPE_CHECKING:
    from .catalog import GitHub, RunLog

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


async def load_state() -> State:
    raw = await database.load_discovery_state()
    if raw:
        try:
            return msgspec.json.decode(raw, type=State)
        except msgspec.DecodeError:
            pass
    return State()


async def save_state(state: State) -> None:
    await database.save_discovery_state(msgspec.json.encode(state).decode())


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
        "Description",
        "Add-on for a known library",
        "Library topic",
    ):
        if label in failed:
            return f"{label}: {failed[label]}"
    return "No rule matched"


class Discovery:
    def __init__(self, github: GitHub, catalog: Catalog, log: RunLog) -> None:
        self.github = github
        self.catalog = catalog
        self.log = log
        self.state = State()
        self.seen = Seen()
        self.outcome = Outcome()

    # -- Searching -----------------------------------------------------------------------------------

    async def search(self, query: str, **params: str) -> dict[str, Any] | None:
        self.outcome.searches += 1
        try:
            result = await self.github.get(
                "/search/repositories",
                q=f"{query} {SCOPE}",
                per_page=str(PAGE_SIZE),
                **params,
            )
        except Exception as exc:  # One failed search shouldn't stop the others.
            await self.log.add(f"Search failed: {query} ({exc})", "warn")
            return None
        return result if isinstance(result, dict) else None

    async def count(self, query: str) -> int:
        self.outcome.searches += 1
        result = await self.github.get(
            "/search/repositories", q=f"{query} {SCOPE}", per_page="1"
        )
        return int((result or {}).get("total_count") or 0)

    async def slices(self, query: str) -> list[str]:
        """Creation-date ranges that each hold at most 1,000 of the search's results."""

        async def split(first: date, last: date) -> list[str]:
            span = f"{first.isoformat()}..{last.isoformat()}"
            total = await self.count(f"{query} created:{span}")
            if total <= SEARCH_LIMIT or first >= last:
                return [span] if total else []
            middle = first + (last - first) / 2
            return [
                *await split(first, middle),
                *await split(middle + timedelta(days=1), last),
            ]

        return await split(FIRST_REPOSITORY, datetime.now(UTC).date())

    async def sweep(self) -> list[dict[str, Any]]:
        """Every search's most recently updated results, back to the previous sweep."""
        since = self.state.swept or (datetime.now(UTC) - timedelta(days=30)).isoformat()
        # A day's overlap: GitHub's search index lags a little behind repository updates.
        since = (datetime.fromisoformat(since) - timedelta(days=1)).isoformat()
        found: list[dict[str, Any]] = []

        async def one(query: str) -> None:
            for page in range(1, SWEEP_PAGES + 1):
                result = await self.search(
                    query, sort="updated", order="desc", page=str(page)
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
        """The next pages of the deep crawl, shared out across the searches."""
        found: list[dict[str, Any]] = []
        budget = DEEP_PAGES
        order = (
            QUERIES[self.state.turn % len(QUERIES) :]
            + QUERIES[: self.state.turn % len(QUERIES)]
        )
        self.state.turn = (self.state.turn + 1) % len(QUERIES)
        # Round robin: one page per search per round, until the budget is spent.
        active = [
            query
            for query in order
            if not self.state.cursors.setdefault(query, Cursor()).resting()
        ]
        while budget > 0 and active:
            for query in list(active):
                if budget <= 0:
                    break
                cursor = self.state.cursors.setdefault(query, Cursor())
                scoped = query
                if cursor.slices:
                    scoped = f"{query} created:{cursor.slices[cursor.slice]}"
                result = await self.search(
                    scoped, sort="stars", order="desc", page=str(cursor.page)
                )
                budget -= 1
                if result is None:
                    active.remove(query)  # Try the same page again next run.
                    continue
                items = result.get("items") or []
                total = int(result.get("total_count") or 0)
                found.extend(items)
                if total > SEARCH_LIMIT and not cursor.slices:
                    # Too many to page through: split by creation date and start over inside the first range.
                    try:
                        cursor.slices = await self.slices(query)
                    except RateLimitBudgetExceeded:
                        break
                    cursor.slice, cursor.page = 0, 1
                    await self.log.add(
                        f"Split “{query}” ({total:,} results) into {len(cursor.slices)} date ranges."
                    )
                    continue
                last_page = max(1, -(-min(total, SEARCH_LIMIT) // PAGE_SIZE))
                if cursor.page < last_page:
                    cursor.page += 1
                elif cursor.slices and cursor.slice + 1 < len(cursor.slices):
                    cursor.slice, cursor.page = cursor.slice + 1, 1
                else:
                    # Every result read: the next pass starts again from the top, with fresh date ranges.
                    cursor.passes += 1
                    cursor.slice, cursor.page, cursor.slices = 0, 1, []
                    cursor.finished = now()
                    active.remove(query)
                    await self.log.add(
                        f"Finished a full pass of “{query}” (pass {cursor.passes})."
                    )
        await self.log.add(
            f"Deep crawl: {len(found)} results from {DEEP_PAGES - budget} pages."
        )
        return found

    async def popular(self) -> list[dict[str, Any]]:
        minimum = self.catalog.popular_min_stars
        results = await asyncio.gather(
            *(
                self.search(
                    f"{query} stars:>={minimum}", sort="stars", order="desc"
                )
                for query in QUERIES
            )
        )
        found = [
            repo for result in results if result for repo in result.get("items") or []
        ]
        await self.log.add(
            f"Popular discovery: {len(found)} results with at least {minimum} stars "
            f"from the first page of each search."
        )
        return found

    # -- Judging -------------------------------------------------------------------------------------

    async def judge(self, candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """The candidates that pass, fetching only what each decision needs: the search result settles
        most, and the rest get their README, fetched in batches."""
        passed, unsure = [], []
        for repo in candidates:
            quick = detect(repo, "")
            if quick.accepted:
                passed.append(repo)
                continue
            decided = any(
                label
                in ("Public with a detected language", "A fork with its own changes")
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
        if popular:
            found = await self.popular()
        else:
            self.state = await load_state()
            recent, deep = await asyncio.gather(self.sweep(), self.crawl())
            found = [*recent, *deep]
        candidates: dict[int, dict[str, Any]] = {}
        known = unchanged = 0
        for repo in found:
            if repo["id"] in candidates:
                continue
            if repo["id"] in self.catalog.libraries:
                known += 1
            elif self.seen.unchanged(repo):
                unchanged += 1
            else:
                candidates[repo["id"]] = repo
        self.outcome.candidates = len(candidates)
        await self.log.add(
            f"{len(candidates)} to judge; skipped {known} already in the catalog and "
            f"{unchanged} left out before and unchanged since."
        )
        passed = await self.judge(list(candidates.values()))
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
        if not popular and not self.github.http.rate_wait_exceeded:
            self.state.swept = started
            await save_state(self.state)
            # The deep crawl's position, for the About page.
            self.catalog.discovery_page = max(
                (cursor.page for cursor in self.state.cursors.values()), default=1
            )
        return self.outcome


async def describe_state() -> list[dict[str, Any]]:
    """Each search's place in the deep crawl, for the owner's Updates page."""
    state = await load_state()
    rows = []
    for query in QUERIES:
        cursor = state.cursors.get(query, Cursor())
        where = f"page {cursor.page}"
        if cursor.slices:
            where = (
                f"date range {cursor.slice + 1} of {len(cursor.slices)} ({cursor.slices[cursor.slice]}), "
                + where
            )
        if cursor.resting():
            where = f"read to the end; starts again after {(datetime.fromisoformat(cursor.finished) + REST).date().isoformat()}"
        rows.append({"query": query, "where": where, "passes": cursor.passes})
    return rows


async def state_json() -> str:
    return json.dumps(msgspec.to_builtins(await load_state()))
