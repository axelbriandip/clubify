-- =====================================================================
-- Clubify — Migración 007: Configuración comercial de plataforma
-- Ejecutar en el SQL Editor de Supabase (idempotente).
-- =====================================================================

create table if not exists public.platform_settings (
  id                   int primary key default 1 check (id = 1),
  sales_whatsapp       text,
  sales_email          text,
  instagram_url        text,
  show_prices          boolean not null default true,
  basic_price_ars      int check (basic_price_ars is null or basic_price_ars >= 0),
  pro_price_ars        int check (pro_price_ars is null or pro_price_ars >= 0),
  billing_period_label text not null default 'por mes',
  trial_days           int check (trial_days is null or (trial_days >= 0 and trial_days <= 90)),
  pricing_note         text,
  demo_club_slug       text,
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
