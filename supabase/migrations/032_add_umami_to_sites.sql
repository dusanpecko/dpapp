-- Add umami_website_id to sites table
ALTER TABLE sites ADD COLUMN umami_website_id TEXT;

COMMENT ON COLUMN sites.umami_website_id IS 'Umami Cloud website ID for tracking';
