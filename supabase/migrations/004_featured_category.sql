-- =====================================================================
-- Clubify — Migración 004: Categoría destacada en Inicio (Plantel Destacado)
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

alter table public.clubs
  add column if not exists featured_category_id uuid
  references public.categories(id) on delete set null;

create index if not exists idx_clubs_featured_category
  on public.clubs (featured_category_id);
