CREATE TABLE site_daily_metrics (
  day TEXT PRIMARY KEY NOT NULL,
  page_views INTEGER NOT NULL DEFAULT 0,
  unique_visitors INTEGER NOT NULL DEFAULT 0,
  pwa_installs INTEGER NOT NULL DEFAULT 0,
  offline_sessions INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE site_visitor_days (
  day TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  PRIMARY KEY (day, visitor_hash)
);

CREATE TABLE site_path_daily_metrics (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  page_views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

CREATE TABLE site_event_days (
  day TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('pwa_install', 'offline_session')),
  visitor_hash TEXT NOT NULL,
  PRIMARY KEY (day, event_type, visitor_hash)
);

CREATE TABLE platform_staff (
  email TEXT PRIMARY KEY COLLATE NOCASE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('analyst', 'support', 'operations')),
  added_by TEXT NOT NULL REFERENCES "user"(id),
  created_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX platform_staff_active_idx ON platform_staff (revoked_at, role);

CREATE TABLE platform_audit_log (
  id TEXT PRIMARY KEY NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES "user"(id),
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX platform_audit_log_created_idx ON platform_audit_log (created_at DESC);
