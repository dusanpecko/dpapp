-- Create platform settings table
CREATE TABLE IF NOT EXISTS platform_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    maintenance_mode BOOLEAN DEFAULT false,
    maintenance_password TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO platform_settings (id, maintenance_mode)
VALUES ('global', false)
ON CONFLICT (id) DO NOTHING;

-- Policies for platform_settings (only superadmins)
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

-- Allow superadmins to read and update
CREATE POLICY "Superadmins can manage platform settings" 
ON platform_settings 
FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'superadmin'
    )
);

-- Allow everyone to read maintenance mode (needed for middleware)
CREATE POLICY "Everyone can read maintenance status"
ON platform_settings
FOR SELECT
TO authenticated, anon
USING (true);
