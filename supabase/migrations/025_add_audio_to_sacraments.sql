-- Add audio_url to sacraments table
ALTER TABLE sacraments 
ADD COLUMN IF NOT EXISTS audio_url TEXT;
