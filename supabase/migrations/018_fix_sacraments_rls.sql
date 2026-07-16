-- Oprava RLS policies pre tabuľku sacraments
-- Pôvodné policies mali hardcoded logiku, ktorá nebrala do úvahy superadmina.
-- Teraz použijeme funkcie belongs_to_parish() a has_role(), ktoré sme opravili v 002/017.

DROP POLICY IF EXISTS "View own parish sacraments" ON sacraments;
DROP POLICY IF EXISTS "Users can view their parish sacraments" ON sacraments;
DROP POLICY IF EXISTS "Users can update their parish sacraments" ON sacraments;
DROP POLICY IF EXISTS "Users can insert their parish sacraments" ON sacraments;

-- 1. SELECT (Vidieť môžu členovia farnosti + superadmin automaticky cez belongs_to_parish)
CREATE POLICY "Members can view parish sacraments"
  ON sacraments FOR SELECT
  USING (belongs_to_parish(parish_id));

-- 2. INSERT (Editori + Superadmini)
CREATE POLICY "Editors can insert sacraments"
  ON sacraments FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

-- 3. UPDATE (Editori + Superadmini)
CREATE POLICY "Editors can update sacraments"
  ON sacraments FOR UPDATE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

-- 4. DELETE (Admini + Superadmini)
CREATE POLICY "Admins can delete sacraments"
  ON sacraments FOR DELETE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('admin')
  );
