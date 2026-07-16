-- Add new columns for Sacraments 2.0 features

ALTER TABLE sacraments 
ADD COLUMN IF NOT EXISTS cta_label TEXT,
ADD COLUMN IF NOT EXISTS cta_link TEXT,
ADD COLUMN IF NOT EXISTS translations JSONB DEFAULT '{}'::jsonb;

-- Comment on columns for clarity
COMMENT ON COLUMN sacraments.cta_label IS 'Text for the Call to Action button (e.g., Download Form)';
COMMENT ON COLUMN sacraments.cta_link IS 'URL for the Call to Action button';
COMMENT ON COLUMN sacraments.translations IS 'JSONB object storing translations. Key = lang code (en, de), Value = { title, description, content, cta_label }';
