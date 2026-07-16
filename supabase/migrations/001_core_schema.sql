-- =====================================================
-- PAROCHIA.ONE - Databázový model
-- Migrácia 001: Core tabuľky
-- =====================================================

-- Rozšírenia
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUM TYPY
-- =====================================================

-- Role používateľov vo farnosti
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'editor', 'viewer', 'superadmin');

-- Typy príspevkov
CREATE TYPE post_type AS ENUM ('news', 'announcement', 'article', 'homily');

-- Status príspevkov
CREATE TYPE post_status AS ENUM ('draft', 'published', 'archived');

-- Typ modulu
CREATE TYPE module_type AS ENUM (
  'masses', 
  'events', 
  'gallery', 
  'newsletter', 
  'forms', 
  'donations',
  'sacraments'
);

-- =====================================================
-- DIECÉZY
-- =====================================================

CREATE TABLE dioceses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  domain TEXT,                    -- dcza.sk
  country TEXT NOT NULL DEFAULT 'SK',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pre vyhľadávanie podľa domény
CREATE INDEX idx_dioceses_domain ON dioceses(domain);

COMMENT ON TABLE dioceses IS 'Diecézy a arcidiecézy';
COMMENT ON COLUMN dioceses.domain IS 'Vlastná doména diecézy pre wildcard subdomény (*.dcza.sk)';

-- =====================================================
-- FARNOSTI
-- =====================================================

CREATE TABLE parishes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  diocese_id UUID REFERENCES dioceses(id) ON DELETE SET NULL,
  
  -- Základné info
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  
  -- Domény
  subdomain TEXT,                 -- pre *.dcza.sk alebo *.parochia.one
  custom_domain TEXT,             -- vlastná doména farnosti
  
  -- Kontaktné údaje
  email TEXT,
  phone TEXT,
  website TEXT,
  
  -- Adresa (JSONB pre flexibilitu)
  address JSONB DEFAULT '{}',
  -- { street, city, zip, country, lat, lng }
  
  -- Nastavenia
  settings JSONB DEFAULT '{}',
  -- { theme, colors, logo_url, features, timezone, language }
  
  -- Aktívne moduly
  active_modules module_type[] DEFAULT ARRAY['masses', 'events']::module_type[],
  
  -- Platby
  subscription_tier TEXT DEFAULT 'free',  -- free, pro, premium
  subscription_active BOOLEAN DEFAULT true,
  
  -- Meta
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(diocese_id, slug),
  UNIQUE(subdomain),
  UNIQUE(custom_domain)
);

-- Indexy
CREATE INDEX idx_parishes_diocese ON parishes(diocese_id);
CREATE INDEX idx_parishes_subdomain ON parishes(subdomain);
CREATE INDEX idx_parishes_custom_domain ON parishes(custom_domain);
CREATE INDEX idx_parishes_active ON parishes(is_active) WHERE is_active = true;

COMMENT ON TABLE parishes IS 'Farnosti, rehoľné komunity a spoločenstvá';

-- =====================================================
-- PROFILY POUŽÍVATEĽOV
-- =====================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  parish_id UUID REFERENCES parishes(id) ON DELETE SET NULL,
  
  -- Osobné údaje
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  
  -- Role a oprávnenia
  role user_role DEFAULT 'viewer',
  
  -- Nastavenia
  settings JSONB DEFAULT '{}',
  -- { language, notifications, theme }
  
  -- Meta
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger pre automatické vytvorenie profilu
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

COMMENT ON TABLE profiles IS 'Profily používateľov prepojené s auth.users';

-- =====================================================
-- STRÁNKY (AI generované)
-- =====================================================

CREATE TABLE pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Obsah
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content JSONB DEFAULT '{}',     -- Plate editor JSON
  html_content TEXT,              -- Renderovaný HTML (cache)
  
  -- SEO
  meta_title TEXT,
  meta_description TEXT,
  
  -- Nastavenia
  is_homepage BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  
  -- AI generovanie
  ai_prompt TEXT,                 -- Pôvodný prompt
  ai_generated BOOLEAN DEFAULT false,
  
  -- Meta
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(parish_id, slug)
);

