-- =====================================================================
-- Migración 013: Fase 1 de mejoras UX en Panel Club y Sitio Público
-- =====================================================================
-- 1. Reencuadre y zoom en Hero Slides (mismo esquema que section_banners):
--    image_x / image_y (0..100, default 50), image_zoom (1..2, default 1.0)
alter table public.hero_slides
  add column if not exists image_x numeric(5,2) not null default 50
    check (image_x >= 0 and image_x <= 100),
  add column if not exists image_y numeric(5,2) not null default 50
    check (image_y >= 0 and image_y <= 100),
  add column if not exists image_zoom numeric(4,2) not null default 1.0
    check (image_zoom >= 1 and image_zoom <= 2);

-- 2. Género en autoridades para adaptar cargos habituales (Presidente/a, etc.)
alter table public.club_authorities
  add column if not exists gender text not null default 'M'
    check (gender in ('M', 'F', 'N'));

-- 3. Visibilidad de secciones públicas del club (null = todas activas)
alter table public.clubs
  add column if not exists visible_sections jsonb
    check (visible_sections is null or jsonb_typeof(visible_sections) = 'object');
