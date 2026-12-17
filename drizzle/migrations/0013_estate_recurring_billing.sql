CREATE TABLE IF NOT EXISTS paystack_billing_plans (
  billing_cycle TEXT PRIMARY KEY CHECK (billing_cycle IN ('monthly', 'yearly')),
  plan_code TEXT NOT NULL UNIQUE,
  amount_kobo INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS organization_billing_subscriptions (
  organization_id TEXT PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL REFERENCES billing_transactions(id) ON DELETE CASCADE,
  subscription_code TEXT UNIQUE,
  customer_code TEXT,
  plan_code TEXT NOT NULL,
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'non-renewing', 'attention', 'cancelled')),
  next_payment_date TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS organization_billing_subscriptions_code
  ON organization_billing_subscriptions (subscription_code);
