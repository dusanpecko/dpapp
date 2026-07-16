-- Create intentions table
CREATE TABLE IF NOT EXISTS intentions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT now(),
    parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT,
    intention TEXT NOT NULL,
    is_public BOOLEAN DEFAULT true,
    approved BOOLEAN DEFAULT false
);

-- Create intention_prayers table
CREATE TABLE IF NOT EXISTS intention_prayers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT now(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    intention_id UUID REFERENCES intentions(id) ON DELETE CASCADE,
    UNIQUE(user_id, intention_id)
);

-- Enable RLS
ALTER TABLE intentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE intention_prayers ENABLE ROW LEVEL SECURITY;

-- Policies for intentions
CREATE POLICY "Public intentions are viewable by everyone"
ON intentions FOR SELECT
USING (is_public = true AND approved = true);

CREATE POLICY "Users can view their own intentions"
ON intentions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own intentions"
ON intentions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own intentions"
ON intentions FOR UPDATE
USING (auth.uid() = user_id);

-- Admin policies (using auth.uid() and checking profiles/users role)
-- Assuming we have a way to check if user belongs to the same parish and has admin/editor role
CREATE POLICY "Admins can view all intentions of their parish"
ON intentions FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = intentions.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner'))
    )
);

CREATE POLICY "Admins can update all intentions of their parish"
ON intentions FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = intentions.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner'))
    )
);

CREATE POLICY "Admins can delete all intentions of their parish"
ON intentions FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = intentions.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner'))
    )
);

-- Policies for intention_prayers
CREATE POLICY "Everyone can view prayer counts"
ON intention_prayers FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can add prayers"
ON intention_prayers FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own prayers"
ON intention_prayers FOR DELETE
USING (auth.uid() = user_id);
