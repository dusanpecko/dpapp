-- =====================================================
-- PAROCHIA.ONE - Perpetual Adoration Module
-- Migrácia 044: Databázová schéma pre adorácie
-- =====================================================

-- 1. Pridanie 'adoration' do enum module_type
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'module_type' AND e.enumlabel = 'adoration') THEN
        ALTER TYPE module_type ADD VALUE 'adoration';
    END IF;
END
$$;

-- 2. Tabuľka pre časové sloty adorácie
CREATE TABLE IF NOT EXISTS adoration_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Nedeľa, 1=Pondelok, ...
    hour SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
    is_active BOOLEAN NOT NULL DEFAULT true,
    min_people SMALLINT NOT NULL DEFAULT 1,
    target_people SMALLINT NOT NULL DEFAULT 2,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    
    -- Unikátny kľúč: jedna farnosť nemôže mať dva sloty pre rovnakú hodinu v rovnaký deň
    UNIQUE(parish_id, day_of_week, hour)
);

-- 3. Tabuľka pre registrácie na adoráciu
CREATE TABLE IF NOT EXISTS adoration_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
    slot_id UUID NOT NULL REFERENCES adoration_slots(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    note TEXT,
    frequency TEXT NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('weekly', 'even_weeks', 'odd_weeks')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Povolenie RLS
ALTER TABLE adoration_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE adoration_registrations ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies pre adoration_slots
CREATE POLICY "Adoration slots are viewable by everyone"
ON adoration_slots FOR SELECT
USING (is_active = true);

CREATE POLICY "Adoration slots are manageable by parish admins"
ON adoration_slots FOR ALL
USING (belongs_to_parish(parish_id));

-- 6. RLS Policies pre adoration_registrations
CREATE POLICY "Adoration registrations are viewable by parish admins"
ON adoration_registrations FOR SELECT
USING (belongs_to_parish(parish_id));

CREATE POLICY "Everyone can register for adoration"
ON adoration_registrations FOR INSERT
WITH CHECK (true);

CREATE POLICY "Parish admins can manage registrations"
ON adoration_registrations FOR ALL
USING (belongs_to_parish(parish_id));

-- 7. Indexy pre výkon
CREATE INDEX idx_adoration_slots_parish ON adoration_slots(parish_id);
CREATE INDEX idx_adoration_registrations_parish ON adoration_registrations(parish_id);
CREATE INDEX idx_adoration_registrations_slot ON adoration_registrations(slot_id);

-- 8. Trigger pre updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_adoration_slots_updated_at
    BEFORE UPDATE ON adoration_slots
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_adoration_registrations_updated_at
    BEFORE UPDATE ON adoration_registrations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
