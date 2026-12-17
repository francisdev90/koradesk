ALTER TABLE billing_transactions ADD COLUMN pricing_key TEXT NOT NULL DEFAULT 'monthly_standard';
ALTER TABLE organization_billing_subscriptions ADD COLUMN pricing_key TEXT NOT NULL DEFAULT 'monthly_standard';
ALTER TABLE organization_billing_subscriptions ADD COLUMN renewal_subscription_code TEXT;
ALTER TABLE organization_billing_subscriptions ADD COLUMN amount_kobo INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS paystack_plan_catalog (
  pricing_key TEXT PRIMARY KEY CHECK (pricing_key IN ('monthly_standard', 'yearly_intro', 'yearly_standard')),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  plan_code TEXT NOT NULL UNIQUE,
  amount_kobo INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS annual_offer_accounts (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  billing_transaction_id TEXT NOT NULL UNIQUE REFERENCES billing_transactions(id) ON DELETE CASCADE,
  consumed_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO annual_offer_accounts (user_id, organization_id, billing_transaction_id, consumed_at)
SELECT bt.user_id, bt.organization_id, bt.id, COALESCE(bt.paid_at, bt.created_at)
FROM billing_transactions bt
JOIN (
  SELECT user_id, MIN(COALESCE(paid_at, created_at)) AS first_paid_at
  FROM billing_transactions
  WHERE status = 'paid'
  GROUP BY user_id
) first_paid ON first_paid.user_id = bt.user_id AND first_paid.first_paid_at = COALESCE(bt.paid_at, bt.created_at)
WHERE bt.status = 'paid';
