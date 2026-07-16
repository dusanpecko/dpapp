-- Add cta_title and cta_description to sacraments table
ALTER TABLE sacraments 
ADD COLUMN IF NOT EXISTS cta_title TEXT,
ADD COLUMN IF NOT EXISTS cta_description TEXT;

-- Update comments
COMMENT ON COLUMN sacraments.cta_title IS 'Title for the Call to Action section';
COMMENT ON COLUMN sacraments.cta_description IS 'Description/Subtitle for the Call to Action section';
