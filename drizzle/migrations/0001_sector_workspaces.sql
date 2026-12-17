CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL CHECK (sector IN ('estate', 'church', 'hotel', 'restaurant', 'pharmacy', 'security', 'schools', 'business')),
  active_modules TEXT NOT NULL DEFAULT '[]',
  zyctra_enabled INTEGER NOT NULL DEFAULT 0,
  zyctra_widget_code TEXT,
  owner_id TEXT NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS memberships (
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'member')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, organization_id)
);
CREATE INDEX IF NOT EXISTS memberships_org_idx ON memberships (organization_id);

CREATE TABLE IF NOT EXISTS inventory_items (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  quantity INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'item',
  reorder_level INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS inventory_items_org_idx ON inventory_items (organization_id);

CREATE TABLE IF NOT EXISTS stock_movements (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  inventory_item_id TEXT NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('stock_in', 'stock_out', 'adjustment')),
  quantity INTEGER NOT NULL,
  note TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS stock_movements_org_idx ON stock_movements (organization_id);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'issued', 'paid', 'overdue')),
  due_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (organization_id, invoice_number)
);
CREATE INDEX IF NOT EXISTS invoices_org_idx ON invoices (organization_id);

CREATE TABLE IF NOT EXISTS module_records (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  module_type TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  details TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS module_records_org_type_idx ON module_records (organization_id, module_type);
CREATE INDEX IF NOT EXISTS module_records_org_status_idx ON module_records (organization_id, status);

INSERT INTO organizations (id, name, slug, sector, owner_id, created_at)
SELECT id, name,
  lower(replace(replace(replace(trim(name), ' ', '-'), '&', 'and'), '/', '-')) || '-' || substr(id, 1, 8),
  sector, owner_user_id, created_at
FROM organization_profiles
WHERE 1
ON CONFLICT(owner_id) DO NOTHING;

INSERT INTO memberships (user_id, organization_id, role, created_at)
SELECT owner_id, id, 'owner', created_at
FROM organizations
WHERE 1
ON CONFLICT(user_id, organization_id) DO NOTHING;
