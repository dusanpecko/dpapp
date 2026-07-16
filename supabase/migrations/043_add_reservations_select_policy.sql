-- Add SELECT policy for reservations table
-- This allows public users to read reservations to check availability

CREATE POLICY "Public read reservations for availability" ON reservations
  FOR SELECT
  USING (true);
