-- =====================================================================
-- Clubify — Migración 003: Posiciones y cargos por disciplina (Planteles)
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Catálogo de posiciones (PLAYER) y cargos de CT (STAFF) por disciplina
-- ---------------------------------------------------------------------
create table if not exists public.discipline_roles (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  discipline_id  uuid not null references public.disciplines(id) on delete cascade,
  member_type    public.member_type not null,
  name           text not null,
  display_order  int not null default 0,
  created_at     timestamptz not null default now()
);

create index if not exists idx_discipline_roles_lookup
  on public.discipline_roles (club_id, discipline_id, member_type, display_order);

create unique index if not exists discipline_roles_unique_name
  on public.discipline_roles (discipline_id, member_type, lower(trim(name)));

alter table public.discipline_roles enable row level security;

drop policy if exists discipline_roles_select_public on public.discipline_roles;
create policy discipline_roles_select_public on public.discipline_roles
  for select using (true);

drop policy if exists discipline_roles_write on public.discipline_roles;
create policy discipline_roles_write on public.discipline_roles
  for all to authenticated
  using (public.can_write_club(club_id))
  with check (public.can_write_club(club_id));

-- ---------------------------------------------------------------------
-- 2. Referencia opcional en public.squad_members (position_or_role como snapshot)
-- ---------------------------------------------------------------------
alter table public.squad_members
  add column if not exists role_id uuid references public.discipline_roles(id) on delete set null;

create index if not exists idx_squad_members_role
  on public.squad_members (role_id);
