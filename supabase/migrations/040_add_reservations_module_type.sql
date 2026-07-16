-- 040_add_reservations_module_type.sql
-- Add 'reservations' to module_type enum

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'module_type' AND e.enumlabel = 'reservations') THEN
        ALTER TYPE module_type ADD VALUE 'reservations';
    END IF;
END
$$;
