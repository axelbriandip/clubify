-- =====================================================================
-- Migración 014: Grupos de posiciones por disciplina + género en Planteles
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

-- 1. Grupos / líneas configurables por disciplina (ej: Arqueros, Defensores...)
create table if not exists public.discipline_role_groups (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  discipline_id  uuid not null references public.disciplines(id) on delete cascade,
  name           text not null,
  display_order  int not null default 0,
  created_at     timestamptz not null default now()
);

create index if not exists idx_discipline_role_groups_lookup
  on public.discipline_role_groups (club_id, discipline_id, display_order);

create unique index if not exists discipline_role_groups_unique_name
  on public.discipline_role_groups (discipline_id, lower(trim(name)));

alter table public.discipline_role_groups enable row level security;

drop policy if exists discipline_role_groups_select_public on public.discipline_role_groups;
create policy discipline_role_groups_select_public on public.discipline_role_groups
  for select using (true);

drop policy if exists discipline_role_groups_write on public.discipline_role_groups;
create policy discipline_role_groups_write on public.discipline_role_groups
  for all to authenticated
  using (public.can_write_club(club_id))
  with check (public.can_write_club(club_id));

-- 2. Vincular opcionalmente cada posición/cargo a un grupo de la disciplina
alter table public.discipline_roles
  add column if not exists group_id uuid references public.discipline_role_groups(id) on delete set null;

create index if not exists idx_discipline_roles_group
  on public.discipline_roles (group_id);

-- 3. Género en integrantes (compatible hacia atrás: 'M' por defecto)
alter table public.squad_members
  add column if not exists gender text not null default 'M'
    check (gender in ('M', 'F', 'N'));
