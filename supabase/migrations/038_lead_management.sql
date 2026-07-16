-- Tabuľka parish_leads
CREATE TABLE IF NOT EXISTS parish_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Základné info
  name TEXT NOT NULL,                    -- Názov farnosti
  diocese TEXT,                          -- Diecéza
  deanery TEXT,                          -- Dekanát
  
  -- Adresa
  street TEXT,                           -- Ulica a číslo
  city TEXT,                             -- Mesto
  district TEXT,                         -- Okres
  region TEXT,                           -- Kraj
  postal_code TEXT,                      -- PSČ
  country TEXT DEFAULT 'SK',             -- Krajina
  
  -- Farár
  pastor_name TEXT,                      -- Meno farára
  pastor_title TEXT,                     -- Titul (Mgr., ThLic., ICLic., ...)
  pastor_email TEXT,                     -- Email farára
  pastor_phone TEXT,                     -- Telefón farára
  
  -- Kontakty farnosti
  email TEXT,                            -- Email farnosti
  phone TEXT,                            -- Telefón farnosť
  website TEXT,                          -- Aktuálna web stránka
  facebook TEXT,                         -- Facebook stránka
  instagram TEXT,                        -- Instagram
  youtube TEXT,                          -- YouTube kanál
  
  -- Info o farnosti
  parish_size TEXT,                      -- small / medium / large
  estimated_parishioners INT,            -- Odhadovaný počet farníkov
  has_website BOOLEAN DEFAULT false,     -- Má už web?
  website_quality TEXT,                  -- poor / ok / good
  competitor_platform TEXT,              -- Čo používajú (WordPress, Farske.sk, ...)
  language TEXT DEFAULT 'sk',            -- Jazyk komunikácie
  tags TEXT[],                           -- Štítky ['mládež', 'charita', 'škola']
  notes TEXT,                            -- Všeobecné poznámky
  
  -- Stav oslovenia
  status TEXT DEFAULT 'new',             -- new / contacted / followup / interested / demo / registered / rejected
  priority TEXT DEFAULT 'normal',        -- low / normal / high
  
  -- História kontaktovania
  first_contacted_at TIMESTAMPTZ,
  last_contacted_at TIMESTAMPTZ,
  contacted_count INT DEFAULT 0,
  next_followup_at TIMESTAMPTZ,
  
  -- Zdroj
  source TEXT,                           -- web / databaza_cirkvi / odporucanie
  referred_by TEXT,
  
  -- Kvalita a overenie
  data_quality TEXT DEFAULT 'partial',   -- complete / partial / minimal
  verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.profiles(id), -- Changed to public.profiles
  
  -- Kto pridal / spravuje
  added_by UUID REFERENCES public.profiles(id), -- Changed to public.profiles
  assigned_to UUID REFERENCES public.profiles(id), -- Changed to public.profiles
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabuľka parish_lead_contacts (história kontaktovania)
-- Tabuľka parish_lead_contacts (história kontaktovania)
CREATE TABLE IF NOT EXISTS parish_lead_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES parish_leads(id) ON DELETE CASCADE,
  
  contacted_at TIMESTAMPTZ DEFAULT now(),
  contacted_by UUID REFERENCES public.profiles(id), -- Changed to public.profiles
  
  method TEXT NOT NULL,                  -- email / phone / post / visit / demo
  subject TEXT,
  message TEXT,
  
  response_received BOOLEAN DEFAULT false,
  response_at TIMESTAMPTZ,
  response_text TEXT,
  response_sentiment TEXT,               -- positive / neutral / negative
  
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabuľka work_sessions (kontrola práce študentov)
-- Tabuľka work_sessions (kontrola práce študentov)
CREATE TABLE IF NOT EXISTS work_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id), -- Changed to public.profiles
  
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_minutes INT,
  
  leads_added INT DEFAULT 0,
  leads_updated INT DEFAULT 0,
  leads_contacted INT DEFAULT 0,
  
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexy
-- Indexy
CREATE INDEX IF NOT EXISTS idx_parish_leads_status ON parish_leads(status);
CREATE INDEX IF NOT EXISTS idx_parish_leads_diocese ON parish_leads(diocese);
CREATE INDEX IF NOT EXISTS idx_parish_leads_district ON parish_leads(district);
CREATE INDEX IF NOT EXISTS idx_parish_leads_country ON parish_leads(country);
CREATE INDEX IF NOT EXISTS idx_parish_leads_assigned ON parish_leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_parish_leads_followup ON parish_leads(next_followup_at);
CREATE INDEX IF NOT EXISTS idx_parish_leads_added_by ON parish_leads(added_by);
CREATE INDEX IF NOT EXISTS idx_lead_contacts_lead ON parish_lead_contacts(lead_id);
CREATE INDEX IF NOT EXISTS idx_work_sessions_user ON work_sessions(user_id);

