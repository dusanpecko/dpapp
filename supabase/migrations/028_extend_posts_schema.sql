-- Add new columns to posts table for Announcements module
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS icon TEXT,
ADD COLUMN IF NOT EXISTS audio_url TEXT,
ADD COLUMN IF NOT EXISTS translations JSONB DEFAULT '{}'::jsonb;
