-- Backfill AI credits for existing Standard and Premium users
-- Premium: 500,000 credits
UPDATE parishes
SET ai_credits = 500000
WHERE subscription_tier = 'premium' AND ai_credits = 0;

-- Standard: 50,000 credits
UPDATE parishes
SET ai_credits = 50000
WHERE subscription_tier = 'standard' AND ai_credits = 0;