CREATE INDEX idx_pages_parish ON pages(parish_id);
CREATE INDEX idx_pages_published ON pages(is_published) WHERE is_published = true;

COMMENT ON TABLE pages IS 'Stránky farností (AI generované alebo manuálne)';

-- =====================================================
-- PRÍSPEVKY (Články, Oznamy)
-- =====================================================

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  
  -- Obsah
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT,
  content JSONB DEFAULT '{}',     -- Plate editor JSON
  featured_image TEXT,            -- URL na B2 storage
  
  -- Klasifikácia
  type post_type DEFAULT 'news',
  status post_status DEFAULT 'draft',
  
  -- Dátumy
  published_at TIMESTAMPTZ,
  
  -- SEO
  meta_title TEXT,
  meta_description TEXT,
  
  -- Štatistiky
  view_count INTEGER DEFAULT 0,
  
  -- Meta
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(parish_id, slug)
);

CREATE INDEX idx_posts_parish ON posts(parish_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_type ON posts(type);
CREATE INDEX idx_posts_published ON posts(published_at DESC) 
  WHERE status = 'published';

COMMENT ON TABLE posts IS 'Články, oznamy a homílie';

-- =====================================================
-- SV. OMŠE
-- =====================================================

CREATE TABLE masses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Čas
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  -- 0 = Nedeľa, 1 = Pondelok, ... 6 = Sobota
  time TIME NOT NULL,
  
  -- Detaily
  location TEXT,                  -- Kostol, kaplnka...
  language TEXT DEFAULT 'sk',
  intention TEXT,
  note TEXT,
  
  -- Špeciálne dátumy (pre jednorázové zmeny)
  special_date DATE,
  is_cancelled BOOLEAN DEFAULT false,
  
  -- Poradie zobrazenia
  display_order INTEGER DEFAULT 0,
  
  -- Meta
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_masses_parish ON masses(parish_id);
CREATE INDEX idx_masses_day ON masses(day_of_week, time);

COMMENT ON TABLE masses IS 'Rozvrh sv. omší';
COMMENT ON COLUMN masses.day_of_week IS '0=Nedeľa, 1=Pondelok, ..., 6=Sobota';

-- =====================================================
-- UDALOSTI
-- =====================================================

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Obsah
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  image_url TEXT,
  
  -- Čas
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ,
  all_day BOOLEAN DEFAULT false,
  
  -- Opakovanie (pre pravidelné udalosti)
  recurring JSONB,
  -- { frequency: 'weekly'|'monthly'|'yearly', interval: 1, until: date }
  
  -- Meta
  is_published BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_events_parish ON events(parish_id);
CREATE INDEX idx_events_date ON events(start_at);

COMMENT ON TABLE events IS 'Farské udalosti a akcie';

-- =====================================================
-- MÉDIÁ (Súbory na B2)
-- =====================================================

CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES profiles(id),
  
  -- Súbor
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,        -- Cesta v B2 buckete
  url TEXT NOT NULL,              -- Verejná URL
  
  -- Metadata
  mime_type TEXT,
  size_bytes BIGINT,
  width INTEGER,
  height INTEGER,
  
  -- Organizácia
  folder TEXT DEFAULT 'general',
  alt_text TEXT,
  
  -- Meta
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_media_parish ON media(parish_id);
CREATE INDEX idx_media_folder ON media(parish_id, folder);

COMMENT ON TABLE media IS 'Médiá uložené v Backblaze B2';

-- =====================================================
-- UPDATED_AT TRIGGER
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplikuj trigger na všetky tabuľky
CREATE TRIGGER update_dioceses_updated_at BEFORE UPDATE ON dioceses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parishes_updated_at BEFORE UPDATE ON parishes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON pages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_masses_updated_at BEFORE UPDATE ON masses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SEED: Žilinská diecéza (pilot)
-- =====================================================

INSERT INTO dioceses (name, slug, domain, country) VALUES
  ('Žilinská diecéza', 'dcza', 'dcza.sk', 'SK');

-- =====================================================
-- Hotovo!
-- =====================================================
