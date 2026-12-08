-- =====================================================================
-- Clubify — Migración 010: Bajada institucional opcional en Footer
-- Ejecutar en el SQL Editor de Supabase (idempotente).
-- =====================================================================

alter table public.clubs
  add column if not exists footer_tagline text;

alter table public.clubs
  drop constraint if exists clubs_footer_tagline_check;

alter table public.clubs
  add constraint clubs_footer_tagline_check
  check (footer_tagline is null or char_length(footer_tagline) <= 100);
