-- =====================================================
-- PAROCHIA.ONE - Add Subscription Dates
-- Migrácia 009: Pridanie dátumov platnosti predplatného
-- =====================================================

ALTER TABLE parishes
ADD COLUMN IF NOT EXISTS subscription_period_start TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS subscription_period_end TIMESTAMPTZ;
