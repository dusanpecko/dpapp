-- =====================================================
-- PAROCHIA.ONE - Fix Parish Update RLS
-- Migrácia 006: Zjednodušenie politiky pre UPDATE
-- =====================================================

-- Dropneme starú politiku, ktorá používala funkcie (môže byť buggy)
DROP POLICY IF EXISTS "Owner can update parish" ON parishes;

-- Nová, explicitná politika
-- Povolí update farnosti, ak je používateľ v profiles tabuľke
-- priradený k tejto farnosti a má rolu 'owner' alebo 'admin'.
-- (Pridal som aj 'admin' pre flexibilitu do budúcna)

CREATE POLICY "Owners and admins can update parish"
ON parishes FOR UPDATE
TO authenticated
USING (
  id IN (
    SELECT parish_id 
    FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('owner', 'admin')
  )
);
