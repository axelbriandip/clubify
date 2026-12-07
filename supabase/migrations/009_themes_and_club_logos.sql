-- =====================================================================
-- Clubify — Migración 009: Tema Claro/Oscuro y Visibilidad de Escudos
-- Ejecutar en el SQL Editor de Supabase (idempotente).
-- =====================================================================

alter table public.clubs
  add column if not exists default_theme text not null default 'light';

alter table public.clubs
  drop constraint if exists clubs_default_theme_check;

alter table public.clubs
  add constraint clubs_default_theme_check
  check (default_theme in ('light', 'dark'));

alter table public.clubs
  add column if not exists logo_on_light text not null default 'auto';

alter table public.clubs
  drop constraint if exists clubs_logo_on_light_check;

alter table public.clubs
  add constraint clubs_logo_on_light_check
  check (logo_on_light in ('auto', 'original', 'black', 'white'));

alter table public.clubs
  add column if not exists logo_on_dark text not null default 'auto';

alter table public.clubs
  drop constraint if exists clubs_logo_on_dark_check;

alter table public.clubs
  add constraint clubs_logo_on_dark_check
  check (logo_on_dark in ('auto', 'original', 'white', 'black'));
