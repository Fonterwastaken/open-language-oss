-- R38 additive, no destructive changes to learner_accounts.snapshot.
CREATE TABLE IF NOT EXISTS learner_sync_v2 (
 account_id TEXT PRIMARY KEY REFERENCES learner_accounts(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learner_progress_records (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 account_id TEXT NOT NULL REFERENCES learner_accounts(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('event','session','capture','exposure')),
 record_key TEXT NOT NULL,
 payload TEXT NOT NULL,
 UNIQUE(account_id,kind,record_key)
);
CREATE INDEX IF NOT EXISTS learner_progress_page ON learner_progress_records(account_id,seq);
CREATE TRIGGER IF NOT EXISTS learner_progress_immutable BEFORE UPDATE OF payload ON learner_progress_records
 WHEN OLD.payload<>NEW.payload
 BEGIN SELECT RAISE(ABORT,'Conflicting progress record'); END;
