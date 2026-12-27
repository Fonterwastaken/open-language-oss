-- Apply separately to preview and production D1 databases.
CREATE TABLE IF NOT EXISTS learner_accounts (
  id TEXT PRIMARY KEY,
  recovery_hash TEXT NOT NULL UNIQUE,
  snapshot TEXT NOT NULL DEFAULT '{"events":[],"sessions":[],"captures":[],"assessmentExposures":[]}',
  revision INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS learner_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES learner_accounts(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS learner_sessions_account ON learner_sessions(account_id);
CREATE INDEX IF NOT EXISTS learner_sessions_expiry ON learner_sessions(expires_at);
CREATE TABLE IF NOT EXISTS learner_rate (
  bucket TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS learner_rate_expiry ON learner_rate(expires_at);
