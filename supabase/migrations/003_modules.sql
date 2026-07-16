-- =====================================================
-- PAROCHIA.ONE - Rozšírené moduly
-- Migrácia 003: Newsletter, Formuláre, Sviatosti
-- =====================================================

-- =====================================================
-- NEWSLETTER SUBSCRIBERS
-- =====================================================

CREATE TABLE newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Kontakt
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  
  -- Status
  is_confirmed BOOLEAN DEFAULT false,
  confirmation_token UUID DEFAULT uuid_generate_v4(),
  confirmed_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  
  -- Meta
  source TEXT DEFAULT 'website',  -- website, form, import
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(parish_id, email)
);

CREATE INDEX idx_newsletter_parish ON newsletter_subscribers(parish_id);
CREATE INDEX idx_newsletter_confirmed ON newsletter_subscribers(is_confirmed) 
  WHERE is_confirmed = true AND unsubscribed_at IS NULL;

COMMENT ON TABLE newsletter_subscribers IS 'Odberatelia farského newslettera';

-- =====================================================
-- NEWSLETTER CAMPAIGNS
-- =====================================================

CREATE TABLE newsletter_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Obsah
  subject TEXT NOT NULL,
  content JSONB DEFAULT '{}',     -- Plate editor JSON
  html_content TEXT,              -- Renderovaný HTML
  
  -- Status
  status TEXT DEFAULT 'draft',    -- draft, scheduled, sending, sent
  scheduled_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  
  -- Štatistiky
  recipients_count INTEGER DEFAULT 0,
  opens_count INTEGER DEFAULT 0,
  clicks_count INTEGER DEFAULT 0,
  
  -- Meta
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_campaigns_parish ON newsletter_campaigns(parish_id);

-- =====================================================
-- FORMULÁRE (dynamické)
-- =====================================================

CREATE TABLE forms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Základné info
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  
  -- Schéma formulára (JSON Schema)
  fields JSONB NOT NULL DEFAULT '[]',
  -- [{ name, type, label, required, options, validation }]
  
  -- Nastavenia
  settings JSONB DEFAULT '{}',
  -- { submitButtonText, successMessage, emailNotification, maxSubmissions }
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  opens_at TIMESTAMPTZ,
  closes_at TIMESTAMPTZ,
  
  -- Meta
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(parish_id, slug)
);

CREATE INDEX idx_forms_parish ON forms(parish_id);

COMMENT ON TABLE forms IS 'Dynamické formuláre (prihlášky, registrácie...)';

-- =====================================================
-- FORM SUBMISSIONS
-- =====================================================

CREATE TABLE form_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Odpovede
  data JSONB NOT NULL DEFAULT '{}',
  
  -- Kontakt (ak je v dátach)
  email TEXT,
  name TEXT,
  
  -- Status
  status TEXT DEFAULT 'new',      -- new, reviewed, approved, rejected
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  
  -- Meta
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_submissions_form ON form_submissions(form_id);
CREATE INDEX idx_submissions_parish ON form_submissions(parish_id);
CREATE INDEX idx_submissions_status ON form_submissions(status);

COMMENT ON TABLE form_submissions IS 'Odpovede na formuláre';

-- =====================================================
-- SVIATOSTI - Prihlášky
-- =====================================================

-- Typ sviatosti
CREATE TYPE sacrament_type AS ENUM (
  'baptism',            -- Krst
  'first_communion',    -- Prvé sv. prijímanie
  'confirmation',       -- Birmovka
  'marriage',           -- Sobáš
  'anointing'           -- Pomazanie chorých
);

CREATE TABLE sacrament_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Typ sviatosti
  sacrament_type sacrament_type NOT NULL,
  
  -- Rok/Cyklus
  year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()),
  
  -- Údaje kandidáta
  candidate_first_name TEXT NOT NULL,
  candidate_last_name TEXT NOT NULL,
  candidate_birth_date DATE,
  candidate_birth_place TEXT,
  candidate_address JSONB,
  
  -- Kontaktná osoba (rodič/zákonný zástupca)
  contact_first_name TEXT,
  contact_last_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_relation TEXT,          -- mother, father, guardian
  
  -- Ďalšie údaje (flexibilné)
  additional_data JSONB DEFAULT '{}',
  -- Pre birmovku: birmovné meno, krstný rodič...
  -- Pre sobáš: údaje partnera...
  
  -- Status
  status TEXT DEFAULT 'pending',  -- pending, approved, completed, cancelled
  
  -- Dokumenty
  documents JSONB DEFAULT '[]',
  -- [{ name, url, uploaded_at }]
  
  -- Poznámky
  notes TEXT,
  
  -- Meta
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sacraments_parish ON sacrament_registrations(parish_id);
CREATE INDEX idx_sacraments_type ON sacrament_registrations(sacrament_type);
CREATE INDEX idx_sacraments_year ON sacrament_registrations(year);
CREATE INDEX idx_sacraments_status ON sacrament_registrations(status);

