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
    site_id UUID REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
    type sacrament_type NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    content JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(site_id, type)
);

-- 3. Enable RLS
ALTER TABLE sacraments ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies (Robust version linked to Profiles)
DO $$ BEGIN
    -- Policy 1: Users can view sacraments of their own site
    CREATE POLICY "Users can view their site sacraments" 
    ON sacraments FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.site_id = sacraments.site_id
        )
    );

    -- Policy 2: Users can update sacraments of their own site
    CREATE POLICY "Users can update their site sacraments" 
    ON sacraments FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.site_id = sacraments.site_id
        )
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 5. Helper function to ensure Baptism data exists for a site
-- (You can run this manually or we trigger it)

-- VLOŽENIE DÁT PRE KONKRÉTNU FARNOSŤ (Príklad)
-- Potrebujeme vedieť ID vašej farnosti.
-- Ak ste v SQL Editore, môžete skúsiť:
-- INSERT INTO sacraments (site_id, type, title, description, content)
-- SELECT id, 'baptism', 'Sviatosť krstu', 'Krst je vstupom do kresťanského života...', '...'::jsonb
-- FROM sites LIMIT 1;
-- Ale urobíme to radšej cez Admin UI.
