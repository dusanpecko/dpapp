-- Add alt_text column to media table for SEO
ALTER TABLE media ADD COLUMN IF NOT EXISTS alt_text TEXT;

-- Update RLS policies?
-- Existing 'media' policies likely cover update if they cover insert/delete.
-- Usually "Users can update their site media" policy is needed.
-- Let's ensure it exists just in case.

DO $$ BEGIN
    CREATE POLICY "Users can update their site media" 
    ON media FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.site_id = media.site_id
        )
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
