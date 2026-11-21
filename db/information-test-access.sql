-- Test namespace only; not applied to the hosted database.
CREATE TABLE IF NOT EXISTS information_test_access_events (
  event_id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL,
  owner TEXT NOT NULL,
  product TEXT NOT NULL CHECK (product = 'all-information-seven-days'),
  status TEXT NOT NULL CHECK (status IN ('paid', 'refunded', 'refund_pending', 'failed', 'access_revoked')),
  paid_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS information_test_access_owner ON information_test_access_events(owner);
