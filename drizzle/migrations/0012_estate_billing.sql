ALTER TABLE organizations ADD COLUMN plan_expires_at INTEGER;

CREATE TABLE IF NOT EXISTS billing_transactions (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  reference TEXT NOT NULL UNIQUE,
  amount_kobo INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  authorization_url TEXT,
  created_at INTEGER NOT NULL,
  paid_at INTEGER,
  expires_at INTEGER
);

CREATE INDEX IF NOT EXISTS billing_transactions_organization_created
  ON billing_transactions (organization_id, created_at DESC);

CREATE TABLE IF NOT EXISTS organization_domain_credits (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
  billing_transaction_id TEXT NOT NULL UNIQUE REFERENCES billing_transactions(id) ON DELETE CASCADE,
  eligible_extensions TEXT NOT NULL DEFAULT '.com,.app,.site',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'claimed')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  claimed_at INTEGER,
  claimed_domain TEXT
);
