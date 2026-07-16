-- =====================================================
-- DPAPP.ONE - Fix RLS Helper
-- Migrácia 030: Fix belongs_to_site pre Superadmina
-- =====================================================

-- Pôvodná funkcia kontrolovala len zhodu site_id.
-- Superadmin (ktorý má prístup všade) ale nemusí mať nastavené site_id,
-- prípadne chce pristupovať do inej farnosti.

CREATE OR REPLACE FUNCTION belongs_to_site(check_site_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (
      -- Bežná kontrola: Užívateľ patrí do danej farnosti
      site_id = check_site_id 
      
      -- Výnimka: Superadmin patrí "do všetkých" farností
      OR role = 'superadmin'
    )
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;
