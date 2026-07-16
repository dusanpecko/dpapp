-- =====================================================
-- PAROCHIA.ONE - Udalosti
-- Migrácia 031: Rozšírenie tabuľky events
-- =====================================================

-- 1. Premenovanie existujúcich stĺpcov pre konzistenciu s návrhom (ak je potrebné)
-- Ponechávame parish_id kvôli existujúcim RLS funkciám a konzistencii v DB
-- Ale premenujeme časové údaje a status

ALTER TABLE events RENAME COLUMN start_at TO start_datetime;
ALTER TABLE events RENAME COLUMN end_at TO end_datetime;
ALTER TABLE events RENAME COLUMN is_published TO published;

-- 2. Pridanie nových stĺpcov
ALTER TABLE events 
  ADD COLUMN IF NOT EXISTS recurrence_rule TEXT,
  ADD COLUMN IF NOT EXISTS linked_article_id UUID REFERENCES posts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS linked_component_id UUID REFERENCES pages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS external_link TEXT,
  ADD COLUMN IF NOT EXISTS google_event_id TEXT,
  ADD COLUMN IF NOT EXISTS google_calendar_id TEXT;

-- 3. Vyčistenie starého stĺpca (voliteľné, ale recurring bol JSONB, teraz chceme TEXT RRULE)
-- COMMENT ON COLUMN events.recurrence_rule IS 'iCal RRULE formát (napr. FREQ=WEEKLY;BYDAY=SU)';

-- 4. Indexy pre prepojenia
CREATE INDEX IF NOT EXISTS idx_events_linked_article ON events(linked_article_id);
CREATE INDEX IF NOT EXISTS idx_events_linked_component ON events(linked_component_id);
CREATE INDEX IF NOT EXISTS idx_events_google_id ON events(google_event_id);

-- 5. RLS (ak by chýbalo, ale v 001/002 už bolo, len overíme premenované stĺpce)
-- Väčšina politík používa parish_id, čo sme nemenili.

-- 6. Komentár
COMMENT ON TABLE events IS 'Farské udalosti a akcie s podporou opakovania a externých prepojení';
