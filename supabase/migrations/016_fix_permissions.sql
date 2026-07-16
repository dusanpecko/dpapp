-- 1. Funkcia na bezpečné navýšenie úložiska (obchádza RLS pre update parishes)
CREATE OR REPLACE FUNCTION increment_storage_used(parish_id UUID, amount BIGINT)
RETURNS VOID AS $$
BEGIN
  UPDATE parishes
  SET storage_used = COALESCE(storage_used, 0) + amount
  WHERE id = parish_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1b. Funkcia na dekrementovanie AI kreditov (obchádza RLS)
CREATE OR REPLACE FUNCTION decrement_ai_credits(parish_id UUID, amount INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE parishes
  SET ai_credits = GREATEST(0, COALESCE(ai_credits, 0) - amount)
  WHERE id = parish_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Oprava RLS pre media - povoliť nahrávanie všetkým členom farnosti (aj viewerom)
DROP POLICY IF EXISTS "Editor can upload media" ON media;
DROP POLICY IF EXISTS "Members can upload media" ON media;

CREATE POLICY "Members can upload media"
  ON media FOR INSERT
  WITH CHECK (
    belongs_to_parish(parish_id)
  );

-- Pre istotu povoliť aj update/delete pre vlastné súbory?
-- Admin can delete media (existuje)
-- Editor can upload media (nahradené)

-- Povoliť mazanie vlastných súborov
DROP POLICY IF EXISTS "Users can delete own media" ON media;
CREATE POLICY "Users can delete own media"
  ON media FOR DELETE
  USING (
    uploaded_by = auth.uid() OR has_role('admin')
  );
