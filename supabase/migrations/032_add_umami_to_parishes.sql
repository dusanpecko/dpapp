-- Add umami_website_id to parishes table
ALTER TABLE parishes ADD COLUMN umami_website_id TEXT;

COMMENT ON COLUMN parishes.umami_website_id IS 'Umami Cloud website ID for tracking';