COMMENT ON TABLE sacrament_registrations IS 'Prihlášky na sviatosti (krst, birmovka...)';

-- =====================================================
-- DOBROVOĽNÍCI
-- =====================================================

CREATE TABLE volunteers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id),  -- Ak je registrovaný
  
  -- Kontakt
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  
  -- Oblasti záujmu
  interests TEXT[],
  -- ['liturgia', 'katecheza', 'charita', 'mládež', 'spevokol', ...]
  
  -- Dostupnosť
  availability JSONB DEFAULT '{}',
  -- { monday: true, tuesday: false, ... }
  
  -- Status
  status TEXT DEFAULT 'active',   -- pending, active, inactive
  
  -- Poznámky
  notes TEXT,
  skills TEXT,
  
  -- Meta
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_volunteers_parish ON volunteers(parish_id);
CREATE INDEX idx_volunteers_status ON volunteers(status);

COMMENT ON TABLE volunteers IS 'Databáza dobrovoľníkov farnosti';

-- =====================================================
-- GALÉRIE
-- =====================================================

CREATE TABLE galleries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_id UUID NOT NULL REFERENCES parishes(id) ON DELETE CASCADE,
  
  -- Info
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  cover_image_id UUID REFERENCES media(id),
  
  -- Status
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  
  -- Meta
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(parish_id, slug)
);

CREATE TABLE gallery_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gallery_id UUID NOT NULL REFERENCES galleries(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  
  -- Poradie
  sort_order INTEGER DEFAULT 0,
  
  -- Popis
  caption TEXT,
  
  -- Meta
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_galleries_parish ON galleries(parish_id);
CREATE INDEX idx_gallery_items_gallery ON gallery_items(gallery_id);

-- =====================================================
-- RLS pre nové tabuľky
-- =====================================================

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sacrament_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;

-- Newsletter
CREATE POLICY "Members can view newsletter data"
  ON newsletter_subscribers FOR SELECT
  USING (belongs_to_parish(parish_id));

CREATE POLICY "Editor can manage subscribers"
  ON newsletter_subscribers FOR ALL
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Campaigns
CREATE POLICY "Members can view campaigns"
  ON newsletter_campaigns FOR SELECT
  USING (belongs_to_parish(parish_id));

CREATE POLICY "Editor can manage campaigns"
  ON newsletter_campaigns FOR ALL
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Forms - verejné aktívne
CREATE POLICY "Active forms are public"
  ON forms FOR SELECT
  USING (is_active = true);

CREATE POLICY "Editor can manage forms"
  ON forms FOR ALL
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Form submissions - len členovia
CREATE POLICY "Members can view submissions"
  ON form_submissions FOR SELECT
  USING (belongs_to_parish(parish_id));

-- Verejné vkladanie
CREATE POLICY "Anyone can submit forms"
  ON form_submissions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Editor can manage submissions"
  ON form_submissions FOR UPDATE
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Sacraments
CREATE POLICY "Members can view registrations"
  ON sacrament_registrations FOR SELECT
  USING (belongs_to_parish(parish_id));

CREATE POLICY "Editor can manage registrations"
  ON sacrament_registrations FOR ALL
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Volunteers
CREATE POLICY "Members can view volunteers"
  ON volunteers FOR SELECT
  USING (belongs_to_parish(parish_id));

CREATE POLICY "Editor can manage volunteers"
  ON volunteers FOR ALL
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Galleries - publikované sú verejné
CREATE POLICY "Published galleries are public"
  ON galleries FOR SELECT
  USING (is_published = true);

CREATE POLICY "Members can view all galleries"
  ON galleries FOR SELECT
  USING (belongs_to_parish(parish_id));

CREATE POLICY "Editor can manage galleries"
  ON galleries FOR ALL
  USING (belongs_to_parish(parish_id) AND has_role('editor'));

-- Gallery items
CREATE POLICY "Gallery items are public for published"
  ON gallery_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM galleries g 
      WHERE g.id = gallery_id AND g.is_published = true
    )
  );

CREATE POLICY "Editor can manage gallery items"
  ON gallery_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM galleries g 
      WHERE g.id = gallery_id 
      AND belongs_to_parish(g.parish_id) 
      AND has_role('editor')
    )
  );

-- =====================================================
-- Updated_at triggers
-- =====================================================

CREATE TRIGGER update_newsletters_updated_at BEFORE UPDATE ON newsletter_campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_forms_updated_at BEFORE UPDATE ON forms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sacraments_updated_at BEFORE UPDATE ON sacrament_registrations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_volunteers_updated_at BEFORE UPDATE ON volunteers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_galleries_updated_at BEFORE UPDATE ON galleries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- Hotovo!
-- =====================================================
