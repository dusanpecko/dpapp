-- Add mailerlite_from_email column to parishes table
ALTER TABLE parishes ADD COLUMN IF NOT EXISTS mailerlite_from_email TEXT;
