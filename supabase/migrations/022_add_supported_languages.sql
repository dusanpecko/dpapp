-- Add supported_languages column to parishes table
-- This allows each parish to define which languages they support (e.g. ['sk', 'en', 'de'])

ALTER TABLE parishes
ADD COLUMN IF NOT EXISTS supported_languages TEXT[] DEFAULT ARRAY['sk'];

COMMENT ON COLUMN parishes.supported_languages IS 'Array of language codes supported by this parish (e.g. sk, en, de)';
