-- Add SEO metadata columns to sacraments table

ALTER TABLE sacraments 
ADD COLUMN IF NOT EXISTS meta_title TEXT,
ADD COLUMN IF NOT EXISTS meta_description TEXT;

COMMENT ON COLUMN sacraments.meta_title IS 'Custom SEO title for search engines and Open Graph';
COMMENT ON COLUMN sacraments.meta_description IS 'SEO meta description for search engines (max 160 chars recommended)';
