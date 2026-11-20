-- PROTOTYPE: temporary test databases only. NOT applied to the hosted database.
-- Does not alter demo_orders or represent an approved live-sales contract.
CREATE TABLE IF NOT EXISTS information_test_checkout_orders (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  request_key TEXT NOT NULL,
  product TEXT NOT NULL CHECK(product = 'all-information-seven-days'),
  mode TEXT NOT NULL CHECK(mode = 'test'),
  provider_product_id TEXT NOT NULL,
  provider_brand_id TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK(amount_minor = 500),
  currency TEXT NOT NULL CHECK(currency = 'USD'),
  state TEXT NOT NULL CHECK(state IN ('created', 'checkout_creating', 'checkout_ready', 'needs_review')),
  checkout_id TEXT UNIQUE,
  checkout_url TEXT,
  payment_id TEXT UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(owner, request_key),
  CHECK((state = 'checkout_ready' AND checkout_id IS NOT NULL AND checkout_url IS NOT NULL)
    OR (state != 'checkout_ready' AND checkout_id IS NULL AND checkout_url IS NULL))
);
CREATE INDEX IF NOT EXISTS information_test_checkout_owner ON information_test_checkout_orders(owner);
