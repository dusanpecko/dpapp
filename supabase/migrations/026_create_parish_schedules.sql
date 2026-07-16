-- Enable moddatetime extension
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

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
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable read access for all users') THEN
        CREATE POLICY "Enable read access for all users" ON public.parish_schedules FOR SELECT USING (true);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable insert for authenticated users with parish access') THEN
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

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable update for users based on parish_id') THEN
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

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'parish_schedules' AND policyname = 'Enable delete for users based on parish_id') THEN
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
END $$;

-- Add updated_at trigger
DROP TRIGGER IF EXISTS handle_updated_at ON public.parish_schedules;
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.parish_schedules
    FOR EACH ROW EXECUTE PROCEDURE extensions.moddatetime (updated_at);
