-- Add FAQ column to sacraments table
-- FAQ is stored as JSONB array: [{ question: string, answer: string }, ...]

ALTER TABLE sacraments 
ADD COLUMN IF NOT EXISTS faq JSONB DEFAULT '[]';

COMMENT ON COLUMN sacraments.faq IS 'FAQ items as JSON array: [{ question: string, answer: string }]';
