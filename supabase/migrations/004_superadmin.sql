-- =====================================================
-- PAROCHIA.ONE - Super Admin Role
-- Migrácia 004: Super Admin
-- =====================================================

-- 1. Pridať 'superadmin' do user_role enum
-- PostgreSQL neumožňuje priamo ALTER TYPE ... ADD VALUE v transakcii jednoducho ak sa používa,
-- ale Supabase (Postgres 12+) to zvláda. Pre istotu to spravíme bezpečne.

-- ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'superadmin'; -- Moved to 001_core_schema.sql to avoid transaction issues

-- 2. Funkcia na kontrolu superadmina
CREATE OR REPLACE FUNCTION is_superadmin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'superadmin'
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- 3. Policy pre Superadmina (má prístup všade)
-- Toto je silné, treba používať opatrne.
-- Pre jednoduchosť, superadmin bude používať Service Role klienta v Admin UI,
-- alebo môžeme pridať RLS policies pre každú tabuľku:
-- "Superadmin can view all rows"

-- Príklad pre parishes (aby videl vsetky v zozname)
CREATE POLICY "Superadmin can view all parishes"
  ON parishes FOR SELECT
  USING (is_superadmin());

CREATE POLICY "Superadmin can update all parishes"
  ON parishes FOR UPDATE
  USING (is_superadmin());

-- Pre profiles
CREATE POLICY "Superadmin can view all profiles"
  ON profiles FOR SELECT
  USING (is_superadmin());

CREATE POLICY "Superadmin can update all profiles"
  ON profiles FOR UPDATE
  USING (is_superadmin());

-- =====================================================
-- Hotovo
-- =====================================================
