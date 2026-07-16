-- Oprava funkcie has_role pre zahŕnutie superadmina
CREATE OR REPLACE FUNCTION has_role(required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
  current_role user_role;
BEGIN
  SELECT role INTO current_role FROM profiles WHERE id = auth.uid();
  
  -- Ak je superadmin, má všetky práva
  IF current_role = 'superadmin' THEN
      RETURN true;
  END IF;

  -- Hierarchia: owner > admin > editor > viewer
  CASE required_role
    WHEN 'viewer' THEN RETURN current_role IS NOT NULL;
    WHEN 'editor' THEN RETURN current_role IN ('editor', 'admin', 'owner');
    WHEN 'admin' THEN RETURN current_role IN ('admin', 'owner');
    WHEN 'owner' THEN RETURN current_role = 'owner';
    ELSE RETURN false;
  END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Oprava belongs_to_parish pre superadmina (môže pristupovať ku každej farnosti)
CREATE OR REPLACE FUNCTION belongs_to_parish(check_parish_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (parish_id = check_parish_id OR role = 'superadmin')
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;
