-- Add icon column to sacraments table
ALTER TABLE sacraments ADD COLUMN IF NOT EXISTS icon TEXT;
