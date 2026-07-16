-- Fix RLS policy for reservations to allow both anonymous and authenticated users to create reservations

-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Public create reservation" ON reservations;

-- Create new policy that allows both anonymous (anon) and authenticated users to create reservations
CREATE POLICY "Public create reservation" ON reservations
  FOR INSERT 
  WITH CHECK (true);

-- This policy now allows:
-- - Anonymous users (anon role) to create reservations
-- - Authenticated users to create reservations
-- - The WITH CHECK (true) means no additional restrictions on the data being inserted
