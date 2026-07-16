-- =====================================================
-- PAROCHIA.ONE - Fix has_role for Superadmin
-- Migrácia 029: Pridanie superadmina do hierarchie rolí
-- =====================================================

CREATE OR REPLACE FUNCTION has_role(required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
  current_role user_role;
BEGIN
  SELECT role INTO current_role FROM profiles WHERE id = auth.uid();
  
  -- Ak nemá rolu, skonči
  IF current_role IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Superadmin má prístup ku všetkému
  IF current_role = 'superadmin' THEN
    RETURN TRUE;
  END IF;

  -- Hierarchia: owner > admin > editor > viewer
  CASE required_role
    WHEN 'viewer' THEN RETURN TRUE; -- už sme overili že nie je null
    WHEN 'editor' THEN RETURN current_role IN ('owner', 'admin', 'editor');
    WHEN 'admin' THEN RETURN current_role IN ('owner', 'admin');
    WHEN 'owner' THEN RETURN current_role = 'owner';
    ELSE RETURN false;
  END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
