-- Add supported_languages column to sites table
-- This allows each site to define which languages they support (e.g. ['sk', 'en', 'de'])

ALTER TABLE sites
ADD COLUMN IF NOT EXISTS supported_languages TEXT[] DEFAULT ARRAY['sk'];

COMMENT ON COLUMN sites.supported_languages IS 'Array of language codes supported by this site (e.g. sk, en, de)';
