-- =====================================================================
-- Migración 012: Contenidos editables de Landing en platform_settings
-- =====================================================================
-- Agrega columnas jsonb opcionales (default null) para personalizar desde
-- /superadmin/configuracion sin perder los fallbacks multi-idioma por defecto:
--   - plan_taglines: bajadas debajo del precio de Plan Base, Club y Pro
--   - plan_features: filas editables y reordenables de las cards de planes
--   - landing_faqs: preguntas frecuentes activas/ocultas y reordenables

alter table public.platform_settings
  add column if not exists plan_taglines jsonb
    check (plan_taglines is null or jsonb_typeof(plan_taglines) = 'object'),
  add column if not exists plan_features jsonb
    check (plan_features is null or jsonb_typeof(plan_features) = 'array'),
  add column if not exists landing_faqs jsonb
    check (landing_faqs is null or jsonb_typeof(landing_faqs) = 'array');
