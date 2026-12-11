-- =====================================================================
-- Clubify — Esquema de base de datos (Supabase / PostgreSQL)
-- Fase 1: tablas, índices, storage bucket y políticas RLS.
-- Ejecutar completo en el SQL Editor de Supabase (idempotente en lo posible).
--
-- Bootstrap del primer SUPERADMIN (después de crear el usuario en Auth):
--   insert into public.profiles (id, role, email, first_name, last_name)
--   values ('<auth.users.id>', 'SUPERADMIN', 'tu@email.com', 'Nombre', 'Apellido');
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Tipos enumerados
-- ---------------------------------------------------------------------
do $$ begin
  create type public.plan_type as enum ('BASICO', 'CLUB', 'PRO');
exception when duplicate_object then null; end $$;
alter type public.plan_type add value if not exists 'CLUB';

do $$ begin
  create type public.club_status as enum ('TRIAL', 'ACTIVO', 'SUSPENDIDO');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.user_role as enum ('SUPERADMIN', 'ADMIN_CLUB');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.match_type as enum ('RESULTADO', 'PROXIMO');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.member_type as enum ('PLAYER', 'STAFF');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.dominant_side as enum ('DERECHO', 'IZQUIERDO', 'AMBIDIESTRO');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------
create table if not exists public.clubs (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  short_name         text,
  slug               text not null unique
                       check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  plan_type          public.plan_type   not null default 'BASICO',
  status             public.club_status not null default 'TRIAL',
  plan_start_date    date,
  plan_end_date      date,
  next_payment_date  date,
  notes              text,
  logo_original_url  text,
  logo_white_url     text,
  logo_black_url     text,
  primary_color      text not null default '#0f172a'
                       check (primary_color ~* '^#[0-9a-f]{6}$'),
  secondary_color    text
                       check (secondary_color is null or secondary_color ~* '^#[0-9a-f]{6}$'),
  custom_domain      text unique,
  section_banner_url text,
  section_banners    jsonb not null default '{}'::jsonb,
  locale             text not null default 'es-AR'
                       check (locale in ('es-AR', 'es-ES', 'en')),
  timezone           text not null default 'America/Argentina/Buenos_Aires',
  default_theme      text not null default 'light'
                       check (default_theme in ('light', 'dark')),
  logo_on_light      text not null default 'auto'
                       check (logo_on_light in ('auto', 'original', 'black', 'white')),
  logo_on_dark       text not null default 'auto'
                       check (logo_on_dark in ('auto', 'original', 'white', 'black')),
  footer_tagline     text
                       check (footer_tagline is null or char_length(footer_tagline) <= 100),
  visible_sections   jsonb
                       check (visible_sections is null or jsonb_typeof(visible_sections) = 'object'),
  default_news_image_mode text not null default 'AUTO'
                       check (default_news_image_mode in ('AUTO', 'CUSTOM')),
  default_news_image_url text,
  created_at         timestamptz not null default now()
);

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  club_id     uuid references public.clubs(id) on delete cascade,
  role        public.user_role not null default 'ADMIN_CLUB',
  first_name  text,
  last_name   text,
  job_title   text,
  phone       text,
  email       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  -- ADMIN_CLUB siempre pertenece a un club; SUPERADMIN no.
  constraint profiles_role_club_chk check (
    (role = 'SUPERADMIN' and club_id is null) or
    (role = 'ADMIN_CLUB' and club_id is not null)
  )
);
-- 1 único usuario administrador por club (MVP)
create unique index if not exists profiles_one_admin_per_club
  on public.profiles (club_id) where role = 'ADMIN_CLUB';

create table if not exists public.payments (
  id              uuid primary key default gen_random_uuid(),
  club_id         uuid not null references public.clubs(id) on delete cascade,
  amount          numeric(12,2) not null check (amount >= 0),
  payment_date    date not null default current_date,
  period_covered  text,
  notes           text,
  created_at      timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  image_url      text,
  title          text,
  text           text,
  button_text    text,
  button_url     text,
  image_x        numeric(5,2) not null default 50 check (image_x >= 0 and image_x <= 100),
  image_y        numeric(5,2) not null default 50 check (image_y >= 0 and image_y <= 100),
  image_zoom     numeric(4,2) not null default 1.0 check (image_zoom >= 1 and image_zoom <= 2),
  display_order  int not null default 0
);

create table if not exists public.club_rivals (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  name        text not null,
  logo_url    text,
  created_at  timestamptz not null default now()
);

