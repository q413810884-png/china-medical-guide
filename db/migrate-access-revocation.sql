-- Local SQLite migration candidate. Not applied to hosted D1 or existing data.
-- Run inside a caller-controlled transaction with a backup and schema check.
CREATE TABLE information_access_events_v2 (
 event_id TEXT PRIMARY KEY,
 payment_id TEXT NOT NULL,
 owner TEXT NOT NULL,
 product TEXT NOT NULL CHECK (product = 'all-information-seven-days'),
 status TEXT NOT NULL CHECK (status IN ('paid','refunded','refund_pending','failed','access_revoked')),
 paid_at TEXT NOT NULL
);
INSERT INTO information_access_events_v2
 SELECT event_id,payment_id,owner,product,status,paid_at FROM information_access_events;
DROP TABLE information_access_events;
ALTER TABLE information_access_events_v2 RENAME TO information_access_events;
CREATE INDEX information_access_owner ON information_access_events(owner);
