ALTER TABLE "user" ADD COLUMN role TEXT NOT NULL DEFAULT 'user';
ALTER TABLE "user" ADD COLUMN banned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "user" ADD COLUMN banReason TEXT;
ALTER TABLE "user" ADD COLUMN banExpires INTEGER;
ALTER TABLE "session" ADD COLUMN impersonatedBy TEXT;

ALTER TABLE organizations ADD COLUMN suspended_at INTEGER;
ALTER TABLE organizations ADD COLUMN suspension_reason TEXT;
CREATE INDEX organizations_suspended_idx ON organizations (suspended_at);

UPDATE "user" SET role = 'admin' WHERE lower(email) = 'henryfrancis238@gmail.com';
