-- =====================================================
-- PAROCHIA.ONE - Fix RLS Helper
-- Migrácia 030: Fix belongs_to_parish pre Superadmina
-- =====================================================

-- Pôvodná funkcia kontrolovala len zhodu parish_id.
-- Superadmin (ktorý má prístup všade) ale nemusí mať nastavené parish_id,
-- prípadne chce pristupovať do inej farnosti.

CREATE OR REPLACE FUNCTION belongs_to_parish(check_parish_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (
      -- Bežná kontrola: Užívateľ patrí do danej farnosti
      parish_id = check_parish_id 
      
      -- Výnimka: Superadmin patrí "do všetkých" farností
      OR role = 'superadmin'
    )
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;
