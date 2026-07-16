-- =====================================================
-- PAROCHIA.ONE - Fix Parish Creation RLS
-- Migrácia 005: Povoliť INSERT pre farnosti
-- =====================================================

-- Povolí prihláseným používateľom vytvárať nové farnosti
-- (Potrebné pre onboarding flow)

CREATE POLICY "Authenticated users can create parishes"
ON parishes FOR INSERT
TO authenticated
WITH CHECK (true);

-- Poznámka: Trigger potom automaticky nastaví created_at/updated_at
-- Rolu 'owner' nastavujeme v profiles tabuľke, na čo už máme (asi) politiku, 
-- alebo ak nie, pridáme aj tú pre istotu:

-- Povolí používateľovi aktualizovať SVOJ vlastný profil (napr. nastaviť parish_id)
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);
