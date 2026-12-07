-- =====================================================================
-- Clubify — Migración 008: Internacionalización, Multi-moneda y Zona Horaria
-- Ejecutar en el SQL Editor de Supabase (idempotente).
-- =====================================================================

alter table public.clubs
  add column if not exists locale text not null default 'es-AR';

alter table public.clubs
  drop constraint if exists clubs_locale_check;

alter table public.clubs
  add constraint clubs_locale_check
  check (locale in ('es-AR', 'es-ES', 'en'));

alter table public.clubs
  add column if not exists timezone text not null default 'America/Argentina/Buenos_Aires';

alter table public.platform_settings
  add column if not exists basic_price_usd int;

alter table public.platform_settings
  drop constraint if exists platform_settings_basic_price_usd_check;

alter table public.platform_settings
  add constraint platform_settings_basic_price_usd_check
  check (basic_price_usd is null or basic_price_usd >= 0);

alter table public.platform_settings
  add column if not exists pro_price_usd int;

alter table public.platform_settings
  drop constraint if exists platform_settings_pro_price_usd_check;

alter table public.platform_settings
  add constraint platform_settings_pro_price_usd_check
  check (pro_price_usd is null or pro_price_usd >= 0);
