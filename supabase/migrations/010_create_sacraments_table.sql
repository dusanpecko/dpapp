-- Create enum for sacrament types
CREATE TYPE sacrament_type AS ENUM (
    'baptism', 
    'confirmation', 
    'eucharist', 
    'penance', 
    'anointing', 
    'orders', 
    'matrimony'
);

-- Create sacraments table
CREATE TABLE sacraments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE NOT NULL,
    type sacrament_type NOT NULL,
    title TEXT NOT NULL,
    description TEXT, -- Short text for card preview
    image_url TEXT, -- Custom image/icon if needed
    content JSONB, -- Rich text content from Plate
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(parish_id, type)
);

-- Add RLS policies
ALTER TABLE sacraments ENABLE ROW LEVEL SECURITY;

-- Policy: Admin/Editor can view their parish's sacraments
CREATE POLICY "View own parish sacraments" ON sacraments
    FOR SELECT
    USING (
        parish_id IN (
            SELECT p.id FROM profiles p
            LEFT JOIN parishes pa ON pa.id = p.id -- Assuming 1:1 for now or via relation
            WHERE p.id = auth.uid()
            -- Note: Real logic depends on how we link user->parish. 
            -- Based on previous logic, we use `canAccess` check in server actions,
            -- effectively trusting the backend. For purely RLS, we'd need a helper function or join.
            -- Simplification for now: User can access if they are associated with the parish.
        )
    );

-- Actually, simpler RLS usually relies on metadata or public access for reading?
-- For dashboard editing, we have `getParishDetails` logic.
-- Let's just enable RLS and grant full access to service role, and appropriate access to users.
-- Assuming `auth.uid()` logic matches profiles table.

CREATE POLICY "Users can view their parish sacraments" 
    ON sacraments FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.parish_id = sacraments.parish_id
        )
    );

CREATE POLICY "Users can update their parish sacraments" 
    ON sacraments FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.parish_id = sacraments.parish_id
        )
    );

CREATE POLICY "Users can insert their parish sacraments" 
    ON sacraments FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.parish_id = sacraments.parish_id
        )
    );