create table if not exists public.match_categories (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.matches (
  id                 uuid primary key default gen_random_uuid(),
  club_id            uuid not null references public.clubs(id) on delete cascade,
  match_type         public.match_type not null,
  display_order      int not null check (display_order between 1 and 3),
  match_category_id  uuid references public.match_categories(id) on delete set null,
  category_name      text,
  season             text,
  league             text,
  tournament         text,
  stage              text,
  match_date         timestamptz,
  home_rival_id      uuid references public.club_rivals(id) on delete set null,
  home_name          text,
  home_logo_url      text,
  home_goals         int check (home_goals is null or home_goals >= 0),
  away_rival_id      uuid references public.club_rivals(id) on delete set null,
  away_name          text,
  away_logo_url      text,
  away_goals         int check (away_goals is null or away_goals >= 0),
  unique (club_id, display_order)
);

create table if not exists public.club_authorities (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  first_name     text not null,
  last_name      text not null,
  role           text,
  gender         text not null default 'M' check (gender in ('M', 'F', 'N')),
  photo_url      text,
  display_order  int not null default 0
);

create table if not exists public.club_about_blocks (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  subtitle       text,
  paragraph      text,
  display_order  int not null default 0
);

create table if not exists public.club_history_milestones (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  date_label     text not null,
  title          text not null,
  subtitle       text,
  content        text,
  image_url      text,
  display_order  int not null default 0
);

create table if not exists public.club_contact (
  club_id         uuid primary key references public.clubs(id) on delete cascade,
  address         text,
  map_url         text,
  contact1_phone  text,
  contact1_role   text,
  contact2_phone  text,
  contact2_role   text,
  email           text,
  social_links    jsonb not null default '{}'::jsonb
);

create table if not exists public.disciplines (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  name           text not null,
  display_order  int not null default 0
);

create table if not exists public.categories (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  discipline_id  uuid not null references public.disciplines(id) on delete cascade,
  name           text not null,
  display_order  int not null default 0
);

-- Referencia circular opcional para el bloque Plantel Destacado del Home
alter table public.clubs
  add column if not exists featured_category_id uuid
  references public.categories(id) on delete set null;

create table if not exists public.discipline_role_groups (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  discipline_id  uuid not null references public.disciplines(id) on delete cascade,
  name           text not null,
  display_order  int not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists public.discipline_roles (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  discipline_id  uuid not null references public.disciplines(id) on delete cascade,
  group_id       uuid references public.discipline_role_groups(id) on delete set null,
  member_type    public.member_type not null,
  name           text not null,
  display_order  int not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists public.squad_members (
  id                uuid primary key default gen_random_uuid(),
  club_id           uuid not null references public.clubs(id) on delete cascade,
  category_id       uuid not null references public.categories(id) on delete cascade,
  member_type       public.member_type not null,
  first_name        text not null,
  last_name         text not null,
  gender            text not null default 'M' check (gender in ('M', 'F', 'N')),
  birth_date        date,
  role_id           uuid references public.discipline_roles(id) on delete set null,
  position_or_role  text,
  jersey_number     int check (jersey_number is null or jersey_number >= 0),
  photo_url         text,
  -- Campos habilitados solo en plan PRO (se validan en backend)
  birth_city        text,
  birth_country     text,
  dominant_side     public.dominant_side,
  biography         text,
  career_history    jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now(),
  -- El cuerpo técnico no tiene dorsal
  constraint squad_staff_no_jersey check (member_type = 'PLAYER' or jersey_number is null)
);

create table if not exists public.squad_member_categories (
  member_id   uuid not null references public.squad_members(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  club_id     uuid not null references public.clubs(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (member_id, category_id)
);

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

create table if not exists public.news_categories (
  id       uuid primary key default gen_random_uuid(),
  club_id  uuid not null references public.clubs(id) on delete cascade,
  name     text not null,
  slug     text not null,
  unique (club_id, slug)
);

create table if not exists public.news (
  id            uuid primary key default gen_random_uuid(),
  club_id       uuid not null references public.clubs(id) on delete cascade,
  category_id   uuid references public.news_categories(id) on delete set null,
  title         text not null,
  slug          text not null,
  subtitle      text,
  summary       text,
  content       text,
  image_url       text,
  gallery_images  jsonb check (gallery_images is null or jsonb_typeof(gallery_images) = 'array'),
  tags            text[] not null default '{}',
  is_featured   boolean not null default false,
  is_published  boolean not null default false,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  unique (club_id, slug)
);

create table if not exists public.membership_info (
  club_id            uuid primary key references public.clubs(id) on delete cascade,
  subtitle           text,
  paragraph          text,
  benefits           jsonb not null default '[]'::jsonb,
  faqs               jsonb not null default '[]'::jsonb,
  join_url_or_phone  text
);

create table if not exists public.sponsor_categories (
  id             uuid primary key default gen_random_uuid(),
  club_id        uuid not null references public.clubs(id) on delete cascade,
  name           text not null,
  display_order  int not null default 0
);

create table if not exists public.sponsors (
  id                   uuid primary key default gen_random_uuid(),
  club_id              uuid not null references public.clubs(id) on delete cascade,
  sponsor_category_id  uuid references public.sponsor_categories(id) on delete set null,
  name                 text not null,
  logo_url             text,
  website_url          text,
  display_order        int not null default 0
);

-- ---------------------------------------------------------------------
-- Índices
-- ---------------------------------------------------------------------
create index if not exists idx_clubs_featured_category on public.clubs (featured_category_id);
create index if not exists idx_payments_club           on public.payments (club_id, payment_date desc);
create index if not exists idx_hero_slides_club        on public.hero_slides (club_id, display_order);
create index if not exists idx_club_rivals_club        on public.club_rivals (club_id);
create unique index if not exists club_rivals_unique_name on public.club_rivals (club_id, lower(trim(name)));
create index if not exists idx_match_categories_club   on public.match_categories (club_id);
create unique index if not exists match_categories_unique_name on public.match_categories (club_id, lower(trim(name)));
create index if not exists idx_matches_club            on public.matches (club_id, display_order);
create index if not exists idx_authorities_club        on public.club_authorities (club_id, display_order);
create index if not exists idx_about_blocks_club       on public.club_about_blocks (club_id, display_order);
create index if not exists idx_history_club            on public.club_history_milestones (club_id, display_order);
create index if not exists idx_disciplines_club        on public.disciplines (club_id, display_order);
create index if not exists idx_categories_club         on public.categories (club_id);
create index if not exists idx_categories_discipline   on public.categories (discipline_id, display_order);
create index if not exists idx_discipline_roles_lookup on public.discipline_roles (club_id, discipline_id, member_type, display_order);
create unique index if not exists discipline_roles_unique_name on public.discipline_roles (discipline_id, member_type, lower(trim(name)));
create index if not exists idx_squad_club              on public.squad_members (club_id);
create index if not exists idx_squad_category          on public.squad_members (category_id);
create index if not exists idx_squad_members_role      on public.squad_members (role_id);
create index if not exists idx_news_categories_club    on public.news_categories (club_id);
create index if not exists idx_news_club_published     on public.news (club_id, is_published, published_at desc);
create index if not exists idx_news_category           on public.news (category_id);
create index if not exists idx_news_tags               on public.news using gin (tags);
create index if not exists idx_sponsor_categories_club on public.sponsor_categories (club_id, display_order);
create index if not exists idx_sponsors_club           on public.sponsors (club_id, display_order);
create index if not exists idx_sponsors_category       on public.sponsors (sponsor_category_id);
create index if not exists idx_profiles_club           on public.profiles (club_id);

-- ---------------------------------------------------------------------
-- Funciones auxiliares para RLS (SECURITY DEFINER evita recursión en profiles)
-- ---------------------------------------------------------------------
create or replace function public.is_superadmin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'SUPERADMIN' and is_active
  );
$$;

create or replace function public.current_club_id()
returns uuid
language sql stable security definer
set search_path = public
as $$
  select club_id from public.profiles
  where id = auth.uid() and role = 'ADMIN_CLUB' and is_active;
$$;

-- Lectura en el panel: SUPERADMIN o ADMIN_CLUB del club (aunque esté suspendido,
-- para que pueda ver el estado de su plan).
create or replace function public.can_read_club(cid uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select public.is_superadmin() or public.current_club_id() = cid;
$$;

-- Escritura: SUPERADMIN siempre; ADMIN_CLUB solo en su club y si no está SUSPENDIDO.
create or replace function public.can_write_club(cid uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select public.is_superadmin()
    or (
      public.current_club_id() = cid
      and exists (select 1 from public.clubs c where c.id = cid and c.status <> 'SUSPENDIDO')
    );
$$;

-- Extrae el club_id de la ruta de storage `{club_id}/{module}/{filename}`
create or replace function public.storage_path_club_id(path text)
returns uuid
language sql immutable
as $$
  select case
    when (storage.foldername(path))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then ((storage.foldername(path))[1])::uuid
    else null
  end;
$$;

-- ---------------------------------------------------------------------
-- Triggers de protección de columnas sensibles
-- ---------------------------------------------------------------------
-- Un ADMIN_CLUB no puede cambiar plan, estado, vigencias, notas internas, slug ni dominio.
create or replace function public.protect_club_columns()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_superadmin() then
    if new.plan_type         is distinct from old.plan_type
    or new.status            is distinct from old.status
    or new.plan_start_date   is distinct from old.plan_start_date
    or new.plan_end_date     is distinct from old.plan_end_date
    or new.next_payment_date is distinct from old.next_payment_date
    or new.notes             is distinct from old.notes
    or new.slug              is distinct from old.slug
    or new.custom_domain     is distinct from old.custom_domain then
      raise exception 'Solo un SUPERADMIN puede modificar plan, estado, vigencia, slug o dominio.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_club_columns on public.clubs;
create trigger trg_protect_club_columns
  before update on public.clubs
  for each row execute function public.protect_club_columns();

-- Un usuario no puede cambiar su propio rol, club ni estado activo.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_superadmin() then
    if new.role      is distinct from old.role
    or new.club_id   is distinct from old.club_id
    or new.is_active is distinct from old.is_active
    or new.id        is distinct from old.id then
      raise exception 'No podés modificar tu rol, club o estado.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_columns on public.profiles;
create trigger trg_protect_profile_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.clubs                   enable row level security;
alter table public.profiles                enable row level security;
alter table public.payments                enable row level security;
alter table public.hero_slides             enable row level security;
alter table public.club_rivals             enable row level security;
alter table public.match_categories        enable row level security;
alter table public.matches                 enable row level security;
alter table public.club_authorities        enable row level security;
alter table public.club_about_blocks       enable row level security;
alter table public.club_history_milestones enable row level security;
alter table public.club_contact            enable row level security;
alter table public.disciplines             enable row level security;
alter table public.categories              enable row level security;
alter table public.discipline_roles        enable row level security;
alter table public.squad_members           enable row level security;
alter table public.news_categories         enable row level security;
alter table public.news                    enable row level security;
alter table public.membership_info         enable row level security;
alter table public.sponsor_categories      enable row level security;
alter table public.sponsors                enable row level security;

-- clubs: lectura pública (el sitio público resuelve el slug y tema); escritura restringida
drop policy if exists clubs_select_public on public.clubs;
create policy clubs_select_public on public.clubs
  for select using (true);

drop policy if exists clubs_insert_superadmin on public.clubs;
create policy clubs_insert_superadmin on public.clubs
  for insert to authenticated with check (public.is_superadmin());

drop policy if exists clubs_update on public.clubs;
create policy clubs_update on public.clubs
  for update to authenticated
  using (public.can_write_club(id))
  with check (public.can_write_club(id));

drop policy if exists clubs_delete_superadmin on public.clubs;
create policy clubs_delete_superadmin on public.clubs
  for delete to authenticated using (public.is_superadmin());

-- profiles: cada usuario ve/edita el suyo; SUPERADMIN total
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_superadmin());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_superadmin())
  with check (id = auth.uid() or public.is_superadmin());

drop policy if exists profiles_insert_superadmin on public.profiles;
create policy profiles_insert_superadmin on public.profiles
  for insert to authenticated with check (public.is_superadmin());

drop policy if exists profiles_delete_superadmin on public.profiles;
create policy profiles_delete_superadmin on public.profiles
  for delete to authenticated using (public.is_superadmin());

-- payments: lectura para el club (solo lectura) y SUPERADMIN; escritura solo SUPERADMIN
drop policy if exists payments_select on public.payments;
create policy payments_select on public.payments
  for select to authenticated using (public.can_read_club(club_id));

drop policy if exists payments_write_superadmin on public.payments;
create policy payments_write_superadmin on public.payments
  for all to authenticated
  using (public.is_superadmin()) with check (public.is_superadmin());

-- Tablas de contenido: lectura pública (sitio web) + escritura por club / SUPERADMIN
do $$
declare
  t text;
  content_tables text[] := array[
    'hero_slides','club_rivals','match_categories','matches',
    'club_authorities','club_about_blocks',
    'club_history_milestones','club_contact','disciplines','categories',
    'discipline_roles','squad_members','squad_member_categories','news_categories','membership_info',
    'sponsor_categories','sponsors'
  ];
begin
  foreach t in array content_tables loop
    execute format('drop policy if exists %I on public.%I', t || '_select_public', t);
    execute format('create policy %I on public.%I for select using (true)',
                   t || '_select_public', t);

    execute format('drop policy if exists %I on public.%I', t || '_write', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using (public.can_write_club(club_id))
         with check (public.can_write_club(club_id))',
      t || '_write', t);
  end loop;
end $$;

-- news: el público solo ve las publicadas; el panel ve todas las de su club
drop policy if exists news_select_public on public.news;
create policy news_select_public on public.news
  for select using (
    (is_published and (published_at is null or published_at <= now()))
    or public.can_read_club(club_id)
  );

drop policy if exists news_write on public.news;
create policy news_write on public.news
  for all to authenticated
  using (public.can_write_club(club_id))
  with check (public.can_write_club(club_id));

alter table public.club_analytics_daily enable row level security;

drop policy if exists club_analytics_daily_select on public.club_analytics_daily;
create policy club_analytics_daily_select on public.club_analytics_daily
  for select to authenticated
  using (public.can_read_club(club_id));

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

  if p_day < (current_date - interval '1 day')::date
     or p_day > (current_date + interval '1 day')::date then
    return;
  end if;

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

-- ---------------------------------------------------------------------
-- Storage: bucket público `club-assets` (/{club_id}/{module}/{filename})
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'club-assets', 'club-assets', true,
  5242880, -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists club_assets_select on storage.objects;
create policy club_assets_select on storage.objects
  for select using (bucket_id = 'club-assets');

drop policy if exists club_assets_insert on storage.objects;
create policy club_assets_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'club-assets'
    and public.storage_path_club_id(name) is not null
    and public.can_write_club(public.storage_path_club_id(name))
  );

drop policy if exists club_assets_update on storage.objects;
create policy club_assets_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'club-assets'
    and public.storage_path_club_id(name) is not null
    and public.can_write_club(public.storage_path_club_id(name))
  )
  with check (
    bucket_id = 'club-assets'
    and public.storage_path_club_id(name) is not null
    and public.can_write_club(public.storage_path_club_id(name))
  );

drop policy if exists club_assets_delete on storage.objects;
create policy club_assets_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'club-assets'
    and public.storage_path_club_id(name) is not null
    and public.can_write_club(public.storage_path_club_id(name))
  );

-- ---------------------------------------------------------------------
-- Configuración comercial de plataforma (singleton id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.platform_settings (
  id                   int primary key default 1 check (id = 1),
  sales_whatsapp       text,
  sales_email          text,
  instagram_url        text,
  show_prices          boolean not null default true,
  basic_price_ars      int check (basic_price_ars is null or basic_price_ars >= 0),
  club_price_ars       int check (club_price_ars is null or club_price_ars >= 0),
  pro_price_ars        int check (pro_price_ars is null or pro_price_ars >= 0),
  basic_price_usd      int check (basic_price_usd is null or basic_price_usd >= 0),
  club_price_usd       int check (club_price_usd is null or club_price_usd >= 0),
  pro_price_usd        int check (pro_price_usd is null or pro_price_usd >= 0),
  billing_period_label text not null default 'por mes',
  trial_days           int check (trial_days is null or (trial_days >= 0 and trial_days <= 90)),
  pricing_note         text,
  demo_club_slug       text,
  plan_taglines        jsonb check (plan_taglines is null or jsonb_typeof(plan_taglines) = 'object'),
  plan_features        jsonb check (plan_features is null or jsonb_typeof(plan_features) = 'array'),
  landing_faqs         jsonb check (landing_faqs is null or jsonb_typeof(landing_faqs) = 'array'),
  updated_at           timestamptz not null default now()
);

alter table public.platform_settings enable row level security;

drop policy if exists platform_settings_select_public on public.platform_settings;
create policy platform_settings_select_public on public.platform_settings
  for select using (true);

drop policy if exists platform_settings_write_superadmin on public.platform_settings;
create policy platform_settings_write_superadmin on public.platform_settings
  for all to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());

insert into public.platform_settings (
  id,
  show_prices,
  basic_price_ars,
  pro_price_ars,
  billing_period_label,
  trial_days,
  pricing_note,
  demo_club_slug
)
values (
  1,
  true,
  null,
  null,
  'por mes',
  14,
  'Sin costos de instalación · Pago por transferencia',
  'santa-casaca-fc'
)
on conflict (id) do nothing;
