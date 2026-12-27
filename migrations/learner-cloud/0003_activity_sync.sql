-- Separate explicit consent, independently revocable. No raw answers or audio.
CREATE TABLE IF NOT EXISTS learner_activity_consent (
 account_id TEXT PRIMARY KEY REFERENCES learner_accounts(id) ON DELETE CASCADE,
 generation TEXT NOT NULL UNIQUE,
 consented_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS learner_activity_records (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 account_id TEXT NOT NULL REFERENCES learner_activity_consent(account_id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('lab-outcome','practice')),
 record_key TEXT NOT NULL,
 payload TEXT NOT NULL,
 UNIQUE(account_id,kind,record_key)
);
CREATE INDEX IF NOT EXISTS learner_activity_page ON learner_activity_records(account_id,seq);
CREATE TRIGGER IF NOT EXISTS learner_activity_immutable BEFORE UPDATE OF payload ON learner_activity_records
 WHEN OLD.payload<>NEW.payload
 BEGIN SELECT RAISE(ABORT,'Conflicting activity record'); END;
