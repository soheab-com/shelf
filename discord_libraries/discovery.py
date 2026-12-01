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
import sqlite3
from collections import Counter
from contextlib import closing
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from typing import TYPE_CHECKING, Any

import msgspec

from .catalog import CATALOG, PROJECT, QUERIES, Catalog, Library, detect, now

if TYPE_CHECKING:
    from .catalog import GitHub, RunLog

PAGE_SIZE = 100  # GitHub's largest search page.
SEARCH_LIMIT = 1_000  # GitHub search never returns more than this many results for one query.
DEEP_PAGES = 16  # Deep-crawl search pages per run, shared out across the searches.
SWEEP_PAGES = 3  # At most this many pages of recently updated results per search and run.
FIRST_REPOSITORY = date(2008, 1, 1)
SCOPE = "is:public fork:true"
# After reading a search to the end, the deep crawl leaves it alone this long: the recent sweep already
# sees anything new or changed in it, so reading it again straight away would only repeat what's known.
REST = timedelta(days=28)


class Cursor(msgspec.Struct, omit_defaults=True):
    """Where one search's deep crawl stands: the date range (slice) and page it reads next."""

    slice: int = 0
    page: int = 1
    # Date ranges ("2019-01-01..2020-06-30") that each hold at most 1,000 results; empty when one page set does.
    slices: list[str] = msgspec.field(default_factory=list)
    passes: int = 0
    # When the last full pass ended.
    finished: str = ""

    def resting(self) -> bool:
        return bool(self.finished) and datetime.fromisoformat(self.finished) + REST > datetime.now(UTC)


class State(msgspec.Struct, omit_defaults=True):
    cursors: dict[str, Cursor] = msgspec.field(default_factory=dict)
    # When the last recent sweep ran, so the next one reads back to there.
    swept: str = ""
    # Which search the deep crawl starts with next, so the page budget rotates fairly.
    turn: int = 0


def load_state() -> State:
    with closing(sqlite3.connect(CATALOG)) as db:
        try:
            row = db.execute("SELECT value FROM scan_state WHERE key = 'discovery'").fetchone()
        except sqlite3.OperationalError:
            row = None
    if row:
        try:
            return msgspec.json.decode(row[0], type=State)
        except msgspec.DecodeError:
            pass
    return State()


