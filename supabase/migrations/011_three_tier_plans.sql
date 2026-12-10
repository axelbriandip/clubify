-- =====================================================================
-- Migración 011: Arquitectura de 3 planes (Plan Base, Plan Club, Plan Pro)
-- =====================================================================
-- 1. Extiende el enum public.plan_type agregando 'CLUB' de forma idempotente.
--    Se mantiene 'BASICO' -> Plan Base, 'CLUB' -> Plan Club, 'PRO' -> Plan Pro
--    para preservar 100% retrocompatibilidad con clubes existentes.
--    Nota: ALTER TYPE ... ADD VALUE debe ejecutarse fuera de bloques DO/BEGIN.
alter type public.plan_type add value if not exists 'CLUB';

-- 2. Precios mensuales (ARS y USD) para el nuevo Plan Club en platform_settings.
alter table public.platform_settings
  add column if not exists club_price_ars int check (club_price_ars is null or club_price_ars >= 0),
  add column if not exists club_price_usd int check (club_price_usd is null or club_price_usd >= 0);
