-- =====================================================
-- PAROCHIA.ONE - Row Level Security
-- Migrácia 002: RLS Policies
-- =====================================================

-- Zapnúť RLS na všetkých tabuľkách
ALTER TABLE dioceses ENABLE ROW LEVEL SECURITY;
ALTER TABLE parishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE masses ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- HELPER FUNKCIE
-- =====================================================

-- Získaj parish_id aktuálneho používateľa
CREATE OR REPLACE FUNCTION get_user_parish_id()
RETURNS UUID AS $$
  SELECT parish_id FROM profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Získaj rolu aktuálneho používateľa
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Skontroluj či používateľ má minimálne danú rolu
CREATE OR REPLACE FUNCTION has_role(required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
  current_role user_role;
BEGIN
  SELECT role INTO current_role FROM profiles WHERE id = auth.uid();
  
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

-- Skontroluj či používateľ patrí do farnosti
CREATE OR REPLACE FUNCTION belongs_to_parish(check_parish_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND parish_id = check_parish_id
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- =====================================================
-- DIOCESES - Diecézy (väčšinou read-only)
-- =====================================================

-- Všetci môžu čítať
CREATE POLICY "Dioceses are viewable by everyone"
  ON dioceses FOR SELECT
  USING (true);

-- Len superadmin môže upravovať (cez service role)

-- =====================================================
-- PARISHES - Farnosti
-- =====================================================

-- Verejné aktívne farnosti sú viditeľné
CREATE POLICY "Active parishes are viewable by everyone"
  ON parishes FOR SELECT
  USING (is_active = true);

-- Člen farnosti vidí aj neaktívne (svoju)
CREATE POLICY "Members can view own parish"
  ON parishes FOR SELECT
  USING (belongs_to_parish(id));

-- Len owner môže upravovať farnosť
CREATE POLICY "Owner can update parish"
  ON parishes FOR UPDATE
  USING (belongs_to_parish(id) AND has_role('owner'));

-- =====================================================
-- PROFILES - Profily
-- =====================================================

-- Používateľ vidí profily v svojej farnosti
CREATE POLICY "Users can view profiles in their parish"
  ON profiles FOR SELECT
  USING (
    auth.uid() = id 
    OR parish_id = get_user_parish_id()
  );

-- Používateľ môže upraviť len svoj profil
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admin môže upraviť profily vo farnosti
CREATE POLICY "Admin can update profiles in parish"
  ON profiles FOR UPDATE
  USING (
    parish_id = get_user_parish_id() 
    AND has_role('admin')
  );

-- =====================================================
-- PAGES - Stránky
-- =====================================================

-- Publikované stránky sú verejné
CREATE POLICY "Published pages are viewable"
  ON pages FOR SELECT
  USING (is_published = true);

-- Členovia farnosti vidia všetky stránky
CREATE POLICY "Members can view all parish pages"
  ON pages FOR SELECT
  USING (belongs_to_parish(parish_id));

-- Editor+ môže vkladať
CREATE POLICY "Editor can insert pages"
  ON pages FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

-- Editor+ môže upravovať
CREATE POLICY "Editor can update pages"
  ON pages FOR UPDATE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

-- Admin+ môže mazať
CREATE POLICY "Admin can delete pages"
  ON pages FOR DELETE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('admin')
  );

-- =====================================================
-- POSTS - Príspevky
-- =====================================================

-- Publikované príspevky sú verejné
CREATE POLICY "Published posts are viewable"
  ON posts FOR SELECT
  USING (status = 'published');

-- Členovia farnosti vidia všetky
CREATE POLICY "Members can view all parish posts"
  ON posts FOR SELECT
  USING (belongs_to_parish(parish_id));

-- Editor+ môže CRUD
CREATE POLICY "Editor can insert posts"
  ON posts FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

CREATE POLICY "Editor can update posts"
  ON posts FOR UPDATE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

CREATE POLICY "Admin can delete posts"
  ON posts FOR DELETE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('admin')
  );

-- =====================================================
-- MASSES - Sv. omše
-- =====================================================

-- Omše sú verejné
CREATE POLICY "Masses are viewable by everyone"
  ON masses FOR SELECT
  USING (true);

-- Editor+ môže CRUD
CREATE POLICY "Editor can insert masses"
  ON masses FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

CREATE POLICY "Editor can update masses"
  ON masses FOR UPDATE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

CREATE POLICY "Admin can delete masses"
  ON masses FOR DELETE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('admin')
  );

-- =====================================================
-- EVENTS - Udalosti
-- =====================================================

-- Publikované udalosti sú verejné
CREATE POLICY "Published events are viewable"
  ON events FOR SELECT
  USING (is_published = true);

-- Členovia vidia všetko
CREATE POLICY "Members can view all parish events"
  ON events FOR SELECT
  USING (belongs_to_parish(parish_id));

-- Editor+ môže CRUD
CREATE POLICY "Editor can insert events"
  ON events FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

CREATE POLICY "Editor can update events"
  ON events FOR UPDATE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

CREATE POLICY "Admin can delete events"
  ON events FOR DELETE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('admin')
  );

-- =====================================================
-- MEDIA - Médiá
-- =====================================================

-- Médiá sú verejné (URL ochrana je na B2)
CREATE POLICY "Media is viewable by everyone"
  ON media FOR SELECT
  USING (true);

-- Editor+ môže nahrávať
CREATE POLICY "Editor can upload media"
  ON media FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id) 
    AND has_role('editor')
  );

-- Admin+ môže mazať
CREATE POLICY "Admin can delete media"
  ON media FOR DELETE
  USING (
    belongs_to_parish(parish_id) 
    AND has_role('admin')
  );

-- =====================================================
-- Hotovo!
-- =====================================================