def save_state(state: State) -> None:
    with closing(sqlite3.connect(CATALOG)) as db, db:
        db.execute("CREATE TABLE IF NOT EXISTS scan_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
        db.execute("INSERT OR REPLACE INTO scan_state VALUES ('discovery', ?)", (msgspec.json.encode(state).decode(),))


class Seen:
    """Repositories already judged and left out, with GitHub's `updated_at` at the time.

    Runtime-only: the published snapshot drops this table."""

    def __init__(self) -> None:
        with closing(sqlite3.connect(CATALOG)) as db, db:
            db.execute("""
                CREATE TABLE IF NOT EXISTS discovery_seen (
                    id INTEGER PRIMARY KEY, repository TEXT NOT NULL, updated TEXT NOT NULL,
                    reason TEXT NOT NULL, checked TEXT NOT NULL
                )
            """)
            self.known = {key: updated for key, updated in db.execute("SELECT id, updated FROM discovery_seen")}
        self.pending: list[tuple[int, str, str, str, str]] = []

    def unchanged(self, repo: dict[str, Any]) -> bool:
        return self.known.get(repo["id"]) == repo.get("updated_at")

    def remember(self, repo: dict[str, Any], reason: str) -> None:
        self.pending.append((repo["id"], repo["full_name"], repo.get("updated_at") or "", reason, now()))

    def forget(self, ids: set[int]) -> None:
        """Libraries now in the catalog (added by hand or by a suggestion) don't need remembering."""
        if ids:
            with closing(sqlite3.connect(CATALOG)) as db, db:
                db.executemany("DELETE FROM discovery_seen WHERE id = ?", ((key,) for key in ids))

    def save(self) -> None:
        if self.pending:
            with closing(sqlite3.connect(CATALOG)) as db, db:
                db.executemany("INSERT OR REPLACE INTO discovery_seen VALUES (?, ?, ?, ?, ?)", self.pending)
            self.pending.clear()


@dataclass
class Outcome:
    added: list[str] = field(default_factory=list)
    failed: int = 0
    searches: int = 0
    candidates: int = 0
    reasons: Counter[str] = field(default_factory=Counter)


def short_reason(steps: list[tuple[str, bool | None, str]]) -> str:
    """The most telling failed rule, for the log and the seen table."""
    failed = {label: detail for label, outcome, detail in steps if outcome is False}
    for label in ("Public with a detected language", "A fork with its own changes", "Description", "Add-on for a known library", "Library topic"):
        if label in failed:
            return f"{label}: {failed[label]}"
    return "No rule matched"


class Discovery:
    def __init__(self, github: GitHub, catalog: Catalog, log: RunLog) -> None:
        self.github = github
        self.catalog = catalog
        self.log = log
        self.state = load_state()
        self.seen = Seen()
        self.outcome = Outcome()

    # -- Searching -----------------------------------------------------------------------------------

    async def search(self, query: str, **params: str) -> dict[str, Any] | None:
        self.outcome.searches += 1
        try:
            result = await self.github.get("/search/repositories", q=f"{query} {SCOPE}", per_page=str(PAGE_SIZE), **params)
        except Exception as exc:  # One failed search shouldn't stop the others.
            self.log.add(f"Search failed: {query} ({exc})", "warn")
            return None
        return result if isinstance(result, dict) else None

    async def count(self, query: str) -> int:
        self.outcome.searches += 1
        result = await self.github.get("/search/repositories", q=f"{query} {SCOPE}", per_page="1")
        return int((result or {}).get("total_count") or 0)

    async def slices(self, query: str) -> list[str]:
        """Creation-date ranges that each hold at most 1,000 of the search's results."""
        async def split(first: date, last: date) -> list[str]:
            span = f"{first.isoformat()}..{last.isoformat()}"
            total = await self.count(f"{query} created:{span}")
            if total <= SEARCH_LIMIT or first >= last:
                return [span] if total else []
            middle = first + (last - first) / 2
            return [*await split(first, middle), *await split(middle + timedelta(days=1), last)]

        return await split(FIRST_REPOSITORY, datetime.now(UTC).date())

    async def sweep(self) -> list[dict[str, Any]]:
        """Every search's most recently updated results, back to the previous sweep."""
        since = self.state.swept or (datetime.now(UTC) - timedelta(days=30)).isoformat()
        # A day's overlap: GitHub's search index lags a little behind repository updates.
        since = (datetime.fromisoformat(since) - timedelta(days=1)).isoformat()
        found: list[dict[str, Any]] = []

        async def one(query: str) -> None:
            for page in range(1, SWEEP_PAGES + 1):
                result = await self.search(query, sort="updated", order="desc", page=str(page))
                items = (result or {}).get("items") or []
                found.extend(items)
                if len(items) < PAGE_SIZE or (items[-1].get("updated_at") or "") < since:
                    break

        await asyncio.gather(*(one(query) for query in QUERIES))
        recent = [item for item in found if (item.get("updated_at") or "") >= since]
        self.log.add(f"Recent sweep: {len(recent)} results updated since {since[:10]}, from {len(QUERIES)} searches.")
        return recent

    async def crawl(self) -> list[dict[str, Any]]:
        """The next pages of the deep crawl, shared out across the searches."""
        found: list[dict[str, Any]] = []
        budget = DEEP_PAGES
        order = QUERIES[self.state.turn % len(QUERIES):] + QUERIES[:self.state.turn % len(QUERIES)]
        self.state.turn = (self.state.turn + 1) % len(QUERIES)
        # Round robin: one page per search per round, until the budget is spent.
        active = [query for query in order if not self.state.cursors.setdefault(query, Cursor()).resting()]
        while budget > 0 and active:
            for query in list(active):
                if budget <= 0:
                    break
                cursor = self.state.cursors.setdefault(query, Cursor())
                scoped = query
                if cursor.slices:
                    scoped = f"{query} created:{cursor.slices[cursor.slice]}"
                result = await self.search(scoped, sort="stars", order="desc", page=str(cursor.page))
                budget -= 1
                if result is None:
                    active.remove(query)  # Try the same page again next run.
                    continue
                items = result.get("items") or []
                total = int(result.get("total_count") or 0)
                found.extend(items)
                if total > SEARCH_LIMIT and not cursor.slices:
                    # Too many to page through: split by creation date and start over inside the first range.
                    cursor.slices = await self.slices(query)
                    cursor.slice, cursor.page = 0, 1
                    self.log.add(f"Split “{query}” ({total:,} results) into {len(cursor.slices)} date ranges.")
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
                    self.log.add(f"Finished a full pass of “{query}” (pass {cursor.passes}).")
        self.log.add(f"Deep crawl: {len(found)} results from {DEEP_PAGES - budget} pages.")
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
            decided = any(label in ("Public with a detected language", "A fork with its own changes") and outcome is False
                          for label, outcome, _ in quick.steps)
            if decided or PROJECT.search(repo.get("description") or ""):
                self.reject(repo, short_reason(quick.steps))
            else:
                unsure.append(repo)
        if unsure:
            readmes = await self.github.readmes([repo["full_name"] for repo in unsure])
            self.log.add(f"Read {len(unsure)} READMEs to decide the rest.")
            for repo in unsure:
                found = detect(repo, readmes.get(repo["full_name"], ""))
                if found.accepted:
                    passed.append(repo)
                else:
                    self.reject(repo, short_reason(found.steps))
        return passed

    def reject(self, repo: dict[str, Any], reason: str) -> None:
        self.seen.remember(repo, reason)
        self.outcome.reasons[reason.split(":", 1)[0]] += 1
        if sum(self.outcome.reasons.values()) <= 150:
            self.log.add(f"Left out {repo['full_name']}: {reason}", "detail")

    # -- Running -------------------------------------------------------------------------------------

    async def run(self) -> Outcome:
        started = now()
        self.seen.forget(set(self.catalog.libraries) & set(self.seen.known))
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
        self.log.add(
            f"{len(candidates)} to judge; skipped {known} already in the catalog and "
            f"{unchanged} left out before and unchanged since."
        )
        passed = await self.judge(list(candidates.values()))
        # Only repositories that pass are read in full.
        results = await asyncio.gather(*(self.github.inspect(repo) for repo in passed), return_exceptions=True)
        for repo, result in zip(passed, results):
            if isinstance(result, Library):
                result.discovered_at = now()
                self.catalog.libraries[result.id] = result
                self.outcome.added.append(result.repository)
                kind = f"add-on for {', '.join(result.parents)}" if result.parents else "library"
                self.log.add(f"Added {result.repository} ({kind}, found through {result.evidence}).", "good")
            elif result is None:
                self.reject(repo, "Left out on full inspection")
            else:
                self.outcome.failed += 1
                self.log.add(f"Could not check {repo['full_name']}: {result}", "warn")
        if self.outcome.reasons:
            plain = {"Public with a detected language": "private or with no detected language",
                     "A fork with its own changes": "forks nobody changed or starred",
                     "Description": "not a library by their description", "No rule matched": "matched no rule",
                     "Left out on full inspection": "left out after a full read"}
            summary = ", ".join(f"{count} {plain.get(reason, reason.lower())}" for reason, count in self.outcome.reasons.most_common())
            self.log.add(f"Left out {sum(self.outcome.reasons.values())}: {summary}.")
        self.seen.save()
        self.state.swept = started
        save_state(self.state)
        # The deep crawl's position, for the About page.
        self.catalog.discovery_page = max((cursor.page for cursor in self.state.cursors.values()), default=1)
        return self.outcome


def describe_state() -> list[dict[str, Any]]:
    """Each search's place in the deep crawl, for the owner's Updates page."""
    state = load_state()
    rows = []
    for query in QUERIES:
        cursor = state.cursors.get(query, Cursor())
        where = f"page {cursor.page}"
        if cursor.slices:
            where = f"date range {cursor.slice + 1} of {len(cursor.slices)} ({cursor.slices[cursor.slice]}), " + where
        if cursor.resting():
            where = f"read to the end; starts again after {(datetime.fromisoformat(cursor.finished) + REST).date().isoformat()}"
        rows.append({"query": query, "where": where, "passes": cursor.passes})
    return rows


def state_json() -> str:
    return json.dumps(msgspec.to_builtins(load_state()))
