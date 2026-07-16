-- Add resource tracking columns to parishes table
ALTER TABLE parishes 
ADD COLUMN IF NOT EXISTS storage_used BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS purchased_storage BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS ai_credits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS purchased_ai_credits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS subscription_period TEXT DEFAULT 'yearly';

-- Comment on columns for clarity
COMMENT ON COLUMN parishes.storage_used IS 'Total bytes of storage used by the parish';
COMMENT ON COLUMN parishes.purchased_storage IS 'Additional storage bytes purchased on top of plan limit';
COMMENT ON COLUMN parishes.ai_credits IS 'Current balance of AI credits';
COMMENT ON COLUMN parishes.purchased_ai_credits IS 'Total AI credits purchased (history/audit)';
