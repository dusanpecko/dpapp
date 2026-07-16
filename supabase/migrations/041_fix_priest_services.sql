-- 041_fix_priest_services.sql
-- This migration assigns all active reservation types to existing priests
-- that don't have any service assignments yet.

-- For each priest, assign all active reservation types from their parish
INSERT INTO reservation_priest_services (priest_id, type_id, room_id)
SELECT 
    rp.id as priest_id,
    rt.id as type_id,
    NULL as room_id
FROM reservation_priests rp
CROSS JOIN reservation_types rt
WHERE 
    rp.parish_id = rt.parish_id
    AND rp.is_active = true
    AND rt.is_active = true
    AND NOT EXISTS (
        -- Don't insert if this priest-type combination already exists
        SELECT 1 
        FROM reservation_priest_services rps
        WHERE rps.priest_id = rp.id 
        AND rps.type_id = rt.id
    );
