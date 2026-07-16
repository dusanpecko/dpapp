
require('dotenv').config({ path: './backend/.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const sql = `
-- Create parish_schedules table
CREATE TABLE IF NOT EXISTS public.parish_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parish_id UUID REFERENCES public.parishes(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL, -- 'mass', 'office', 'confession'
    title TEXT NOT NULL,
    description TEXT,
    content JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(parish_id, type)
);

-- Enable RLS
ALTER TABLE public.parish_schedules ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable read access for all users'
    ) THEN
        CREATE POLICY "Enable read access for all users" ON public.parish_schedules FOR SELECT USING (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable insert for authenticated users with parish access'
    ) THEN
        CREATE POLICY "Enable insert for authenticated users with parish access" ON public.parish_schedules
        FOR INSERT TO authenticated
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.parish_id = parish_schedules.parish_id
            )
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable update for users based on parish_id'
    ) THEN
        CREATE POLICY "Enable update for users based on parish_id" ON public.parish_schedules
        FOR UPDATE TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.parish_id = parish_schedules.parish_id
            )
        )
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.parish_id = parish_schedules.parish_id
            )
        );
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable delete for users based on parish_id'
    ) THEN
        CREATE POLICY "Enable delete for users based on parish_id" ON public.parish_schedules
        FOR DELETE TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.parish_id = parish_schedules.parish_id
            )
        );
    END IF;
END
$$;

-- Add updated_at trigger logic (idempotent)
DROP TRIGGER IF EXISTS handle_updated_at ON public.parish_schedules;
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.parish_schedules
    FOR EACH ROW EXECUTE PROCEDURE moddatetime (updated_at);
`;

async function applyMigration() {
    console.log('Applying migration...');

    // Split by semicolon mostly works for simple statements, but DO blocks need care.
    // The Postgres interface in JS might not support multiple statements in one call depending on the driver,
    // but supabase-js rpc usually calls a function. Here we don't have direct SQL access via client unless using a specific function
    // OR if we use the pg driver directly.

    // WAIT: supabase-js client cannot execute raw SQL unless there is an RPC function for it.
    // I need to use the 'pg' library as I did before?
    // Checking previous files... YES, I used 'pg' in apply_migration.js? No, I used supabase client but maybe I assumed it works?
    // Ah, previous attempts failed.
    // I should check `apply_migration_retry.js` to see how it worked.
}

// Re-reading apply_migration_retry.js to copy the connection logic
