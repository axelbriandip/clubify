-- =====================================================================
-- Clubify — Migración 006: Portadas individuales por sección (Pan & Zoom)
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

alter table public.clubs
  add column if not exists section_banners jsonb not null default '{}'::jsonb;
