-- =====================================================================
-- Clubify — Migración 005: Portada de secciones internas
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

alter table public.clubs
  add column if not exists section_banner_url text;
