ALTER TABLE organizations
ADD COLUMN plan TEXT NOT NULL DEFAULT 'free'
CHECK (plan IN ('free', 'growth'));
