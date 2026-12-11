-- =====================================================================
-- Migración 015: Galería de noticias por plan + portada por defecto
-- Idempotente: segura para ejecutar en el SQL Editor de Supabase.
-- =====================================================================

-- 1. Galería ordenada de imágenes en public.news (image_url sigue siendo la #1)
alter table public.news
  add column if not exists gallery_images jsonb
    check (gallery_images is null or jsonb_typeof(gallery_images) = 'array');

-- 2. Portada por defecto para noticias sin foto en public.clubs
alter table public.clubs
  add column if not exists default_news_image_mode text not null default 'AUTO'
    check (default_news_image_mode in ('AUTO', 'CUSTOM')),
  add column if not exists default_news_image_url text;
