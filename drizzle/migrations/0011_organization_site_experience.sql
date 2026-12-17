ALTER TABLE organization_websites ADD COLUMN hero_image_data_url TEXT;
ALTER TABLE organization_websites ADD COLUMN business_address TEXT NOT NULL DEFAULT '';
ALTER TABLE organization_websites ADD COLUMN location_url TEXT NOT NULL DEFAULT '';
ALTER TABLE organization_websites ADD COLUMN show_address INTEGER NOT NULL DEFAULT 0;
ALTER TABLE organization_websites ADD COLUMN show_email INTEGER NOT NULL DEFAULT 1;
ALTER TABLE organization_websites ADD COLUMN show_phone INTEGER NOT NULL DEFAULT 1;
