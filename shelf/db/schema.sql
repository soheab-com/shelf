-- Initial SQLite schema for discord-libraries.
-- Sections are split by `-- @section <name>` so catalog.sqlite3 and
-- suggestions.sqlite3 each initialize only their own tables while the
-- file remains valid standalone SQL.

-- @section catalog
CREATE TABLE IF NOT EXISTS health_history (
    repository_id INTEGER NOT NULL,
    recorded TEXT NOT NULL,
    score INTEGER NOT NULL,
    reasons TEXT NOT NULL,
    PRIMARY KEY (repository_id, recorded)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS repositories (
    id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    metadata BLOB NOT NULL
);

CREATE TABLE IF NOT EXISTS edits (
    repository_id INTEGER PRIMARY KEY REFERENCES repositories(id),
    metadata BLOB NOT NULL
);

CREATE TABLE IF NOT EXISTS exclusions (
    repository_id INTEGER PRIMARY KEY REFERENCES repositories(id)
);

CREATE TABLE IF NOT EXISTS scan_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS star_counts (
    repository_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    stars INTEGER NOT NULL,
    PRIMARY KEY (repository_id, day)
) WITHOUT ROWID;

-- Dynamic refresh: GitHub rate limits per bucket, call counts per hour and caller,
-- and when each repo is next due.
CREATE TABLE IF NOT EXISTS rate_limits (
    bucket TEXT PRIMARY KEY,
    limit_total INTEGER NOT NULL,
    remaining INTEGER NOT NULL,
    reset_at INTEGER NOT NULL,
    updated TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS api_calls (
    hour TEXT NOT NULL,
    bucket TEXT NOT NULL,
    caller TEXT NOT NULL,
    calls INTEGER NOT NULL,
    PRIMARY KEY (hour, bucket, caller)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS refresh_state (
    repository_id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    score REAL NOT NULL,
    signals TEXT NOT NULL,
    interval_hours REAL,
    last_refreshed TEXT,
    next_due TEXT,
    slim INTEGER NOT NULL DEFAULT 0,
    pinned_hours REAL,
    last_calls INTEGER NOT NULL DEFAULT 0,
    postponed_until TEXT
);

CREATE TABLE IF NOT EXISTS github_webhook_deliveries (
    delivery TEXT PRIMARY KEY,
    received TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS github_webhook_deliveries_received ON github_webhook_deliveries(received);

CREATE TABLE IF NOT EXISTS github_webhook_queue (
    repository_id INTEGER PRIMARY KEY,
    received TEXT NOT NULL,
    ready TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS refresh_requests (
    id INTEGER PRIMARY KEY,
    library INTEGER NOT NULL,
    repository TEXT NOT NULL,
    discord_id TEXT NOT NULL,
    username TEXT NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    context TEXT NOT NULL,
    created TEXT NOT NULL,
    status TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    decided TEXT
);

CREATE INDEX IF NOT EXISTS refresh_requests_by_created ON refresh_requests (created);

-- Catalog database size once a day, for the admin's stats.
CREATE TABLE IF NOT EXISTS db_sizes (
    day TEXT PRIMARY KEY,
    bytes INTEGER NOT NULL,
    tables TEXT NOT NULL
);

-- Visitor stats: daily totals only. visitor_days holds today's salted visitor hashes so unique
-- visitors can be counted; older days are deleted.
CREATE TABLE IF NOT EXISTS theme_applications (
    day TEXT NOT NULL,
    theme TEXT NOT NULL,
    total INTEGER NOT NULL,
    PRIMARY KEY (day, theme)
);

CREATE TABLE IF NOT EXISTS visits_daily (
    day TEXT NOT NULL,
    page TEXT NOT NULL,
    library INTEGER NOT NULL,
    referrer TEXT NOT NULL,
    country TEXT NOT NULL,
    browser TEXT NOT NULL,
    device TEXT NOT NULL,
    repeat INTEGER NOT NULL,
    bot INTEGER NOT NULL,
    views INTEGER NOT NULL,
    visitors INTEGER NOT NULL,
    PRIMARY KEY (day, page, library, referrer, country, browser, device, repeat, bot)
) WITHOUT ROWID;

-- Human visitors per UTC hour, for the admin's Today chart. A visitor counts in the hour they
-- were first seen that day, so the hours add up to the day's total.
CREATE TABLE IF NOT EXISTS visits_hourly (
    day TEXT NOT NULL,
    hour INTEGER NOT NULL,
    visitors INTEGER NOT NULL,
    PRIMARY KEY (day, hour)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS visitor_days (
    day TEXT NOT NULL,
    hash TEXT NOT NULL,
    PRIMARY KEY (day, hash)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS visit_terms (
    day TEXT NOT NULL,
    term TEXT NOT NULL,
    searches INTEGER NOT NULL,
    visitors INTEGER NOT NULL,
    clicks INTEGER NOT NULL,
    PRIMARY KEY (day, term)
) WITHOUT ROWID;

-- What people described in the search box, for 90 days. Nothing here says who it was.
CREATE TABLE IF NOT EXISTS descriptions_daily (
    day TEXT NOT NULL,
    text TEXT NOT NULL,
    searches INTEGER NOT NULL,
    found INTEGER,
    found_with_ai INTEGER,
    understood TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (day, text)
);

-- How many browsers used a setting that day. The empty key counts the browsers.
CREATE TABLE IF NOT EXISTS settings_daily (
    day TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    total INTEGER NOT NULL,
    PRIMARY KEY (day, key, value)
) WITHOUT ROWID;

-- Half of the first-time visitors get the new Shelf (deploy/shelf.caddy). What each half does, as totals by day.
CREATE TABLE IF NOT EXISTS visit_groups (
    day TEXT NOT NULL,
    grp TEXT NOT NULL,
    visitors INTEGER NOT NULL DEFAULT 0,
    came_back INTEGER NOT NULL DEFAULT 0,
    opened INTEGER NOT NULL DEFAULT 0,
    searched INTEGER NOT NULL DEFAULT 0,
    views INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, grp)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS visit_term_hashes (
    day TEXT NOT NULL,
    term TEXT NOT NULL,
    hash TEXT NOT NULL,
    PRIMARY KEY (day, term, hash)
) WITHOUT ROWID;

-- Which libraries are compared with each other. `libraries` holds their ids in order, like "12,34".
CREATE TABLE IF NOT EXISTS comparisons_daily (
    day TEXT NOT NULL,
    libraries TEXT NOT NULL,
    views INTEGER NOT NULL,
    visitors INTEGER NOT NULL,
    PRIMARY KEY (day, libraries)
) WITHOUT ROWID;

-- Today's salted visitor hashes, like visitor_days. Older days are deleted.
CREATE TABLE IF NOT EXISTS comparison_hashes (
    day TEXT NOT NULL,
    libraries TEXT NOT NULL,
    hash TEXT NOT NULL,
    PRIMARY KEY (day, libraries, hash)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS scan_logs (
    started TEXT NOT NULL,
    line INTEGER NOT NULL,
    at TEXT NOT NULL,
    level TEXT NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (started, line)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS library_feature_tracking (
    repository TEXT PRIMARY KEY,
    features BLOB NOT NULL
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS library_feature_changes (
    id INTEGER PRIMARY KEY,
    repository TEXT NOT NULL,
    detected_at TEXT NOT NULL,
    description TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS library_feature_changes_by_repository
    ON library_feature_changes (repository, detected_at DESC);

CREATE TABLE IF NOT EXISTS github_http_cache (
    key BLOB PRIMARY KEY,
    repository TEXT NOT NULL,
    etag TEXT,
    modified TEXT,
    body BLOB NOT NULL,
    link TEXT NOT NULL,
    accessed REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS discovery_seen (
    id INTEGER PRIMARY KEY,
    repository TEXT NOT NULL,
    updated TEXT NOT NULL,
    reason TEXT NOT NULL,
    checked TEXT NOT NULL
);

-- @section suggestions
CREATE TABLE IF NOT EXISTS oauth_attempts (
    state TEXT PRIMARY KEY,
    nonce TEXT NOT NULL,
    provider TEXT NOT NULL,
    verifier TEXT NOT NULL,
    destination TEXT NOT NULL,
    expires INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS oauth_attempts_expiry ON oauth_attempts(expires);

-- Sign-ins started from a listing: the repository to check the person's role on.
CREATE TABLE IF NOT EXISTS oauth_claims (
    state TEXT PRIMARY KEY,
    library INTEGER NOT NULL,
    expires INTEGER NOT NULL
) WITHOUT ROWID;

-- GitHub accounts GitHub confirmed as a repository's maintainer or admin, until `expires`.
CREATE TABLE IF NOT EXISTS maintainer_access (
    subject TEXT NOT NULL,
    library INTEGER NOT NULL,
    role TEXT NOT NULL,
    expires INTEGER NOT NULL,
    PRIMARY KEY (subject, library)
) WITHOUT ROWID;

-- Listings a maintainer hid. One the owner hid has no row, so only the owner can show it again.
CREATE TABLE IF NOT EXISTS maintainer_hidden (
    library INTEGER PRIMARY KEY
);

-- What maintainers changed, for the owner.
CREATE TABLE IF NOT EXISTS maintainer_actions (
    id INTEGER PRIMARY KEY,
    subject TEXT NOT NULL,
    username TEXT NOT NULL,
    library INTEGER NOT NULL,
    repository TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '{}',
    at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS oauth_sessions (
    token TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    subject TEXT NOT NULL,
    username TEXT NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    expires INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS oauth_sessions_expiry ON oauth_sessions(expires);

CREATE TABLE IF NOT EXISTS account_repositories (
    account TEXT NOT NULL,
    kind TEXT NOT NULL,
    version TEXT NOT NULL,
    repositories TEXT NOT NULL,
    PRIMARY KEY (account, kind)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS account_preferences (
    account TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    settings TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY,
    discord_id TEXT NOT NULL,
    repository_id INTEGER NOT NULL,
    UNIQUE (discord_id, repository_id)
);

-- Every save and removal of a favorite, for the admin's favorites stats. `action` is 'save' or
-- 'remove'; `at` is UTC ISO time.
CREATE TABLE IF NOT EXISTS favorite_events (
    id INTEGER PRIMARY KEY,
    at TEXT NOT NULL,
    discord_id TEXT NOT NULL,
    repository_id INTEGER NOT NULL,
    action TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS favorite_events_at ON favorite_events (at);

CREATE TABLE IF NOT EXISTS suggestions (
    id INTEGER PRIMARY KEY,
    library INTEGER NOT NULL,
    repository TEXT NOT NULL,
    field TEXT NOT NULL,
    value TEXT NOT NULL,
    note TEXT NOT NULL,
    created TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
);

-- Who sent each suggestion, as the request logs describe a visitor.
CREATE TABLE IF NOT EXISTS suggestion_details (
    suggestion_id INTEGER PRIMARY KEY REFERENCES suggestions (id),
    discord_id TEXT NOT NULL DEFAULT '',
    discord_username TEXT NOT NULL DEFAULT '',
    discord_name TEXT NOT NULL DEFAULT '',
    discord_avatar TEXT NOT NULL DEFAULT '',
    context TEXT NOT NULL DEFAULT '{}'
);

-- When a suggestion was approved or rejected (older ones have no row).
CREATE TABLE IF NOT EXISTS suggestion_handled (
    suggestion_id INTEGER PRIMARY KEY REFERENCES suggestions (id),
    handled_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS site_reviews (
    id INTEGER PRIMARY KEY,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    recommendation INTEGER CHECK (recommendation BETWEEN 0 AND 10),
    message TEXT NOT NULL CHECK (length(message) <= 2000),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Review popup activity: shown, opened, skipped and so on.
CREATE TABLE IF NOT EXISTS site_review_events (
    id INTEGER PRIMARY KEY,
    event TEXT NOT NULL,
    kind TEXT NOT NULL,
    library TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS site_review_events_created ON site_review_events (created_at);

-- Who sent each site review, as the request logs describe a visitor.
CREATE TABLE IF NOT EXISTS site_review_details (
    review_id INTEGER PRIMARY KEY REFERENCES site_reviews (id),
    source TEXT NOT NULL DEFAULT '',
    visitor TEXT NOT NULL DEFAULT '',
    discord_id TEXT NOT NULL DEFAULT '',
    discord_username TEXT NOT NULL DEFAULT '',
    discord_name TEXT NOT NULL DEFAULT '',
    discord_avatar TEXT NOT NULL DEFAULT '',
    context TEXT NOT NULL DEFAULT '{}'
);

-- One site review per visitor key and per Discord account (discord:<id>).
CREATE TABLE IF NOT EXISTS site_review_visitors (
    visitor TEXT PRIMARY KEY,
    review_id INTEGER NOT NULL REFERENCES site_reviews (id)
);

-- A preview version of Shelf: who was offered it, joined and left. No visitor is stored with it.
CREATE TABLE IF NOT EXISTS preview_events (
    id INTEGER PRIMARY KEY,
    event TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS preview_events_created ON preview_events (created_at);

-- Answers to the questions in shelf/web/preview.py.
CREATE TABLE IF NOT EXISTS preview_feedback (
    id INTEGER PRIMARY KEY,
    moment TEXT NOT NULL,
    answer TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 1000),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Pictures that came with such an answer, as WebP. Deleted after 90 days (shelf/web/pictures.py).
CREATE TABLE IF NOT EXISTS feedback_pictures (
    id INTEGER PRIMARY KEY,
    feedback_id INTEGER NOT NULL REFERENCES preview_feedback (id) ON DELETE CASCADE,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS feedback_pictures_feedback ON feedback_pictures (feedback_id);

-- Whether people use Shelf (shelf/web/support.py). The key is made up for one answer and says nothing about who gave it.
CREATE TABLE IF NOT EXISTS support_answers (
    id INTEGER PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    answer TEXT NOT NULL,
    reasons TEXT NOT NULL DEFAULT '', -- keys of REASONS, with commas
    message TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 2000),
    sent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- @section reviews
CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    csrf TEXT NOT NULL,
    expires INTEGER NOT NULL,
    author_id TEXT NOT NULL,
    username TEXT NOT NULL,
    global_name TEXT NOT NULL,
    avatar TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS handoffs (
    state TEXT PRIMARY KEY,
    library INTEGER NOT NULL,
    kind TEXT NOT NULL,
    expires INTEGER NOT NULL,
    author_id TEXT,
    username TEXT,
    global_name TEXT,
    avatar TEXT,
    ticket_hash TEXT
);

CREATE TABLE IF NOT EXISTS posts (
    library INTEGER NOT NULL,
    kind TEXT NOT NULL,
    author_id TEXT NOT NULL,
    username TEXT NOT NULL,
    global_name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    body TEXT NOT NULL,
    rating REAL,
    posted TEXT NOT NULL,
    PRIMARY KEY (library, kind, author_id)
);

CREATE TABLE IF NOT EXISTS repository_review_daily_usage (
    day TEXT NOT NULL,
    library INTEGER NOT NULL,
    author_id TEXT NOT NULL,
    total INTEGER NOT NULL,
    PRIMARY KEY (day, library, author_id)
);

-- Reviews hidden from a repository's page. Hiding belongs to the person, so posting again doesn't undo it.
CREATE TABLE IF NOT EXISTS review_hidden (
    library INTEGER NOT NULL,
    author_id TEXT NOT NULL,
    PRIMARY KEY (library, author_id)
);

CREATE TABLE IF NOT EXISTS review_edits (
    library INTEGER NOT NULL,
    author_id TEXT NOT NULL,
    PRIMARY KEY (library, author_id)
);

CREATE TABLE IF NOT EXISTS discussion_search (
    library INTEGER PRIMARY KEY,
    repository TEXT NOT NULL,
    checked INTEGER NOT NULL,
    links BLOB NOT NULL
);

CREATE TABLE IF NOT EXISTS unavailable_discussions (
    url TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS library_views (
    day TEXT NOT NULL,
    library INTEGER NOT NULL,
    total INTEGER NOT NULL,
    PRIMARY KEY (day, library)
);

CREATE TABLE IF NOT EXISTS review_votes (
    library INTEGER NOT NULL,
    author_id TEXT NOT NULL,
    voter_id TEXT NOT NULL,
    value INTEGER NOT NULL CHECK (value IN (-1, 1)),
    PRIMARY KEY (library, author_id, voter_id)
);
