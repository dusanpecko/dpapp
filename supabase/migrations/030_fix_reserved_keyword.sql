-- FIX: Premenovať premennú z "current_role" na "user_role_value"
-- (current_role je rezervované slovo v PostgreSQL)

CREATE OR REPLACE FUNCTION has_role(required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
  user_role_value user_role;  -- PREMENOVANÁ PREMENNÁ
BEGIN
  SELECT role INTO user_role_value FROM profiles WHERE id = auth.uid();
  
  -- Ak nemá rolu, skonči
  IF user_role_value IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Superadmin má prístup ku všetkému
  IF user_role_value = 'superadmin' THEN
    RETURN TRUE;
  END IF;

  -- Hierarchia: owner > admin > editor > viewer
  CASE required_role
    WHEN 'viewer' THEN RETURN TRUE;
    WHEN 'editor' THEN RETURN user_role_value IN ('owner', 'admin', 'editor');
    WHEN 'admin' THEN RETURN user_role_value IN ('owner', 'admin');
    WHEN 'owner' THEN RETURN user_role_value = 'owner';
    ELSE RETURN false;
  END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
