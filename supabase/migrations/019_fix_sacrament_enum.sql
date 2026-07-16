-- Oprava enum sacrament_type
-- Problém: Existujú dve definície tohto enumu (v 003 a 010).
-- Ak bola v DB aplikovaná verzia z 003, chýbajú jej hodnoty používané v 010 (napr. 'eucharist', 'penance').
-- Tento skript bezpečne doplní chýbajúce hodnoty.

-- Postgres neumožňuje IF NOT EXISTS pri ADD VALUE priamo jednoducho v starších verziách, ale Supabase áno (v 12+).
-- Pre istotu použijeme blok s exception, alebo ALTER TYPE ADD VALUE IF NOT EXISTS.

ALTER TYPE sacrament_type ADD VALUE IF NOT EXISTS 'eucharist';
ALTER TYPE sacrament_type ADD VALUE IF NOT EXISTS 'penance';
ALTER TYPE sacrament_type ADD VALUE IF NOT EXISTS 'orders';
ALTER TYPE sacrament_type ADD VALUE IF NOT EXISTS 'matrimony';
