-- 1. Create Enum
DO $$ BEGIN
    CREATE TYPE sacrament_type AS ENUM (
        'baptism', 'confirmation', 'eucharist', 'penance', 'anointing', 'orders', 'matrimony'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Create Table
CREATE TABLE IF NOT EXISTS sacraments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE NOT NULL,
    type sacrament_type NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    content JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(parish_id, type)
);

-- 3. Enable RLS
ALTER TABLE sacraments ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies (Robust version linked to Profiles)
DO $$ BEGIN
    -- Policy 1: Users can view sacraments of their own parish
    CREATE POLICY "Users can view their parish sacraments" 
    ON sacraments FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.parish_id = sacraments.parish_id
        )
    );

    -- Policy 2: Users can update sacraments of their own parish
    CREATE POLICY "Users can update their parish sacraments" 
    ON sacraments FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.parish_id = sacraments.parish_id
        )
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 5. Helper function to ensure Baptism data exists for a parish
-- (You can run this manually or we trigger it)

-- VLOŽENIE DÁT PRE KONKRÉTNU FARNOSŤ (Príklad)
-- Potrebujeme vedieť ID vašej farnosti.
-- Ak ste v SQL Editore, môžete skúsiť:
-- INSERT INTO sacraments (parish_id, type, title, description, content)
-- SELECT id, 'baptism', 'Sviatosť krstu', 'Krst je vstupom do kresťanského života...', '...'::jsonb
-- FROM parishes LIMIT 1;
-- Ale urobíme to radšej cez Admin UI.
