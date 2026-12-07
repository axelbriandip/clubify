-- =====================================================================
-- Clubify — Migración 002: Clubes rivales y categorías de partidos
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Catálogo de clubes rivales por club
-- ---------------------------------------------------------------------
create table if not exists public.club_rivals (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  name        text not null,
  logo_url    text,
  created_at  timestamptz not null default now()
);

create index if not exists idx_club_rivals_club
  on public.club_rivals (club_id);

create unique index if not exists club_rivals_unique_name
  on public.club_rivals (club_id, lower(trim(name)));

alter table public.club_rivals enable row level security;

drop policy if exists club_rivals_select_public on public.club_rivals;
create policy club_rivals_select_public on public.club_rivals
  for select using (true);

drop policy if exists club_rivals_write on public.club_rivals;
create policy club_rivals_write on public.club_rivals
  for all to authenticated
  using (public.can_write_club(club_id))
  with check (public.can_write_club(club_id));

-- ---------------------------------------------------------------------
-- 2. Catálogo de categorías de partidos por club
-- ---------------------------------------------------------------------
create table if not exists public.match_categories (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now()
);

create index if not exists idx_match_categories_club
  on public.match_categories (club_id);

create unique index if not exists match_categories_unique_name
  on public.match_categories (club_id, lower(trim(name)));

alter table public.match_categories enable row level security;

drop policy if exists match_categories_select_public on public.match_categories;
create policy match_categories_select_public on public.match_categories
  for select using (true);

drop policy if exists match_categories_write on public.match_categories;
create policy match_categories_write on public.match_categories
  for all to authenticated
  using (public.can_write_club(club_id))
  with check (public.can_write_club(club_id));

-- ---------------------------------------------------------------------
-- 3. Columnas nuevas en public.matches (compatibles con filas previas)
-- ---------------------------------------------------------------------
alter table public.matches
  add column if not exists match_category_id uuid references public.match_categories(id) on delete set null,
  add column if not exists category_name     text,
  add column if not exists home_rival_id     uuid references public.club_rivals(id) on delete set null,
  add column if not exists away_rival_id     uuid references public.club_rivals(id) on delete set null;
