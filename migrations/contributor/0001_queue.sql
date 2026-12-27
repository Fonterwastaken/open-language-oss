PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS contributors (
 id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, revoked INTEGER NOT NULL DEFAULT 0,
 created_at INTEGER NOT NULL, rate_window INTEGER NOT NULL DEFAULT 0, rate_count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT OR IGNORE INTO config VALUES ('paused','0'),('public_registration','0');
CREATE TABLE IF NOT EXISTS tasks (
 id TEXT PRIMARY KEY, language TEXT NOT NULL, kind TEXT NOT NULL,
 priority INTEGER NOT NULL DEFAULT 0, revision TEXT NOT NULL, context TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available','leased','review','accepted','rejected','quarantined')),
 owner TEXT REFERENCES contributors(id), lease_id TEXT, lease_started INTEGER, expires INTEGER, attempts INTEGER NOT NULL DEFAULT 0,
 submission TEXT, submission_id TEXT UNIQUE, submitted_at INTEGER,
 review1_owner TEXT REFERENCES contributors(id), review1_id TEXT, review1_expires INTEGER, review1 TEXT,
 review2_owner TEXT REFERENCES contributors(id), review2_id TEXT, review2_expires INTEGER, review2 TEXT,
 finished_at INTEGER
);
CREATE INDEX IF NOT EXISTS task_queue ON tasks(status,priority DESC,id);
CREATE INDEX IF NOT EXISTS task_owner ON tasks(owner,status);
CREATE INDEX IF NOT EXISTS reviewer1 ON tasks(review1_owner,status);
CREATE INDEX IF NOT EXISTS reviewer2 ON tasks(review2_owner,status);

CREATE TABLE IF NOT EXISTS registration_daily (day INTEGER NOT NULL, ip_digest TEXT NOT NULL, PRIMARY KEY(day,ip_digest));
