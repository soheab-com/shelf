"""Health indicators: is a library still alive, is it worth using, and will it keep getting updates.

Everything here is derived from data the catalog already keeps (repository metadata, the GraphQL
pulse numbers and the daily star counts), so assessing the whole catalog costs no GitHub requests.
"""

from __future__ import annotations

import math
import re
from datetime import UTC, date, datetime, timedelta
from statistics import median
from typing import Any

from shelf.catalog.detection import BOT_AUTHOR, is_branch_merge

# Discord made message content a privileged intent on 1 September 2022; a wrapper untouched since
# then predates most of today's API (application commands only became common around the same time).
MESSAGE_CONTENT_CHANGE = "2022-09-01"
STAR_TREND_DAYS = 14
# Commits in a repository's first two weeks (or a fork's first two weeks) are setting it up: the
# initial import, a renamed README. They say nothing about whether anyone keeps it going.
SETUP_DAYS = 14
# Bump when the rules change enough to move scores, so Health history can say why they moved.
HEALTH_MODEL = 2
MODEL_CHANGES = {
    2: "Shelf changed how Health is measured: commits from a repository's first two weeks, a fork's "
    "copies of the original's work and one-off bursts no longer count as ongoing maintenance.",
}
# A trend needs a few stars behind it; one new star on a tiny repository isn't "gaining interest".
TREND_MIN_STARS = 5

STATUSES = {
    "active": ("Active", "good", "Maintenance activity is frequent."),
    "maintained": ("Maintained", "good", "Still gets occasional updates."),
    "sporadic": ("Occasional", "warn", "Only one short burst of updates in the past year."),
    "new": ("Just created", "warn", "Nothing has changed since its first two weeks."),
    "slowing": ("Slowing down", "warn", "No maintenance activity for months."),
    "dormant": ("Dormant", "bad", "No maintenance activity for over a year."),
    "abandoned": ("Abandoned", "bad", "No maintenance activity for over two years."),
    "archived": ("Archived", "bad", "Read-only on GitHub."),
    "copy": ("Copy", "bad", "No changes of its own: everything here is also in the original."),
}
VERDICTS = {
    "recommended": ("Recommended", "good"),
    "solid": ("Solid choice", "good"),
    "care": ("Use with care", "warn"),
    "avoid": ("Avoid for new projects", "bad"),
    "dead": ("Don't start with it", "bad"),
    "new": ("Promising, but new", "warn"),
}
WEIGHTS = {
    "recency": 0.25,
    "development": 0.15,
    "people": 0.15,
    "adoption": 0.15,
    "releases": 0.10,
    "responsiveness": 0.10,
    "interest": 0.05,
    "basics": 0.05,
}
SIGNALS = {
    "views": ("Shelf page views", "activity"),
    "reviews": ("Community reviews", "star"),
    "recency": ("Last maintenance activity", "git-commit"),
    "development": ("Development pace", "activity"),
    "people": ("Contributors", "users"),
    "adoption": ("Adoption", "star"),
    "releases": ("Releases", "tag"),
    "responsiveness": ("Issue handling", "circle-dot"),
    "interest": ("Star trend", "trending-up"),
    "basics": ("License & docs", "shield-check"),
}
# The highest score each status allows, however good the other signals look.
STATUS_CAPS = {"archived": 15, "copy": 25, "abandoned": 30, "dormant": 50, "new": 45, "sporadic": 60}
HEALTH_FILTERS = {
    "healthy": "Healthy (score 60+)",
    "alive": "Active or maintained",
    "risky": "Slowing down, occasional, dormant or just created",
    "dead": "Abandoned, archived or copies",
}


def parse(stamp: str) -> datetime | None:
    if not stamp:
        return None
    try:
        value = datetime.fromisoformat(stamp.replace("Z", "+00:00"))
    except ValueError:
        return None
    return value if value.tzinfo else value.replace(tzinfo=UTC)


def days_since(stamp: str, now: datetime) -> float | None:
    value = parse(stamp)
    return max(0.0, (now - value).total_seconds() / 86_400) if value else None


def span(days: float) -> str:
    """A rough, readable duration: "3 days", "5 weeks", "8 months", "2 years"."""
    for size, unit in ((365, "year"), (30.4, "month"), (7, "week"), (1, "day")):
        if days >= size * (2 if unit != "day" else 1) or unit == "day":
            count = max(1, round(days / size))
            return f"{count} {unit}{'' if count == 1 else 's'}"
    return "today"


def ago(days: float) -> str:
    return "today" if days < 1 else span(days) + " ago"


def ramp(value: float, points: tuple[tuple[float, float], ...]) -> float:
    """Linear interpolation through (x, score) points; x ascending."""
    if value <= points[0][0]:
        return points[0][1]
    for (x1, y1), (x2, y2) in zip(points, points[1:]):
        if value <= x2:
            return y1 + (y2 - y1) * (value - x1) / (x2 - x1)
    return points[-1][1]


def log_score(value: float, full: float) -> float:
    return min(1.0, math.log10(1 + max(0.0, value)) / math.log10(1 + full))


def plural(count: int, word: str, many: str = "") -> str:
    return f"{count:,} {word if count == 1 else many or word + 's'}"


