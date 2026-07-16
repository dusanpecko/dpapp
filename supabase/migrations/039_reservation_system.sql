-- 039_reservation_system.sql

-- 1. Reservation Rooms
CREATE TABLE IF NOT EXISTS reservation_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  description TEXT,
  capacity INT DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for reservation_rooms
ALTER TABLE reservation_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for active rooms" ON reservation_rooms
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admin full access for rooms" ON reservation_rooms
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- 2. Reservation Types
CREATE TABLE IF NOT EXISTS reservation_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INT NOT NULL,
  buffer_minutes INT DEFAULT 5,
  
  color TEXT,
  requires_approval BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  custom_fields JSONB DEFAULT '[]',
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for reservation_types
ALTER TABLE reservation_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for active types" ON reservation_types
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admin full access for types" ON reservation_types
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- 3. Reservation Priests
CREATE TABLE IF NOT EXISTS reservation_priests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id), -- Link to optional system user
  
  name TEXT NOT NULL,
  title TEXT,
  email TEXT,
  phone TEXT,
  photo_url TEXT,
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for reservation_priests
ALTER TABLE reservation_priests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for active priests" ON reservation_priests
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admin full access for priests" ON reservation_priests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- 4. Reservation Priest Services (Bindings)
CREATE TABLE IF NOT EXISTS reservation_priest_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  priest_id UUID REFERENCES reservation_priests(id) ON DELETE CASCADE,
  type_id UUID REFERENCES reservation_types(id) ON DELETE CASCADE,
  room_id UUID REFERENCES reservation_rooms(id) ON DELETE CASCADE,
  
  UNIQUE(priest_id, type_id, room_id)
);

-- Enable RLS for reservation_priest_services
ALTER TABLE reservation_priest_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for services" ON reservation_priest_services
  FOR SELECT TO public USING (true);

CREATE POLICY "Admin full access for services" ON reservation_priest_services
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );


-- 5. Reservation Availability
CREATE TABLE IF NOT EXISTS reservation_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  priest_id UUID REFERENCES reservation_priests(id) ON DELETE CASCADE,
  
  day_of_week INT NOT NULL, -- 0 = Sunday, 1 = Monday, etc.
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  
  room_id UUID REFERENCES reservation_rooms(id), -- Optional constraint to specific room
  
  is_active BOOLEAN DEFAULT true,
  
  UNIQUE(priest_id, day_of_week, start_time) -- Basic conflict prevention constraint
);

-- Enable RLS for reservation_availability
ALTER TABLE reservation_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for availability" ON reservation_availability
  FOR SELECT TO public USING (is_active = true);

CREATE POLICY "Admin full access for availability" ON reservation_availability
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- 6. Reservation Exceptions
CREATE TABLE IF NOT EXISTS reservation_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  priest_id UUID REFERENCES reservation_priests(id) ON DELETE CASCADE,
  
  exception_date DATE NOT NULL,
  all_day BOOLEAN DEFAULT true,
  start_time TIME,
  end_time TIME,
  
  reason TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for reservation_exceptions
ALTER TABLE reservation_exceptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for exceptions" ON reservation_exceptions
  FOR SELECT TO public USING (true);

CREATE POLICY "Admin full access for exceptions" ON reservation_exceptions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- 7. Reservations
CREATE TABLE IF NOT EXISTS reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE,
  
  priest_id UUID REFERENCES reservation_priests(id),
  type_id UUID REFERENCES reservation_types(id),
  room_id UUID REFERENCES reservation_rooms(id),
  
  reservation_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,
  
  custom_data JSONB DEFAULT '{}',
  
  status TEXT DEFAULT 'pending', -- pending, confirmed, rejected, cancelled, completed
  
  client_note TEXT,
  priest_note TEXT,
  cancellation_reason TEXT,
  
  confirmation_sent_at TIMESTAMPTZ,
  reminder_sent_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  confirmed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ
);

-- Enable RLS for reservations
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

-- Note: Public can CREATE (insert) reservations, but can only read their own via token/session (requires more complex logic or just exposing via API functions with SECURITY DEFINER).
-- For now, allow INSERT for public (anon/authenticated) to enable the widget.
CREATE POLICY "Public create reservation" ON reservations
  FOR INSERT TO public 
  WITH CHECK (true);

-- Allow reading reservation by ID if you are admin OR (future) if you own it.
-- For simple MVP admin access:
CREATE POLICY "Admin full access for reservations" ON reservations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND (role = 'superadmin' OR role = 'admin')
    )
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_reservations_parish ON reservations(parish_id);
CREATE INDEX IF NOT EXISTS idx_reservations_priest ON reservations(priest_id);
CREATE INDEX IF NOT EXISTS idx_reservations_date ON reservations(reservation_date);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_availability_priest ON reservation_availability(priest_id);
CREATE INDEX IF NOT EXISTS idx_exceptions_priest_date ON reservation_exceptions(priest_id, exception_date);
