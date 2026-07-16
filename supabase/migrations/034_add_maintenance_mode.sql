-- Add maintenance mode to parishes
ALTER TABLE parishes ADD COLUMN maintenance_mode BOOLEAN DEFAULT false;
ALTER TABLE parishes ADD COLUMN maintenance_password TEXT;

COMMENT ON COLUMN parishes.maintenance_mode IS 'Whether the parish site is in maintenance mode/password protected';
COMMENT ON COLUMN parishes.maintenance_password IS 'Password for accessing the site in maintenance mode';
