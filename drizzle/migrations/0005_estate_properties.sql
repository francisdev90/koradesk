CREATE TABLE IF NOT EXISTS estate_properties (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS estate_properties_org_idx ON estate_properties (organization_id);

INSERT INTO estate_properties (id, organization_id, name, address, created_at)
SELECT lower(hex(randomblob(16))), id, 'Main property', NULL, created_at
FROM organizations
WHERE sector = 'estate'
  AND NOT EXISTS (SELECT 1 FROM estate_properties WHERE estate_properties.organization_id = organizations.id);

UPDATE module_records
SET details = json_set(details, '$.propertyId', (
  SELECT p.id FROM estate_properties p WHERE p.organization_id = module_records.organization_id ORDER BY p.created_at LIMIT 1
))
WHERE module_type IN ('estate_unit', 'estate_visitor', 'estate_levy', 'estate_maintenance', 'estate_expense')
  AND json_valid(details)
  AND json_extract(details, '$.propertyId') IS NULL
  AND EXISTS (SELECT 1 FROM estate_properties p WHERE p.organization_id = module_records.organization_id);
