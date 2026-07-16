-- Enable moddatetime extension
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

-- Create site_schedules table
CREATE TABLE IF NOT EXISTS public.site_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID REFERENCES public.sites(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL, -- 'mass', 'office', 'confession'
    title TEXT NOT NULL,
    description TEXT,
    content JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(site_id, type)
);

-- Enable RLS
ALTER TABLE public.site_schedules ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'site_schedules' AND policyname = 'Enable read access for all users') THEN
        CREATE POLICY "Enable read access for all users" ON public.site_schedules FOR SELECT USING (true);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'site_schedules' AND policyname = 'Enable insert for authenticated users with site access') THEN
        CREATE POLICY "Enable insert for authenticated users with site access" ON public.site_schedules
        FOR INSERT TO authenticated
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.site_id = site_schedules.site_id
            )
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'site_schedules' AND policyname = 'Enable update for users based on site_id') THEN
        CREATE POLICY "Enable update for users based on site_id" ON public.site_schedules
        FOR UPDATE TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.site_id = site_schedules.site_id
            )
        )
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.site_id = site_schedules.site_id
            )
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'site_schedules' AND policyname = 'Enable delete for users based on site_id') THEN
        CREATE POLICY "Enable delete for users based on site_id" ON public.site_schedules
        FOR DELETE TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM public.profiles
                WHERE profiles.id = auth.uid()
                AND profiles.site_id = site_schedules.site_id
            )
        );
    END IF;
END $$;

-- Add updated_at trigger
DROP TRIGGER IF EXISTS handle_updated_at ON public.site_schedules;
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.site_schedules
    FOR EACH ROW EXECUTE PROCEDURE extensions.moddatetime (updated_at);
