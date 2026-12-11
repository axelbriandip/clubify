-- =====================================================================
-- Migración 016: Planteles multi-categoría + Analítica diaria liviana
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

-- 1. Tabla puente multi-categoría para integrantes de Planteles
create table if not exists public.squad_member_categories (
  member_id   uuid not null references public.squad_members(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  club_id     uuid not null references public.clubs(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (member_id, category_id)
);

create index if not exists idx_squad_member_categories_lookup
  on public.squad_member_categories (club_id, category_id);

create index if not exists idx_squad_member_categories_member
  on public.squad_member_categories (member_id);

-- Backfill idempotente desde squad_members.category_id
insert into public.squad_member_categories (member_id, category_id, club_id)
select id, category_id, club_id
from public.squad_members
on conflict (member_id, category_id) do nothing;

alter table public.squad_member_categories enable row level security;

drop policy if exists squad_member_categories_select_public on public.squad_member_categories;
create policy squad_member_categories_select_public on public.squad_member_categories
  for select using (true);

drop policy if exists squad_member_categories_write on public.squad_member_categories;
create policy squad_member_categories_write on public.squad_member_categories
  for all to authenticated
  using (public.can_write_club(club_id))
  with check (public.can_write_club(club_id));

-- 2. Analítica propia liviana agregada por club, día y sección
create table if not exists public.club_analytics_daily (
  club_id            uuid not null references public.clubs(id) on delete cascade,
  day                date not null,
  section            text not null
                       check (section in ('inicio', 'club', 'planteles', 'noticias', 'socios')),
  visits             int not null default 0 check (visits >= 0),
  whatsapp_clicks    int not null default 0 check (whatsapp_clicks >= 0),
  share_clicks       int not null default 0 check (share_clicks >= 0),
  membership_clicks  int not null default 0 check (membership_clicks >= 0),
  updated_at         timestamptz not null default now(),
  primary key (club_id, day, section)
);

create index if not exists idx_club_analytics_daily_day
  on public.club_analytics_daily (day desc, club_id);

alter table public.club_analytics_daily enable row level security;

drop policy if exists club_analytics_daily_select on public.club_analytics_daily;
create policy club_analytics_daily_select on public.club_analytics_daily
  for select to authenticated
  using (public.can_read_club(club_id));

-- RPC segura para incrementar contadores desde el sitio público sin abrir RLS de escritura
create or replace function public.increment_club_analytics(
  p_club_id uuid,
  p_day     date,
  p_section text,
  p_metric  text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_club_id is null or p_day is null then
    return;
  end if;

  if p_section not in ('inicio', 'club', 'planteles', 'noticias', 'socios') then
    return;
  end if;

  if p_metric not in ('visits', 'whatsapp_clicks', 'share_clicks', 'membership_clicks') then
    return;
  end if;

  -- Tolerancia de +-1 día respecto a UTC por zonas horarias de clubes
  if p_day < (current_date - interval '1 day')::date
     or p_day > (current_date + interval '1 day')::date then
    return;
  end if;

  -- Solo registrar si el club existe y no está suspendido
  if not exists (
    select 1 from public.clubs
    where id = p_club_id and status <> 'SUSPENDIDO'
  ) then
    return;
  end if;

  insert into public.club_analytics_daily (
    club_id, day, section,
    visits, whatsapp_clicks, share_clicks, membership_clicks, updated_at
  )
  values (
    p_club_id,
    p_day,
    p_section,
    case when p_metric = 'visits' then 1 else 0 end,
    case when p_metric = 'whatsapp_clicks' then 1 else 0 end,
    case when p_metric = 'share_clicks' then 1 else 0 end,
    case when p_metric = 'membership_clicks' then 1 else 0 end,
    now()
  )
  on conflict (club_id, day, section) do update set
    visits = club_analytics_daily.visits + (case when p_metric = 'visits' then 1 else 0 end),
    whatsapp_clicks = club_analytics_daily.whatsapp_clicks + (case when p_metric = 'whatsapp_clicks' then 1 else 0 end),
    share_clicks = club_analytics_daily.share_clicks + (case when p_metric = 'share_clicks' then 1 else 0 end),
    membership_clicks = club_analytics_daily.membership_clicks + (case when p_metric = 'membership_clicks' then 1 else 0 end),
    updated_at = now();
end;
$$;

revoke all on function public.increment_club_analytics(uuid, date, text, text) from public;
grant execute on function public.increment_club_analytics(uuid, date, text, text) to anon, authenticated, service_role;