-- Enable RLS
ALTER TABLE parish_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE parish_lead_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_sessions ENABLE ROW LEVEL SECURITY;

-- Policies for Admins (Superadmin or Admin role) - Assuming has_role function exists or check profiles
-- For simplicity allowing authenticated users for now, user specified permissions later
-- "Admin: všetko, Student: Pridávať farnosti, Editovať ním pridané, Vidieť svoje štatistiky"

-- Leads Policies
-- Admins and Superadmins have full access
-- Policies
-- Admins and Superadmins have full access
DROP POLICY IF EXISTS "Admins have full access to leads" ON parish_leads;
CREATE POLICY "Admins have full access to leads" ON parish_leads
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- Contacts Policies
-- Admins and Superadmins have full access
DROP POLICY IF EXISTS "Admins have full access to contacts" ON parish_lead_contacts;
CREATE POLICY "Admins have full access to contacts" ON parish_lead_contacts
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- Work Sessions Policies
-- Superadmins can view all work sessions (for stats)
DROP POLICY IF EXISTS "Superadmins can view all work sessions" ON work_sessions;
CREATE POLICY "Superadmins can view all work sessions" ON work_sessions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'superadmin'
    )
  );

DROP POLICY IF EXISTS "Users manage their own work sessions" ON work_sessions;
CREATE POLICY "Users manage their own work sessions" ON work_sessions
  FOR ALL TO authenticated
  USING (user_id = auth.uid());

-- Helper function to check superadmin without recursion
-- Removed CREATE OR REPLACE which is fine, but good to be careful
CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'superadmin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Allow Superadmins to view all profiles for stats
DROP POLICY IF EXISTS "Superadmins can view all profiles" ON profiles;
CREATE POLICY "Superadmins can view all profiles" ON profiles
  FOR SELECT TO authenticated
  USING ( public.is_superadmin() );

-- FIX: Explicitly update Foreign Keys to ensure they point to public.profiles
-- This handles the case where tables already existed with auth.users FK
DO $$
BEGIN
    -- work_sessions
    BEGIN
        ALTER TABLE work_sessions DROP CONSTRAINT IF EXISTS work_sessions_user_id_fkey;
        ALTER TABLE work_sessions 
            ADD CONSTRAINT work_sessions_user_id_fkey 
            FOREIGN KEY (user_id) REFERENCES public.profiles(id);
    EXCEPTION WHEN OTHERS THEN NULL; END;

    -- parish_leads
    BEGIN
        ALTER TABLE parish_leads DROP CONSTRAINT IF EXISTS parish_leads_added_by_fkey;
        ALTER TABLE parish_leads 
            ADD CONSTRAINT parish_leads_added_by_fkey 
            FOREIGN KEY (added_by) REFERENCES public.profiles(id);
    EXCEPTION WHEN OTHERS THEN NULL; END;

    BEGIN
        ALTER TABLE parish_leads DROP CONSTRAINT IF EXISTS parish_leads_assigned_to_fkey;
        ALTER TABLE parish_leads 
            ADD CONSTRAINT parish_leads_assigned_to_fkey 
            FOREIGN KEY (assigned_to) REFERENCES public.profiles(id);
    EXCEPTION WHEN OTHERS THEN NULL; END;

     BEGIN
        ALTER TABLE parish_leads DROP CONSTRAINT IF EXISTS parish_leads_verified_by_fkey;
        ALTER TABLE parish_leads 
            ADD CONSTRAINT parish_leads_verified_by_fkey 
            FOREIGN KEY (verified_by) REFERENCES public.profiles(id);
    EXCEPTION WHEN OTHERS THEN NULL; END;

    -- parish_lead_contacts
    BEGIN
        ALTER TABLE parish_lead_contacts DROP CONSTRAINT IF EXISTS parish_lead_contacts_contacted_by_fkey;
        ALTER TABLE parish_lead_contacts 
            ADD CONSTRAINT parish_lead_contacts_contacted_by_fkey 
            FOREIGN KEY (contacted_by) REFERENCES public.profiles(id);
    EXCEPTION WHEN OTHERS THEN NULL; END;
END $$;

-- Add activities column to work_sessions if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'work_sessions' AND column_name = 'activities') THEN
        ALTER TABLE work_sessions ADD COLUMN activities TEXT[];
    END IF;
END $$;
