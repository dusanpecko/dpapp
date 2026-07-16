-- =====================================================
-- PAROCHIA.ONE - Extend Parish Schema
-- Migrácia 007: Fakturačné údaje, Štruktúra, Kňazi, Filiálky
-- =====================================================

-- 1. Rozšírenie tabuľky parishes (Fakturácia a Štruktúra)
ALTER TABLE parishes
ADD COLUMN IF NOT EXISTS bank_account_number TEXT,
ADD COLUMN IF NOT EXISTS ico TEXT,
ADD COLUMN IF NOT EXISTS dic TEXT,
ADD COLUMN IF NOT EXISTS diocese TEXT,
ADD COLUMN IF NOT EXISTS deanery TEXT;

-- 2. Tabuľka pre filiálky (Affiliates)
CREATE TABLE IF NOT EXISTS affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS pre affiliates
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read affiliates" ON affiliates
  FOR SELECT USING (true);

CREATE POLICY "Owners and admins can manage affiliates" ON affiliates
  FOR ALL TO authenticated
  USING (
    parish_id IN (
      SELECT parish_id FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('owner', 'admin')
    )
  );

-- 3. Tabuľka pre kňazov (Priests)
CREATE TABLE IF NOT EXISTS priests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE NOT NULL,
  
  -- Osobné údaje
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  title TEXT, -- titul pred/za menom
  function_role TEXT NOT NULL, -- 'Farár', 'Kaplán', atď.
  avatar_url TEXT,
  
  -- Info o pôvode a sviatostiach
  origin_place TEXT, -- Pochádza
  diaconate_date DATE,
  diaconate_place TEXT,
  presbyterate_date DATE,
  presbyterate_place TEXT,
  
  -- Pôsobenie vo farnosti
  active_from DATE,
  active_to DATE, -- Ak je NULL, tak pôsobí doteraz (aktuálny kňaz)
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS pre priests
ALTER TABLE priests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read priests" ON priests
  FOR SELECT USING (true);

CREATE POLICY "Owners and admins can manage priests" ON priests
  FOR ALL TO authenticated
  USING (
    parish_id IN (
      SELECT parish_id FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('owner', 'admin')
    )
  );
