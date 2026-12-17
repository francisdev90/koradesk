PRAGMA defer_foreign_keys = ON;

CREATE TABLE user_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  emailVerified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  organizationName TEXT NOT NULL,
  sector TEXT NOT NULL CHECK (sector IN ('estate', 'church', 'hotel', 'restaurant', 'pharmacy', 'security', 'schools', 'business')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);
INSERT INTO user_rebuild SELECT id, name, email, emailVerified, image, organizationName, sector, createdAt, updatedAt FROM "user";

CREATE TABLE organization_profiles_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  owner_user_id TEXT NOT NULL UNIQUE REFERENCES user_rebuild(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sector TEXT NOT NULL CHECK (sector IN ('estate', 'church', 'hotel', 'restaurant', 'pharmacy', 'security', 'schools', 'business')),
  created_at INTEGER NOT NULL
);
INSERT INTO organization_profiles_rebuild SELECT id, owner_user_id, name, sector, created_at FROM organization_profiles;

CREATE TABLE organizations_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL CHECK (sector IN ('estate', 'church', 'hotel', 'restaurant', 'pharmacy', 'security', 'schools', 'business')),
  active_modules TEXT NOT NULL DEFAULT '[]',
  zyctra_enabled INTEGER NOT NULL DEFAULT 0,
  zyctra_widget_code TEXT,
  owner_id TEXT NOT NULL UNIQUE REFERENCES user_rebuild(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL
);
INSERT INTO organizations_rebuild SELECT id, name, slug, sector, active_modules, zyctra_enabled, zyctra_widget_code, owner_id, created_at FROM organizations;

CREATE TABLE session_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  expiresAt INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,
  ipAddress TEXT,
  userAgent TEXT,
  userId TEXT NOT NULL REFERENCES user_rebuild(id) ON DELETE CASCADE
);
INSERT INTO session_rebuild SELECT id, expiresAt, token, createdAt, updatedAt, ipAddress, userAgent, userId FROM session;

CREATE TABLE account_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  userId TEXT NOT NULL REFERENCES user_rebuild(id) ON DELETE CASCADE,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt INTEGER,
  refreshTokenExpiresAt INTEGER,
  scope TEXT,
  password TEXT,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);
INSERT INTO account_rebuild SELECT id, accountId, providerId, userId, accessToken, refreshToken, idToken, accessTokenExpiresAt, refreshTokenExpiresAt, scope, password, createdAt, updatedAt FROM account;

CREATE TABLE memberships_rebuild (
  user_id TEXT NOT NULL REFERENCES user_rebuild(id) ON DELETE CASCADE,
  organization_id TEXT NOT NULL REFERENCES organizations_rebuild(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'member')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, organization_id)
);
INSERT INTO memberships_rebuild SELECT user_id, organization_id, role, created_at FROM memberships;

CREATE TABLE inventory_items_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations_rebuild(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  quantity INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'item',
  reorder_level INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
INSERT INTO inventory_items_rebuild SELECT id, organization_id, name, sku, quantity, unit, reorder_level, created_at, updated_at FROM inventory_items;

CREATE TABLE stock_movements_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations_rebuild(id) ON DELETE CASCADE,
  inventory_item_id TEXT NOT NULL REFERENCES inventory_items_rebuild(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('stock_in', 'stock_out', 'adjustment')),
  quantity INTEGER NOT NULL,
  note TEXT,
  created_at INTEGER NOT NULL
);
INSERT INTO stock_movements_rebuild SELECT id, organization_id, inventory_item_id, movement_type, quantity, note, created_at FROM stock_movements;

CREATE TABLE invoices_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations_rebuild(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'issued', 'paid', 'overdue')),
  due_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (organization_id, invoice_number)
);
INSERT INTO invoices_rebuild SELECT id, organization_id, invoice_number, customer_name, amount, status, due_at, created_at FROM invoices;

CREATE TABLE module_records_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations_rebuild(id) ON DELETE CASCADE,
  module_type TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  details TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
INSERT INTO module_records_rebuild SELECT id, organization_id, module_type, title, status, details, created_at, updated_at FROM module_records;

CREATE TABLE organization_invitations_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations_rebuild(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'member')),
  token_hash TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL REFERENCES user_rebuild(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  accepted_at INTEGER,
  revoked_at INTEGER,
  created_at INTEGER NOT NULL
);
INSERT INTO organization_invitations_rebuild SELECT id, organization_id, email, role, token_hash, invited_by, expires_at, accepted_at, revoked_at, created_at FROM organization_invitations;

DROP TABLE stock_movements;
DROP TABLE memberships;
DROP TABLE invoices;
DROP TABLE module_records;
DROP TABLE organization_invitations;
DROP TABLE inventory_items;
DROP TABLE organizations;
DROP TABLE organization_profiles;
DROP TABLE account;
DROP TABLE session;
DROP TABLE "user";

ALTER TABLE user_rebuild RENAME TO "user";
ALTER TABLE organizations_rebuild RENAME TO organizations;
ALTER TABLE organization_profiles_rebuild RENAME TO organization_profiles;
ALTER TABLE session_rebuild RENAME TO session;
ALTER TABLE account_rebuild RENAME TO account;
ALTER TABLE memberships_rebuild RENAME TO memberships;
ALTER TABLE inventory_items_rebuild RENAME TO inventory_items;
ALTER TABLE stock_movements_rebuild RENAME TO stock_movements;
ALTER TABLE invoices_rebuild RENAME TO invoices;
ALTER TABLE module_records_rebuild RENAME TO module_records;
ALTER TABLE organization_invitations_rebuild RENAME TO organization_invitations;

CREATE INDEX session_userId_idx ON session (userId);
CREATE INDEX account_userId_idx ON account (userId);
CREATE INDEX memberships_org_idx ON memberships (organization_id);
CREATE INDEX inventory_items_org_idx ON inventory_items (organization_id);
CREATE INDEX stock_movements_org_idx ON stock_movements (organization_id);
CREATE INDEX invoices_org_idx ON invoices (organization_id);
CREATE INDEX module_records_org_type_idx ON module_records (organization_id, module_type);
CREATE INDEX module_records_org_status_idx ON module_records (organization_id, status);
CREATE INDEX organization_invitations_org_idx ON organization_invitations (organization_id, created_at);
CREATE INDEX organization_invitations_email_idx ON organization_invitations (email, expires_at);