def star_trend(
    series: list[tuple[str, int]],
    stars: int,
    created_days: float | None,
    weeks: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Recent star change: GitHub's weekly star history when present, else the catalog's own daily
    counts, with lifetime pace as the fallback."""
    trend: dict[str, Any] = {
        "tracked_days": 0,
        "change": 0,
        "per_month": None,
        "points": "",
        "since": "",
        "source": "",
    }
    lifetime = stars / max(created_days / 365, 0.25) if created_days else None
    trend["lifetime_per_year"] = round(lifetime) if lifetime is not None else None
    weeks = [
        {"week": item[0], "total": item[1]} if isinstance(item, (list, tuple)) else item
        for item in weeks or []
    ]
    if weeks:
        # Rebuild the running total backwards from today's count, oldest week first.
        ordered = sorted(weeks, key=lambda item: item["week"])
        running, totals = stars, []
        for item in reversed(ordered):
            totals.append((item["week"], running))
            running -= item["total"]
        series = [(ordered[0]["week"], running), *reversed(totals)]
        trend["source"] = "github"
        days = (date.today() - date.fromisoformat(ordered[0]["week"])).days
        recent = sum(
            item["total"]
            for item in ordered
            if (date.today() - date.fromisoformat(item["week"])).days <= 91
        )
        trend["last_quarter"] = recent
        trend["weeks"] = len(ordered)
        trend.update(
            tracked_days=days,
            change=stars - running,
            since=ordered[0]["week"],
            per_month=round((stars - running) * 30 / max(days, 1), 1),
        )
        series = [(day, value) for day, value in series]
    elif series:
        first_day, first_stars = series[0]
        tracked = (date.today() - date.fromisoformat(first_day)).days
        trend.update(tracked_days=tracked, change=stars - first_stars, since=first_day)
        trend["source"] = "catalog"
        if tracked >= STAR_TREND_DAYS:
            trend["per_month"] = round((stars - first_stars) * 30 / tracked, 1)
    if len(series) >= 3:
        low = min(value for _, value in series)
        high = max(value for _, value in series)
        width, height = 120, 32
        start = date.fromisoformat(series[0][0]).toordinal()
        length = max(1, date.fromisoformat(series[-1][0]).toordinal() - start)
        trend["points"] = " ".join(
            f"{(date.fromisoformat(day).toordinal() - start) * width / length:.1f},"
            f"{height - 2 - ((value - low) / (high - low) * (height - 4) if high > low else (height - 4) / 2):.1f}"
            for day, value in series
        )
    return trend


def release_rhythm(
    row: dict[str, Any], pulse: dict[str, Any] | None, now: datetime
) -> dict[str, Any]:
    dates = sorted(
        {stamp[:10] for stamp in (pulse or {}).get("releases") or []}, reverse=True
    )
    if not dates and row.get("released"):
        dates = [row["released"][:10]]
    inherited = False
    if row.get("fork") and row.get("created"):
        # A fork's tags include the original's releases from before it was forked.
        own = [stamp for stamp in dates if stamp >= row["created"][:10]]
        inherited = len(own) < len(dates)
        dates = own
    last = days_since(dates[0], now) if dates else None
    gaps = [
        (date.fromisoformat(newer) - date.fromisoformat(older)).days
        for newer, older in zip(dates, dates[1:])
    ]
    gaps = [gap for gap in gaps if gap > 0]
    year = sum(1 for stamp in dates if (days_since(stamp, now) or 9e9) <= 365)
    return {
        "last_days": last,
        "count_year": year,
        "total": (pulse or {}).get("release_total") or len(dates),
        # Average spacing across the sampled releases, so a burst of quick patches doesn't read as a fast rhythm.
        "every": (date.fromisoformat(dates[0]) - date.fromisoformat(dates[-1])).days
        / (len(dates) - 1)
        if len(dates) >= 3
        else None,
        "versioned": bool(row.get("release")) and not (inherited and not dates),
        "inherited": inherited,
        "from": (pulse or {}).get("release_dates_from")
        or ("releases" if dates else ""),
    }


def maintenance_activity(
    row: dict[str, Any],
) -> tuple[list[datetime], list[dict[str, Any]]]:
    """Collect human commits and PR merges, keyed by SHA where GitHub supplies one."""
    pulse = row.get("pulse") or {}
    activity = dict(pulse.get("maintenance_commits") or [])
    pulls = {pull["number"]: pull for pull in row.get("recent_pulls") or []}
    commits = row.get("recent_commits") or (
        [row["latest_commit"]] if row.get("latest_commit") else []
    )
    human_commits = []
    for commit in commits:
        message = commit.get("message") or ""
        if commit.get("bot") or BOT_AUTHOR.search(
            commit.get("login") or commit.get("author") or ""
        ):
            continue
        if commit.get("branch_merge") or is_branch_merge(message):
            continue
        match = re.match(r"merge pull request #(\d+)", message, re.I)
        pull = pulls.get(int(match[1])) if match else None
        if (
            pull
            and BOT_AUTHOR.search(pull.get("author") or "")
            and not pull.get("human_merge")
        ):
            activity.pop(commit.get("sha"), None)
            continue
        if stamp := commit.get("date"):
            activity[commit["sha"]] = stamp
        human_commits.append(commit)
    for pull in pulls.values():
        if not (merged_at := pull.get("merged_at")):
            continue
        sha = pull.get("merge_sha")
        if sha:
            activity.pop(sha, None)
        if pull.get("human_merge") and pull.get("base_branch") == row.get(
            "default_branch"
        ):
            activity[sha or f"pull/{pull['number']}"] = merged_at
    return [
        stamp for value in activity.values() if (stamp := parse(value))
    ], human_commits


def own_activity(
    activity: list[datetime], created: datetime | None, fork: bool
) -> tuple[list[datetime], list[datetime]]:
    """Split activity into (development, upkeep). A fork's history includes the original's commits
    from before it was forked, which aren't the fork's work. Upkeep leaves out the setup weeks."""
    if created and fork:
        activity = [stamp for stamp in activity if stamp >= created]
    if not created:
        return activity, activity
    settled = created + timedelta(days=SETUP_DAYS)
    return activity, [stamp for stamp in activity if stamp > settled]


def typical_gap(activity: list[datetime]) -> float | None:
    """Median days between active days: one long pause or a busy afternoon doesn't skew it."""
    days = sorted({stamp.date() for stamp in activity})
    gaps = [(newer - older).days for older, newer in zip(days, days[1:])]
    return float(median(gaps)) if len(gaps) >= 2 else None


def assess(
    row: dict[str, Any],
    *,
    now: datetime,
    stars: list[tuple[str, int]] | None = None,
    upstream: dict[str, Any] | None = None,
    host: dict[str, Any] | None = None,
    rank: tuple[int, int] | None = None,
    views: int = 0,
    reviews: tuple[int, float] | None = None,
) -> dict[str, Any]:
    """Score one catalog row (a `display()` dict). `upstream` is the fork's parent row, `host` the
    add-on's library row (both already assessed when given) and `rank` its (position, out of) among
    comparable originals by stars."""
    pulse = row.get("pulse")
    sampled, human_commits = maintenance_activity(row)
    own_commits = row.get("fork_commits") if row.get("fork") else None
    if own_commits is not None:
        # GitHub listed the fork's own commits: everything else in its history is the original's.
        sampled = [stamp for _, value, _ in own_commits if (stamp := parse(value))]
    created = parse(row.get("created") or "")
    activity, upkeep = own_activity(sampled, created, bool(row.get("fork")))
    if row.get("fork") and row.get("fork_ahead") == 0:
        # GitHub says the fork has no commits its parent lacks: anything here came from the parent.
        activity = upkeep = []
    last_activity = max(upkeep, default=None)
    if last_activity:
        quiet = max(0.0, (now - last_activity).total_seconds() / 86_400)
    elif activity and created:
        # Only setup commits: the repository has been left alone since its first two weeks.
        quiet = max(0.0, (now - created).total_seconds() / 86_400 - SETUP_DAYS)
    else:
        quiet = 9e9
    age = days_since(row.get("created") or "", now)
    wrapper = not row.get("parents")
    kind = "fork" if row.get("fork") else "add-on" if not wrapper else "library"
    year_ago, quarter_ago = now - timedelta(days=365), now - timedelta(days=90)
    weeks_quarter = len({stamp.isocalendar()[:2] for stamp in upkeep if stamp >= quarter_ago})
    weeks_year = len({stamp.isocalendar()[:2] for stamp in activity if stamp >= year_ago})
    months_year = len({(stamp.year, stamp.month) for stamp in upkeep if stamp >= year_ago})
    gap = typical_gap([stamp for stamp in activity if stamp >= year_ago])

    commits_year = sum(
        (now - stamp).total_seconds() <= 365 * 86_400 for stamp in activity
    )
    commits_quarter = sum(
        (now - stamp).total_seconds() <= 90 * 86_400 for stamp in activity
    )
    if pulse:
        people, top_share, bot_share = (
            pulse["committers_year"],
            pulse["top_committer_share"],
            pulse["bot_share"],
        )
        recent_people, core = pulse.get("committers_quarter"), pulse.get("core_team")
    else:

        def contributors_since(days: int) -> list[str]:
            return [
                name
                for item in human_commits
                if (name := item.get("login") or item.get("author"))
                and (elapsed := days_since(item.get("date") or "", now)) is not None
                and elapsed <= days
            ]

        humans = contributors_since(365)
        people = len(set(humans))
        top_share = (
            max((humans.count(name) for name in set(humans)), default=0) / len(humans)
            if humans
            else 0.0
        )
        bot_share = 0.0
        recent_people = len(set(contributors_since(90)))
        core = None

    if own_commits is not None:
        # The pulse counts everyone in the fork's history, original included; count the fork's own.
        def own_people(days: int) -> list[str]:
            return [login or "?" for _, value, login in own_commits
                    if (stamp := parse(value)) and (now - stamp).days <= days]
        yearly = own_people(365)
        people = len(set(yearly))
        top_share = max((yearly.count(name) for name in set(yearly)), default=0) / len(yearly) if yearly else 0.0
        recent_people, core, bot_share = len(set(own_people(90))), None, 0.0

    if row.get("archived"):
        status = "archived"
    elif row.get("fork") and row.get("fork_ahead") == 0:
        status = "copy"
    elif not upkeep and age is not None and age <= 120:
        status = "new"
    elif quiet <= 45 and weeks_quarter >= 3:
        status = "active"
    elif quiet <= 180 and months_year >= 2:
        status = "maintained"
    elif quiet <= 180:
        status = "sporadic"
    elif quiet <= 365:
        status = "slowing"
    elif quiet <= 730:
        status = "dormant"
    else:
        status = "abandoned"
    is_new = age is not None and age <= 120

    releases = release_rhythm(row, pulse, now)
    trend = star_trend(stars or [], row["stars"], age, row.get("star_weeks"))
    open_issues = row.get("open_issue_count")
    closed_issues = (pulse or {}).get("closed_issues")
    merged = (pulse or {}).get("merged_pulls")
    rejected = (pulse or {}).get("closed_pulls")
    open_pulls = row.get("open_pull_count")

    # --- Signals, each 0..1 -------------------------------------------------------------------
    scores: dict[str, float] = {}
    details: dict[str, str] = {}

    scores["recency"] = ramp(
        quiet,
        ((7, 1), (45, 0.9), (90, 0.75), (180, 0.55), (365, 0.3), (730, 0.1), (1460, 0)),
    )
    details["recency"] = (
        f"Last maintenance activity {ago(quiet)}"
        if last_activity
        else "No updates since its first two weeks"
        if activity
        else "No maintenance activity found in the available history"
    )

    # Commit counts reward one busy afternoon; active weeks reward steady work. Use both.
    scores["development"] = log_score(commits_year, 150) * 0.4 + log_score(weeks_year, 40) * 0.6
    if commits_year and commits_quarter * 4 >= commits_year * 1.3 and commits_year >= 8:
        pace = ", speeding up"
    elif commits_year >= 8 and commits_quarter * 4 <= commits_year * 0.5:
        pace = ", slowing down"
    else:
        pace = ""
    rhythm = f", about every {span(gap)}" if gap else ""
    details["development"] = (
        f"{commits_year:,} in the past year across {plural(weeks_year, 'week')}{rhythm}, "
        f"{commits_quarter:,} in the last 3 months{pace}. "
        "Counts non-bot commits and pull requests with human involvement from the available history."
        + (" Commits from before the fork was made aren't counted." if row.get("fork") and len(activity) < len(sampled) else "")
    )

    # Breadth (how many people) and depth (how many carry the work) both count, and so does who's around now.
    breadth = ramp(people, ((0, 0), (1, 0.35), (2, 0.6), (3, 0.75), (5, 0.9), (8, 1)))
    depth = ramp(
        core if core is not None else (1 if top_share >= 0.85 else min(people, 3)),
        ((0, 0), (1, 0.3), (2, 0.65), (3, 0.85), (5, 1)),
    )
    current = ramp(recent_people or 0, ((0, 0), (1, 0.4), (2, 0.7), (4, 1)))
    scores["people"] = breadth * 0.4 + depth * 0.4 + current * 0.2
    team = []
    if people:
        team.append(f"{plural(people, 'person', 'people')} committed in the past year")
        if recent_people is not None:
            team.append(f"{recent_people} in the last 3 months")
        if core is not None and people >= 2:
            team.append(f"{plural(core, 'person', 'people')} made 80% of the commits")
        elif people >= 2 and top_share >= 0.6:
            team.append(f"{round(top_share * 100)}% of commits by one person")
    details["people"] = "; ".join(team) or "Nobody committed in the past year"
    contributors = details["people"]

    forks = row.get("fork_count") or 0
    scores["adoption"] = min(
        1.0, log_score(row["stars"], 20_000) * 0.85 + log_score(forks, 3_000) * 0.15
    )
    details["adoption"] = f"{plural(row['stars'], 'star')}, {plural(forks, 'fork')}"
    star_rank = ""
    if rank and rank[1] > 1:
        if row.get("parents"):
            group = f"add-ons for {row['parents'][0]}"
        elif row.get("language"):
            group = f"{row['language']} libraries"
        else:
            group = "libraries with no listed language"
        star_rank = f"#{rank[0]} of {rank[1]} {group} by GitHub stars"
        details["adoption"] += f"; {star_rank}"

    if releases["last_days"] is None:
        scores["releases"] = 0.35 if releases["versioned"] else 0.15
        details["releases"] = (
            "No releases since the fork was made; earlier ones belong to the original"
            if releases["inherited"]
            else "No dated releases, version tags or changelog entries"
        )
    else:
        scores["releases"] = ramp(
            releases["last_days"],
            ((30, 1), (90, 0.85), (180, 0.7), (365, 0.45), (730, 0.2), (1460, 0.05)),
        )
        scores["releases"] = min(
            1.0, scores["releases"] + min(0.15, releases["count_year"] * 0.03)
        )
        details["releases"] = (
            f"Last release {ago(releases['last_days'])}"
            + (
                f", {plural(releases['count_year'], 'release')} in the past year"
                if releases["count_year"] > 1
                else ""
            )
            + (
                f", usually every {span(releases['every'])}"
                if releases["every"]
                else ""
            )
            + {"tags": " (version tags)", "changelog": " (changelog)"}.get(
                releases["from"], ""
            )
        )

    issue_ratio = (
        closed_issues / (closed_issues + open_issues)
        if closed_issues is not None
        and open_issues is not None
        and closed_issues + open_issues >= 5
        else None
    )
    handled = (merged or 0) + (rejected or 0)
    pull_ratio = (
        handled / (handled + open_pulls)
        if merged is not None and open_pulls is not None and handled + open_pulls >= 5
        else None
    )
    ratios = [value for value in (issue_ratio, pull_ratio) if value is not None]
    scores["responsiveness"] = sum(ratios) / len(ratios) if ratios else 0.5
    if (
        quiet > 365
    ):  # A high lifetime ratio says little about whether anyone answers now.
        scores["responsiveness"] *= 0.5
    bits = []
    if issue_ratio is not None:
        bits.append(
            f"{round(issue_ratio * 100)}% of issues closed ({open_issues:,} open)"
        )
    if pull_ratio is not None:
        bits.append(
            f"{round(pull_ratio * 100)}% of pull requests handled ({open_pulls:,} open)"
        )
    details["responsiveness"] = "; ".join(bits) or "Too few issues to judge"

    if trend["per_month"] is not None and abs(trend["change"]) < TREND_MIN_STARS:
        scores["interest"] = 0.3
        details["interest"] = f"{plural(trend['change'], 'new star')} over the last {span(trend['tracked_days'])}: too few to show a trend"
    elif trend["per_month"] is not None:
        monthly = trend["per_month"]
        expected = (trend["lifetime_per_year"] or 0) / 12
        scores["interest"] = min(
            1.0,
            log_score(max(0.0, monthly), 150) * 0.7
            + (0.3 if expected and monthly >= expected else 0.1),
        )
        details["interest"] = (
            f"{monthly:+,.1f} stars a month over the last {span(trend['tracked_days'])}"
            + (
                f" ({plural(trend['last_quarter'], 'new star')} in the last 3 months)"
                if trend.get("last_quarter") is not None
                else ""
            )
        )
    else:
        yearly = trend["lifetime_per_year"] or 0
        scores["interest"] = log_score(yearly, 1500) * (0.6 if quiet > 365 else 1.0)
        details["interest"] = (
            f"About {plural(round(yearly), 'star')} a year on average"
            + (f"; tracked daily since {trend['since']}" if trend["since"] else "")
        )

    scores["basics"] = (
        (0.5 if row.get("license") else 0)
        + (0.3 if row.get("documentation") else 0)
        + (0.2 if row.get("changelog") or row.get("release") else 0)
    )
    details["basics"] = ", ".join(
        filter(
            None,
            (
                f"{row['license']} license" if row.get("license") else "No license",
                "documentation linked"
                if row.get("documentation")
                else "no documentation link",
                "changelog" if row.get("changelog") else "",
            ),
        )
    )

    if is_new:  # Too young for stars, releases or issue history to mean much; judge it on upkeep.
        for key in ("adoption", "releases", "responsiveness", "interest"):
            scores[key] = max(scores[key], 0.5)
    extra_weights: dict[str, float] = {}
    if views >= 5:
        extra_weights["views"] = 0.02
        scores["views"] = log_score(views, 100)
        details["views"] = f"{plural(views, 'Shelf page view')} in the past 30 days"
    if reviews:
        count, average = reviews
        extra_weights["reviews"] = min(count, 5) * 0.01
        scores["reviews"] = average / 5
        details["reviews"] = f"{average:.1f} / 5 from {plural(count, 'review')}"
    base_share = 1 - sum(extra_weights.values())
    weights = {key: weight * base_share for key, weight in WEIGHTS.items()} | extra_weights
    score = sum(weights[key] * scores[key] for key in weights) * 100
    score = round(min(score, STATUS_CAPS.get(status, 100)))

    # --- Verdict -------------------------------------------------------------------------------
    if status in ("archived", "copy"):
        verdict = "dead"
    elif is_new and status in ("active", "maintained"):
        verdict = "new"
    elif score >= 72 and status in ("active", "maintained"):
        verdict = "recommended"
    elif score >= 55 and status in ("active", "maintained"):
        verdict = "solid"
    elif score >= 35 and status in ("active", "maintained", "slowing", "sporadic", "new"):
        verdict = "care"
    else:
        verdict = "avoid"

    # --- Outlook: will there be updates? -----------------------------------------------------------
    if status == "archived":
        outlook, outlook_tone = (
            "No more updates. The owner made the repository read-only.",
            "bad",
        )
    elif status == "copy":
        outlook, outlook_tone = (
            "Follow the original for updates. This copy only gets them when someone syncs it.",
            "bad",
        )
    elif status in ("abandoned", "dormant"):
        outlook, outlook_tone = (
            "Updates are unlikely. No maintenance activity was found in the past year.",
            "bad",
        )
    elif status == "new":
        outlook, outlook_tone = (
            "Too early to tell. Nothing has changed since it was set up.",
            "warn",
        )
    elif status == "sporadic":
        outlook, outlook_tone = (
            "Updates are uncertain. Changes have come in one short burst this year.",
            "warn",
        )
    elif (
        releases["every"]
        and releases["last_days"] is not None
        and releases["last_days"] <= max(releases["every"] * 2, releases["every"] + 30)
        and releases["last_days"] <= 365
    ):
        remaining = releases["every"] - releases["last_days"]
        when = "soon" if remaining <= 7 else f"in about {span(remaining)}"
        if remaining < -7:
            when = "any time now: it's a little later than usual"
        outlook = f"Regular releases: about every {span(releases['every'])}. The next one is likely {when}."
        outlook_tone = "good"
    elif (
        releases["every"]
        and releases["last_days"] is not None
        and releases["last_days"] <= 730
    ):
        outlook = (
            f"Releases used to come about every {span(releases['every'])}, but the last was {ago(releases['last_days'])}."
            + (
                " Maintenance continues, so a release may still come."
                if commits_quarter
                else ""
            )
        )
        outlook_tone = "warn"
    elif status == "active":
        outlook, outlook_tone = (
            "Updates are very likely: maintenance activity is frequent.",
            "good",
        )
    elif status == "maintained":
        outlook, outlook_tone = (
            "Occasional updates are likely, mostly fixes.",
            "good" if commits_quarter else "warn",
        )
    else:
        outlook, outlook_tone = (
            "Updates are uncertain. Activity has dropped off.",
            "warn",
        )

    # --- Why use it / why not ------------------------------------------------------------------
    # Only compare with the original while GitHub still links the fork to it and could compare them.
    connected = kind == "fork" and upstream is not None and row.get("fork_ahead") is not None
    ahead, behind = row.get("fork_ahead") or 0, row.get("fork_behind") or 0
    original_alive = connected and upstream["health"]["status"] in ("active", "maintained")
    pros: list[str] = []
    cons: list[str] = []
    activity_reason = ""
    if status == "active":
        activity_reason = f"Actively developed: {plural(commits_quarter, 'update')} in the last 3 months."
    elif status == "maintained" and commits_year:
        activity_reason = (
            f"Still maintained: {plural(commits_year, 'update')} in the past year, "
            f"spread over {months_year} months."
        )
    if activity_reason:
        pros.append(activity_reason)
    if people >= 3 and (core or 2) >= 2:
        pros.append(
            f"Not a one-person project: {people} people committed in the past year"
            + (f", and {core} share most of the work." if core and core >= 2 else ".")
        )
    if recent_people and recent_people >= 4:
        pros.append(
            f"A busy team right now: {recent_people} people committed in the last 3 months."
        )
    alive = status in ("active", "maintained", "slowing")
    if rank and rank[0] <= 3 and rank[1] >= 3 and row["stars"] >= 50:
        pros.append(
            f"One of the most popular choices: {star_rank}."
            if alive
            else f"Was popular ({star_rank}), so old answers and examples are easy to find."
        )
    elif row["stars"] >= 1000:
        pros.append(
            f"Widely used: {plural(row['stars'], 'star')} on GitHub."
            if alive
            else f"Was widely used: {plural(row['stars'], 'star')} on GitHub."
        )
    if releases["count_year"] >= 4:
        pros.append(f"Ships often: {releases['count_year']} releases in the past year.")
    if (
        issue_ratio is not None
        and issue_ratio >= 0.85
        and (closed_issues or 0) >= 20
        and quiet <= 365
    ):
        pros.append(f"Issues get handled: {round(issue_ratio * 100)}% are closed.")
    if age and age >= 3 * 365 and status in ("active", "maintained"):
        pros.append(f"Battle-tested: {span(age)} old and still updated.")
    if row.get("documentation"):
        pros.append("Has documentation.")
    if (
        trend["per_month"]
        and trend["per_month"] > 0
        and trend["change"] >= TREND_MIN_STARS
        and trend["lifetime_per_year"]
        and trend["per_month"] * 12 > trend["lifetime_per_year"] * 1.2
    ):
        pros.append(
            f"Gaining interest: {trend['per_month']:+,.1f} stars a month, faster than its average."
        )
    if (
        connected
        and ahead >= 5
        and upstream["health"]["status"] not in ("active", "maintained")
    ):
        pros.insert(
            1 if activity_reason else 0,
            f"{plural(ahead, 'commit')} ahead of {upstream['name']}, which is {upstream['health']['status_label'].lower()}.",
        )
    if (
        kind == "fork"
        and upstream
        and upstream["health"]["status"] in ("archived", "abandoned", "dormant")
        and status in ("active", "maintained")
    ):
        pros.append(
            f"Keeps {upstream['name']} going: the original is {upstream['health']['status_label'].lower()}."
        )

    if status == "archived":
        cons.append(
            "Archived: read-only, so bugs and Discord API changes won't be fixed."
        )
    elif quiet > 180 and quiet < 9e9:
        cons.append(f"No maintenance activity for {span(quiet)}.")
    if (
        wrapper
        and kind != "add-on"
        and quiet < 9e9
        and last_activity
        and last_activity.date().isoformat() < MESSAGE_CONTENT_CHANGE
    ):
        cons.append(
            "Last changed before Discord's September 2022 API changes (privileged message content), so newer features are likely missing."
        )
    if people == 1 and commits_year >= 5:
        cons.append("One-person project: if the maintainer stops, so does the library.")
    elif core == 1 and people >= 3 and commits_year >= 10:
        cons.append(
            f"{people} people committed in the past year, but one of them made most of the commits."
        )
    elif people >= 3 and recent_people == 0 and status != "archived":
        cons.append(
            f"{people} people committed in the past year, but nobody in the last 3 months."
        )
    elif people >= 2 and top_share >= 0.85 and commits_year >= 10:
        cons.append(
            f"Relies on one person: {round(top_share * 100)}% of the past year's commits are theirs."
        )
    if bot_share >= 0.5 and (pulse or {}).get("commits_year", 0) >= 4:
        cons.append(
            f"Mostly bot commits lately ({round(bot_share * 100)}%), such as dependency updates."
        )
    if not row.get("license"):
        cons.append("No license, so you have no clear right to use or change the code.")
    if not row.get("release") and releases["last_days"] is None:
        cons.append("No releases or version tags: you'd have to pin a commit.")
    elif releases["last_days"] and releases["last_days"] > 365 and commits_year >= 3:
        cons.append(
            f"Last release was {ago(releases['last_days'])}; newer commits aren't released yet."
        )
    if issue_ratio is not None and issue_ratio < 0.5 and (open_issues or 0) >= 15:
        cons.append(
            f"Issues pile up: {open_issues:,} open, only {round(issue_ratio * 100)}% closed."
        )
    if row["stars"] < 10 and not is_new:
        cons.append(
            f"Few users: {plural(row['stars'], 'star')}, so you may hit untested bugs alone."
        )
    if kind == "fork" and row.get("fork_ahead") == 0:
        cons.append(
            "A copy with no changes of its own"
            + (f", {plural(behind, 'commit')} behind the original" if behind else "")
            + (f". {upstream['name']} is still {upstream['health']['status_label'].lower()}: use that instead." if original_alive else ".")
        )
    elif original_alive and behind >= 20:
        cons.append(
            f"{plural(behind, 'commit')} behind {upstream['name']}, which is still "
            f"{upstream['health']['status_label'].lower()}: you'd miss its newer fixes. Consider using {upstream['name']}."
        )
    if status == "new":
        cons.append(f"Created {ago(age or 0)} and not changed since its first two weeks.")
    elif is_new:
        cons.append(f"Very new (created {ago(age or 0)}): expect breaking changes.")
    if status == "sporadic":
        cons.append("Updates came in one short burst, with quiet months on either side.")
    if (
        connected
        and row.get("fork_ahead")
        and behind < 20
        and upstream["health"]["score"] > score + 10
        and upstream["health"]["status"] in ("active", "maintained")
    ):
        cons.append(
            f"The original, {upstream['name']}, is healthier. Use it unless you need this fork's changes."
        )
    if (
        kind == "add-on"
        and host
        and host["health"]["status"] in ("archived", "abandoned")
    ):
        cons.append(
            f"Built for {host['name']}, which is {host['health']['status_label'].lower()}."
        )

    source = {"tags": " (from version tags)", "changelog": " (from the changelog)"}.get(
        releases["from"], ""
    )
    if releases["count_year"] >= 2 and releases["every"]:
        frequency = f"{plural(releases['count_year'], 'release')} in the past year, about one every {span(releases['every'])}"
    elif releases["last_days"] is not None:
        frequency = f"{plural(releases['count_year'], 'release')} in the past year; last one {ago(releases['last_days'])}"
    else:
        frequency = "No dated releases, version tags or changelog entries found"
    measured = []
    measured.append(
        f"{plural(commits_year, 'update')} in the past year"
        if commits_year
        else "no maintenance activity found in the past year"
    )
    if releases["count_year"]:
        measured.append(plural(releases["count_year"], "release") + " in that year")
    if trend["source"] == "github":
        measured.append(f"{trend['weeks']} weeks of star history")
    elif trend["tracked_days"]:
        measured.append(f"{trend['tracked_days']} days of star counts")
    else:
        measured.append(plural(row["stars"], "star"))
    if age is not None:
        measured.append(
            f"{span(age)} of history" if not is_new else f"only {span(age)} of history"
        )
    conclusion = {
        "recommended": "we'd recommend it",
        "solid": "we think it's a solid choice",
        "care": "we'd use it with care",
        "avoid": "we'd avoid it for new projects",
        "dead": "we wouldn't start with it",
        "new": "it looks promising, but it's new",
    }[verdict]
    basis = (
        "Based on "
        + ", ".join(measured[:-1])
        + " and "
        + measured[-1]
        + f", {conclusion}."
    )
    frequency += source if releases["last_days"] is not None else ""
    status_label, status_tone, status_hint = STATUSES[status]
    if status == "abandoned" and not last_activity:
        status_hint = details["recency"]
    verdict_label, verdict_tone = VERDICTS[verdict]
    return {
        "score": score,
        "status": status,
        "status_label": status_label,
        "status_tone": status_tone,
        "status_hint": status_hint,
        "new": is_new,
        "verdict": verdict,
        "verdict_label": verdict_label,
        "verdict_tone": verdict_tone,
        "release_count": releases["count_year"],
        "contributor_count": people,
        "outlook": outlook,
        "outlook_tone": outlook_tone,
        "basis": basis,
        "contributors": contributors,
        "release_frequency": frequency,
        "age": span(age) if age is not None else "",
        "summary": summary(row, kind, status, verdict, people, releases, quiet),
        "star_rank": star_rank,
        "activity_reason": activity_reason,
        "last_activity": max(activity).date().isoformat() if activity else "",
        "typical_gap": span(gap) if gap else "",
        "updates_90d": commits_quarter,
        "updates_365d": commits_year,
        "pros": pros[:6],
        "cons": cons[:6],
        "trend": trend,
        "kind": kind,
        "measured": bool(pulse),
        "checked": (pulse or {}).get("checked") or row.get("checked") or "",
        "tone": "good" if score >= 60 else "warn" if score >= 35 else "bad",
        "signals": [
            {
                "key": key,
                "label": SIGNALS[key][0],
                "icon": SIGNALS[key][1],
                "score": round(scores[key] * 100),
                "score_value": round(scores[key] * 100, 2),
                "weight": round(weights[key] * 100),
                "detail": details[key],
            }
            for key in weights
        ],
        "alternatives": [],
    }


def summary(
    row: dict[str, Any],
    kind: str,
    status: str,
    verdict: str,
    people: int,
    releases: dict[str, Any],
    quiet: float,
) -> str:
    who = (
        "a team"
        if people >= 3
        else "two people"
        if people == 2
        else "one person"
        if people == 1
        else "nobody recently"
    )
    if status == "archived":
        return f"This {kind} is archived. Existing code keeps running until Discord changes something, but nothing will be fixed."
    if status == "copy":
        return "This fork has no changes of its own. Everything in it is also in the original, so use that instead."
    if status == "new":
        return f"This {kind} was set up recently and hasn't changed since. Too early to judge."
    if status == "sporadic":
        return f"This {kind} had one short burst of updates this year and has been quiet otherwise."
    if status in ("abandoned", "dormant"):
        if quiet >= 9e9:
            return f"No maintenance activity was found in the available history for this {kind}."
        return f"This {kind} shows no maintenance activity for {span(quiet)}. Fine to read for ideas; risky to build on."
    rhythm = ""
    if releases["every"] and releases["last_days"] is not None:
        gap = releases["every"]
        last = releases["last_days"]
        if last > max(gap * 2, gap + 30):
            rhythm = f". The last release was {ago(last)}"
        elif last <= 365:
            rhythm = f", releasing about every {span(gap)}"
    if verdict == "new":
        return f"New and actively worked on by {who}. Too young to judge how long it will last."
    if verdict == "recommended":
        return f"Maintained by {who}{rhythm}."
    if verdict == "solid":
        return f"Maintained by {who}{rhythm}. A reasonable pick."
    return f"Still alive, maintained by {who}, but check the caveats before depending on it."


def assess_catalog(
    rows: list[dict[str, Any]],
    stars: dict[int, list[tuple[str, int]]],
    now: datetime | None = None,
    *,
    views: dict[int, int] | None = None,
    reviews: dict[int, tuple[int, float]] | None = None,
) -> None:
    """Attach `row["health"]` to every row in place. Originals go first so forks and add-ons can
    compare themselves with their upstream or library."""
    now = now or datetime.now(UTC)
    views = views or {}
    reviews = reviews or {}
    by_repository = {row["repository"].casefold(): row for row in rows}
    groups: dict[tuple[str, str], list[dict[str, Any]]] = {}
    for row in rows:
        if not row.get("fork"):
            key = (
                ("addon", row["parents"][0].casefold())
                if row.get("parents")
                else ("lang", row.get("language") or "")
            )
            groups.setdefault(key, []).append(row)
    ranks: dict[int, tuple[int, int]] = {}
    for members in groups.values():
        members.sort(key=lambda item: item["stars"], reverse=True)
        for position, member in enumerate(members, 1):
            ranks[member["id"]] = (position, len(members))
    ordered = sorted(
        rows, key=lambda row: (bool(row.get("fork")), bool(row.get("parents")))
    )
    for row in ordered:
        upstream = (
            by_repository.get(
                (row.get("fork_parent") or row.get("fork_source") or "").casefold()
            )
            if row.get("fork")
            else None
        )
        host = (
            by_repository.get(row["parents"][0].casefold())
            if row.get("parents")
            else None
        )
        row["health"] = assess(
            row,
            now=now,
            stars=stars.get(row["id"]),
            rank=ranks.get(row["id"]),
            views=views.get(row["id"], 0),
            reviews=reviews.get(row["id"]),
            upstream=upstream if upstream and "health" in upstream else None,
            host=host if host and "health" in host else None,
        )


def alternatives(
    selected: dict[str, Any], rows: list[dict[str, Any]], limit: int = 3
) -> list[dict[str, Any]]:
    """Healthier options of the same kind: same language for libraries, same library for add-ons."""
    health = selected["health"]
    if health["verdict"] in ("recommended",):
        return []
    if selected.get("parents"):
        parent = selected["parents"][0].casefold()
        pool = [
            row
            for row in rows
            if row.get("parents") and row["parents"][0].casefold() == parent
        ]
    else:
        pool = [
            row
            for row in rows
            if not row.get("parents")
            and row.get("language") == selected.get("language")
        ]
    pool = [
        row
        for row in pool
        if row["id"] != selected["id"]
        and not row.get("fork")
        and row["health"]["verdict"] in ("recommended", "solid")
        and row["health"]["score"] > health["score"]
    ]
    pool.sort(key=lambda row: (row["health"]["score"], row["stars"]), reverse=True)
    return pool[:limit]


def matches(health: dict[str, Any], wanted: str) -> bool:
    return {
        "healthy": health["score"] >= 60,
        "alive": health["status"] in ("active", "maintained"),
        "risky": health["status"] in ("slowing", "dormant", "sporadic", "new"),
        "dead": health["status"] in ("abandoned", "archived", "copy"),
    }.get(wanted, True)
