-- Add mailerlite_from_email column to sites table
ALTER TABLE sites ADD COLUMN IF NOT EXISTS mailerlite_from_email TEXT;
