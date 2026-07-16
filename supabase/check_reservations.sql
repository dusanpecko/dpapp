-- Check reservations for February 9, 2026
SELECT 
    id,
    priest_id,
    type_id,
    reservation_date,
    start_time,
    end_time,
    status,
    client_name,
    client_email
FROM reservations
WHERE reservation_date = '2026-02-09'
ORDER BY start_time;
