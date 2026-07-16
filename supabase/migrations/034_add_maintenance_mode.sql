-- Add maintenance mode to sites
ALTER TABLE sites ADD COLUMN maintenance_mode BOOLEAN DEFAULT false;
ALTER TABLE sites ADD COLUMN maintenance_password TEXT;

COMMENT ON COLUMN sites.maintenance_mode IS 'Whether the site site is in maintenance mode/password protected';
COMMENT ON COLUMN sites.maintenance_password IS 'Password for accessing the site in maintenance mode';
