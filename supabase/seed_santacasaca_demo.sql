-- =====================================================================
-- Clubify — Seed Demo Completo e Idempotente: Santa Casaca FC
-- Usuario objetivo: santacasaca.rg@gmail.com
-- Ejecutar completo en el SQL Editor de Supabase.
-- =====================================================================

BEGIN;

DO $$
DECLARE
  v_club_id          uuid;
  v_club_display     text;
  v_club_logo        text;

  -- Rivales
  v_rival_camioneros uuid;
  v_rival_cuervos    uuid;
  v_rival_talleres   uuid;
  v_rival_victoria   uuid;
  v_rival_petrolero  uuid;

  -- Categorías de partidos
  v_mcat_primera     uuid;
  v_mcat_reserva     uuid;
  v_mcat_basquet     uuid;
  v_mcat_voley       uuid;

  -- Disciplinas
  v_disc_futbol      uuid;
  v_disc_basquet     uuid;
  v_disc_voley       uuid;

  -- Categorías de Planteles
  v_cat_fut_primera  uuid;
  v_cat_fut_reserva  uuid;
  v_cat_fut_sub17    uuid;
  v_cat_bas_primera  uuid;
  v_cat_bas_u17      uuid;
  v_cat_vol_primera  uuid;

  -- Posiciones y cargos (discipline_roles)
  v_rol_fut_arq      uuid;
  v_rol_fut_def      uuid;
  v_rol_fut_med      uuid;
  v_rol_fut_del      uuid;
  v_rol_fut_dt       uuid;
  v_rol_fut_pf       uuid;
  v_rol_fut_ea       uuid;

  v_rol_bas_base     uuid;
  v_rol_bas_esc      uuid;
  v_rol_bas_alero    uuid;
  v_rol_bas_ap       uuid;
  v_rol_bas_pivot    uuid;
  v_rol_bas_dt       uuid;

  v_rol_vol_arm      uuid;
  v_rol_vol_op       uuid;
  v_rol_vol_punta    uuid;
  v_rol_vol_central  uuid;
  v_rol_vol_libero   uuid;
  v_rol_vol_dt       uuid;

  -- Categorías de Noticias
  v_ncat_futbol      uuid;
  v_ncat_polidep     uuid;
  v_ncat_inst        uuid;
  v_ncat_socios      uuid;

  -- Categorías de Sponsors
  v_scat_main        uuid;
  v_scat_oficial     uuid;
  v_scat_colab       uuid;
BEGIN
  -- -------------------------------------------------------------------
  -- 1. Resolver club_id del usuario santacasaca.rg@gmail.com
  -- -------------------------------------------------------------------
  SELECT p.club_id
    INTO v_club_id
    FROM public.profiles p
   WHERE lower(trim(p.email)) = 'santacasaca.rg@gmail.com'
   LIMIT 1;

  IF v_club_id IS NULL THEN
    SELECT p.club_id
      INTO v_club_id
      FROM auth.users u
      JOIN public.profiles p ON p.id = u.id
     WHERE lower(trim(u.email)) = 'santacasaca.rg@gmail.com'
     LIMIT 1;
  END IF;

  IF v_club_id IS NULL THEN
    RAISE EXCEPTION 'No se encontró un perfil con club_id asignado para santacasaca.rg@gmail.com';
  END IF;

  -- -------------------------------------------------------------------
  -- 2. Actualizar club a PRO / ACTIVO preservando identidad existente
  --    (trg_protect_club_columns bloquea updates cuando auth.uid() es NULL)
  -- -------------------------------------------------------------------
  UPDATE public.clubs
     SET featured_category_id = NULL
   WHERE id = v_club_id;

  EXECUTE 'alter table public.clubs disable trigger trg_protect_club_columns';

  UPDATE public.clubs
     SET name               = COALESCE(NULLIF(trim(name), ''), 'Santa Casaca FC'),
         short_name         = COALESCE(NULLIF(trim(short_name), ''), 'Santa Casaca'),
         slug               = COALESCE(NULLIF(trim(slug), ''), 'santa-casaca'),
         plan_type          = 'PRO',
         status             = 'ACTIVO',
         plan_start_date    = COALESCE(plan_start_date, (now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date - 30),
         plan_end_date      = (now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + 335,
         next_payment_date  = (now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + 30,
         primary_color      = COALESCE(primary_color, '#1e3a8a'),
         secondary_color    = COALESCE(secondary_color, '#f59e0b'),
         section_banner_url = COALESCE(
           section_banner_url,
           'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=80'
         )
   WHERE id = v_club_id
   RETURNING COALESCE(short_name, name), logo_original_url
     INTO v_club_display, v_club_logo;

  EXECUTE 'alter table public.clubs enable trigger trg_protect_club_columns';

  -- -------------------------------------------------------------------
  -- 3. Limpiar únicamente contenido del club (orden seguro de FKs)
  -- -------------------------------------------------------------------
  DELETE FROM public.squad_members           WHERE club_id = v_club_id;
  DELETE FROM public.discipline_roles        WHERE club_id = v_club_id;
  DELETE FROM public.categories              WHERE club_id = v_club_id;
  DELETE FROM public.disciplines             WHERE club_id = v_club_id;
  DELETE FROM public.matches                 WHERE club_id = v_club_id;
  DELETE FROM public.club_rivals             WHERE club_id = v_club_id;
  DELETE FROM public.match_categories        WHERE club_id = v_club_id;
  DELETE FROM public.hero_slides             WHERE club_id = v_club_id;
  DELETE FROM public.club_authorities        WHERE club_id = v_club_id;
  DELETE FROM public.club_about_blocks       WHERE club_id = v_club_id;
  DELETE FROM public.club_history_milestones WHERE club_id = v_club_id;
  DELETE FROM public.club_contact            WHERE club_id = v_club_id;
  DELETE FROM public.news                    WHERE club_id = v_club_id;
  DELETE FROM public.news_categories         WHERE club_id = v_club_id;
  DELETE FROM public.sponsors                WHERE club_id = v_club_id;
  DELETE FROM public.sponsor_categories      WHERE club_id = v_club_id;
  DELETE FROM public.membership_info         WHERE club_id = v_club_id;

  -- -------------------------------------------------------------------
  -- 4. Hero Slides (4 slides con PUBLIC_ROUTES vigentes)
  -- -------------------------------------------------------------------
  INSERT INTO public.hero_slides (club_id, image_url, title, text, button_text, button_url, display_order) VALUES
    (
      v_club_id,
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1600&q=80',
      'Pasión fueguina en cada partido',
      'Desde Río Grande al sur del mundo, defendiendo nuestros colores en fútbol, básquet y vóley.',
      'Conocé los planteles',
      '/planteles',
      1
    ),
    (
      v_club_id,
      'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1600&q=80',
      'Campaña de Socios 2026',
      'Sumate a la familia de Santa Casaca y accedé a beneficios exclusivos en entradas, indumentaria y actividades.',
      'Quiero asociarme',
      '/socios',
      2
    ),
    (
      v_club_id,
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1600&q=80',
      'Un club polideportivo en crecimiento',
      'Más de 450 deportistas entrenan cada semana en nuestras categorías formativas y de primera división.',
      'Leé las últimas noticias',
      '/noticias',
      3
    ),
    (
      v_club_id,
      'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1600&q=80',
      'Nuestra historia, nuestro orgullo',
      'Repasá los hitos que forjaron la identidad de Santa Casaca FC desde nuestra fundación en Tierra del Fuego.',
      'Ver historia del club',
      '/club/historia',
      4
    );

  -- -------------------------------------------------------------------
  -- 5. Rivales, Categorías de Partidos y 3 Bloques de Partidos
  -- -------------------------------------------------------------------
  INSERT INTO public.club_rivals (club_id, name, logo_url)
  VALUES (v_club_id, 'Camioneros RG', 'https://placehold.co/240x240/166534/FFFFFF/png?text=CAM')
  RETURNING id INTO v_rival_camioneros;

  INSERT INTO public.club_rivals (club_id, name, logo_url)
  VALUES (v_club_id, 'Cuervos del Fin del Mundo', 'https://placehold.co/240x240/111827/FFFFFF/png?text=CFM')
  RETURNING id INTO v_rival_cuervos;

  INSERT INTO public.club_rivals (club_id, name, logo_url)
  VALUES (v_club_id, 'Real Madrid Río Grande', 'https://placehold.co/240x240/7C2D12/FFFFFF/png?text=RMR')
  RETURNING id INTO v_rival_talleres;

  INSERT INTO public.club_rivals (club_id, name, logo_url)
  VALUES (v_club_id, 'Club Victoria RG', 'https://placehold.co/240x240/991B1B/FFFFFF/png?text=VIC')
  RETURNING id INTO v_rival_victoria;

  INSERT INTO public.club_rivals (club_id, name, logo_url)
  VALUES (v_club_id, 'Petrolero Austral', 'https://placehold.co/240x240/0F766E/FFFFFF/png?text=PET')
  RETURNING id INTO v_rival_petrolero;

  INSERT INTO public.match_categories (club_id, name) VALUES (v_club_id, 'Primera División')  RETURNING id INTO v_mcat_primera;
  INSERT INTO public.match_categories (club_id, name) VALUES (v_club_id, 'Reserva')           RETURNING id INTO v_mcat_reserva;
  INSERT INTO public.match_categories (club_id, name) VALUES (v_club_id, 'Básquet Primera')   RETURNING id INTO v_mcat_basquet;
  INSERT INTO public.match_categories (club_id, name) VALUES (v_club_id, 'Vóley Femenino')    RETURNING id INTO v_mcat_voley;

  INSERT INTO public.matches (
    club_id, match_type, display_order, match_category_id, category_name,
    season, league, tournament, stage, match_date,
    home_rival_id, home_name, home_logo_url, home_goals,
    away_rival_id, away_name, away_logo_url, away_goals
  ) VALUES
    (
      v_club_id, 'RESULTADO', 1, v_mcat_primera, 'Primera División',
      'Temporada 2026', 'Liga Oficial Río Grande', 'Torneo Apertura', 'Fecha 7',
      now() - interval '4 days',
      NULL, v_club_display, v_club_logo, 2,
      v_rival_camioneros, 'Camioneros RG', 'https://placehold.co/240x240/166534/FFFFFF/png?text=CAM', 0
    ),
    (
      v_club_id, 'PROXIMO', 2, v_mcat_primera, 'Primera División',
      'Temporada 2026', 'Liga Oficial Río Grande', 'Torneo Apertura', 'Fecha 8',
      ((date_trunc('day', now() AT TIME ZONE 'America/Argentina/Buenos_Aires') + interval '3 days 16 hours') AT TIME ZONE 'America/Argentina/Buenos_Aires'),
      v_rival_cuervos, 'Cuervos del Fin del Mundo', 'https://placehold.co/240x240/111827/FFFFFF/png?text=CFM', NULL,
      NULL, v_club_display, v_club_logo, NULL
    ),
    (
      v_club_id, 'PROXIMO', 3, v_mcat_basquet, 'Básquet Primera',
      'Temporada 2026', 'Federación Fueguina', 'Liga Provincial', 'Semifinal',
      ((date_trunc('day', now() AT TIME ZONE 'America/Argentina/Buenos_Aires') + interval '5 days 20 hours') AT TIME ZONE 'America/Argentina/Buenos_Aires'),
      NULL, v_club_display, v_club_logo, NULL,
      v_rival_petrolero, 'Petrolero Austral', 'https://placehold.co/240x240/0F766E/FFFFFF/png?text=PET', NULL
    );

  -- -------------------------------------------------------------------
  -- 6. Institucional: Autoridades, Quiénes Somos, Historia y Contacto
  -- -------------------------------------------------------------------
  INSERT INTO public.club_authorities (club_id, first_name, last_name, role, photo_url, display_order) VALUES
    (v_club_id, 'Martín',   'Echeverría', 'Presidente',         'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&h=600&q=80', 1),
    (v_club_id, 'Carolina', 'Bustos',     'Vicepresidenta',     'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&h=600&q=80', 2),
    (v_club_id, 'Federico', 'Saldivia',   'Secretario General', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&h=600&q=80', 3),
    (v_club_id, 'Luciana',  'Mansilla',   'Tesorera',           'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&h=600&q=80', 4);

  INSERT INTO public.club_about_blocks (club_id, subtitle, paragraph, display_order) VALUES
    (
      v_club_id,
      'Nuestra identidad fueguina',
      E'Santa Casaca FC nació en Río Grande con el sueño de crear un espacio deportivo abierto, competitivo y profundamente arraigado en la comunidad de Tierra del Fuego.\nCreemos en el deporte como escuela de valores: compromiso, respeto por el rival, trabajo en equipo y sentido de pertenencia en cada barrio de la ciudad.',
      1
    ),
    (
      v_club_id,
      'Proyecto deportivo integral',
      E'Trabajamos con planificación a largo plazo en todas nuestras disciplinas: fútbol, básquet y vóley. Nuestras divisiones formativas cuentan con seguimiento físico, técnico y acompañamiento educativo.\nCada temporada invertimos en infraestructura y capacitación para que nuestros planteles compitan al máximo nivel provincial y patagónico.',
      2
    ),
    (
      v_club_id,
      'Compromiso con la comunidad',
      E'Más allá de las canchas, nuestro predio abre sus puertas a jornadas solidarias, escuelitas barriales y encuentros familiares durante todo el año.\nAcompañamos a cientos de jóvenes fueguinos para que encuentren en el club un lugar seguro donde crecer y compartir.',
      3
    );

  INSERT INTO public.club_history_milestones (club_id, date_label, title, subtitle, content, image_url, display_order) VALUES
    (
      v_club_id,
      '1998',
      'Fundación de Santa Casaca',
      'El primer acta en el corazón de Río Grande',
      E'Un grupo de vecinos, docentes y exjugadores locales se reunió una fría noche de julio para dar vida al club.\nCon apenas dos pelotas y camisetas prestadas, se disputaron los primeros amistosos en canchas de tierra frente al viento austral.',
      'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
      1
    ),
    (
      v_club_id,
      '2005',
      'Inauguración del predio propio',
      'Un hogar definitivo para nuestras familias',
      E'Tras años de esfuerzo colectivo, rifas y trabajo voluntario de socios fundadores, logramos alambrar e iluminar nuestra primera cancha propia.\nEse año también nacieron las categorías infantiles que hoy nutren al plantel superior.',
      'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=1200&q=80',
      2
    ),
    (
      v_club_id,
      '2012',
      'Primer título oficial de Primera',
      'Consagración inolvidable en la Liga Oficial',
      E'Con una campaña invicta de local y un equipo formado íntegramente en la casa, Santa Casaca levantó su primer trofeo oficial.\nMás de dos mil hinchas celebraron en la vuelta olímpica bajo la nieve fueguina.',
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80',
      3
    ),
    (
      v_club_id,
      '2017',
      'Expansión polideportiva',
      'Llegada del básquet y vóley federado',
      E'Con la inauguración del gimnasio cubierto multifunción, el club dio un salto institucional histórico sumando básquet masculino y vóley femenino a los torneos federados.',
      'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=1200&q=80',
      4
    ),
    (
      v_club_id,
      '2022',
      'Participación en torneo patagónico',
      'Representando a Tierra del Fuego en la región',
      E'Nuestro plantel superior viajó por toda la Patagonia llevando la bandera de Río Grande con grandes actuaciones ante clubes históricos de la región.',
      'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1200&q=80',
      5
    ),
    (
      v_club_id,
      '2026',
      'Nueva etapa digital e infraestructura',
      'Modernización integral del club',
      E'Renovamos las luminarias LED del estadio, ampliamos los vestuarios juveniles y lanzamos nuestra plataforma web oficial para estar más cerca de cada socio e hincha.',
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80',
      6
    );

  INSERT INTO public.club_contact (
    club_id, address, map_url,
    contact1_phone, contact1_role,
    contact2_phone, contact2_role,
    email, social_links
  ) VALUES (
    v_club_id,
    'Av. San Martín 1480, Río Grande, Tierra del Fuego (CP 9420)',
    'https://maps.google.com/?q=Rio+Grande+Tierra+del+Fuego',
    '+54 9 2964 41-2580', 'Secretaría y Socios',
    '+54 9 2964 55-8832', 'Coordinación Deportiva',
    'santacasaca.rg@gmail.com',
    jsonb_build_object(
      'instagram', 'https://instagram.com/santacasacafc',
      'facebook',  'https://facebook.com/santacasacafc',
      'x',         'https://x.com/santacasacafc',
      'youtube',   'https://youtube.com/@santacasacafc',
      'tiktok',    'https://tiktok.com/@santacasacafc',
      'whatsapp',  'https://wa.me/5492964412580'
    )
  );

  -- -------------------------------------------------------------------
  -- 7. Planteles: 3 Disciplinas, Roles, Categorías e Integrantes
  -- -------------------------------------------------------------------
  INSERT INTO public.disciplines (club_id, name, display_order) VALUES (v_club_id, 'Fútbol',  1) RETURNING id INTO v_disc_futbol;
  INSERT INTO public.disciplines (club_id, name, display_order) VALUES (v_club_id, 'Básquet', 2) RETURNING id INTO v_disc_basquet;
  INSERT INTO public.disciplines (club_id, name, display_order) VALUES (v_club_id, 'Vóley',   3) RETURNING id INTO v_disc_voley;

  -- Roles Fútbol
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'PLAYER', 'Arquero',      1) RETURNING id INTO v_rol_fut_arq;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'PLAYER', 'Defensor',     2) RETURNING id INTO v_rol_fut_def;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'PLAYER', 'Mediocampista',3) RETURNING id INTO v_rol_fut_med;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'PLAYER', 'Delantero',    4) RETURNING id INTO v_rol_fut_del;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'STAFF',  'Director Técnico',   1) RETURNING id INTO v_rol_fut_dt;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'STAFF',  'Preparador Físico',  2) RETURNING id INTO v_rol_fut_pf;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_futbol, 'STAFF',  'Entrenador de Arqueros', 3) RETURNING id INTO v_rol_fut_ea;

  -- Roles Básquet
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_basquet, 'PLAYER', 'Base',       1) RETURNING id INTO v_rol_bas_base;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_basquet, 'PLAYER', 'Escolta',    2) RETURNING id INTO v_rol_bas_esc;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_basquet, 'PLAYER', 'Alero',      3) RETURNING id INTO v_rol_bas_alero;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_basquet, 'PLAYER', 'Ala-Pívot',  4) RETURNING id INTO v_rol_bas_ap;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_basquet, 'PLAYER', 'Pívot',      5) RETURNING id INTO v_rol_bas_pivot;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_basquet, 'STAFF',  'Director Técnico', 1) RETURNING id INTO v_rol_bas_dt;

  -- Roles Vóley
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_voley, 'PLAYER', 'Armadora', 1) RETURNING id INTO v_rol_vol_arm;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_voley, 'PLAYER', 'Opuesta',  2) RETURNING id INTO v_rol_vol_op;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_voley, 'PLAYER', 'Punta',    3) RETURNING id INTO v_rol_vol_punta;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_voley, 'PLAYER', 'Central',  4) RETURNING id INTO v_rol_vol_central;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_voley, 'PLAYER', 'Líbero',   5) RETURNING id INTO v_rol_vol_libero;
  INSERT INTO public.discipline_roles (club_id, discipline_id, member_type, name, display_order) VALUES (v_club_id, v_disc_voley, 'STAFF',  'Directora Técnica', 1) RETURNING id INTO v_rol_vol_dt;

  -- Categorías
  INSERT INTO public.categories (club_id, discipline_id, name, display_order) VALUES (v_club_id, v_disc_futbol,  'Primera División',  1) RETURNING id INTO v_cat_fut_primera;
  INSERT INTO public.categories (club_id, discipline_id, name, display_order) VALUES (v_club_id, v_disc_futbol,  'Reserva',           2) RETURNING id INTO v_cat_fut_reserva;
  INSERT INTO public.categories (club_id, discipline_id, name, display_order) VALUES (v_club_id, v_disc_futbol,  'Sub-17',            3) RETURNING id INTO v_cat_fut_sub17;
  INSERT INTO public.categories (club_id, discipline_id, name, display_order) VALUES (v_club_id, v_disc_basquet, 'Primera Masculino', 1) RETURNING id INTO v_cat_bas_primera;
  INSERT INTO public.categories (club_id, discipline_id, name, display_order) VALUES (v_club_id, v_disc_basquet, 'Formativas U17',    2) RETURNING id INTO v_cat_bas_u17;
  INSERT INTO public.categories (club_id, discipline_id, name, display_order) VALUES (v_club_id, v_disc_voley,   'Primera Femenino',  1) RETURNING id INTO v_cat_vol_primera;

  -- Vincular categoría destacada en Inicio
  UPDATE public.clubs
     SET featured_category_id = v_cat_fut_primera
   WHERE id = v_club_id;

  -- --- Fútbol → Primera División: 10 PLAYER + 3 STAFF ---
  INSERT INTO public.squad_members (
    club_id, category_id, member_type, first_name, last_name, birth_date,
    role_id, position_or_role, jersey_number, photo_url,
    birth_city, birth_country, dominant_side, biography, career_history
  ) VALUES
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Joaquín', 'Benítez', '1997-04-12',
      v_rol_fut_arq, 'Arquero', 1, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Grande', 'Argentina', 'DERECHO',
      E'Formado íntegramente en nuestras divisiones inferiores, Joaquín se consolidó como referente bajo los tres palos por su juego aéreo y liderazgo.\nFue clave en la obtención del último certamen provincial.',
      '[{"club_name":"Camioneros RG (Inf.)","logo_url":"https://placehold.co/120x120/166534/FFFFFF/png?text=CAM","period":"2012 - 2016"},{"club_name":"Boxing Club","logo_url":"https://placehold.co/120x120/1D4ED8/FFFFFF/png?text=BOX","period":"2017 - 2020"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Mateo', 'Paredes', '2001-08-23',
      v_rol_fut_arq, 'Arquero', 12, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&h=600&q=80',
      'Ushuaia', 'Argentina', 'IZQUIERDO',
      E'Arquero joven con grandes reflejos y excelente salida con los pies.\nLlegó al club en 2023 tras destacarse en torneos regionales.',
      '[{"club_name":"Cuervos del Fin del Mundo","logo_url":"https://placehold.co/120x120/111827/FFFFFF/png?text=CFM","period":"2019 - 2022"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Facundo', 'Quiroga', '1996-02-15',
      v_rol_fut_def, 'Defensor', 2, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Grande', 'Argentina', 'DERECHO',
      E'Capitán del plantel superior y voz de mando en la última línea.\nSupera los 140 partidos oficiales vistiendo la camiseta de Santa Casaca.',
      '[{"club_name":"Club Victoria RG","logo_url":"https://placehold.co/120x120/991B1B/FFFFFF/png?text=VIC","period":"2014 - 2017"},{"club_name":"Jorge Newbery CR","logo_url":"https://placehold.co/120x120/334155/FFFFFF/png?text=JNC","period":"2018 - 2020"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Valentín', 'Soria', '1999-11-04',
      v_rol_fut_def, 'Defensor', 3, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Gallegos', 'Argentina', 'IZQUIERDO',
      E'Lateral izquierdo de gran proyección ofensiva y precisión en centros.\nAporta despliegue constante por toda la banda.',
      '[{"club_name":"Hispano Americano","logo_url":"https://placehold.co/120x120/0369A1/FFFFFF/png?text=HIS","period":"2018 - 2021"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Tomás', 'Alvarado', '1998-06-30',
      v_rol_fut_def, 'Defensor', 4, 'https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Grande', 'Argentina', 'DERECHO',
      E'Marcador por derecha rápido en los cruces y firme en la marca.\nProducto genuino de la cantera fueguina.',
      '[{"club_name":"Estrella Austral","logo_url":"https://placehold.co/120x120/0F766E/FFFFFF/png?text=EST","period":"2016 - 2019"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Lautaro', 'Villalba', '2000-01-19',
      v_rol_fut_med, 'Mediocampista', 5, 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&h=600&q=80',
      'Córdoba', 'Argentina', 'DERECHO',
      E'Volante central de enorme equilibrio táctico, recuperación limpia y primer pase claro.\nPieza clave en el mediocampo desde su arribo en 2022.',
      '[{"club_name":"Instituto ACC (Inf.)","logo_url":"https://placehold.co/120x120/B91C1C/FFFFFF/png?text=INS","period":"2015 - 2019"},{"club_name":"Petrolero Austral","logo_url":"https://placehold.co/120x120/0F766E/FFFFFF/png?text=PET","period":"2020 - 2021"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Bruno', 'Cárdenas', '1997-09-10',
      v_rol_fut_med, 'Mediocampista', 8, 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Grande', 'Argentina', 'AMBIDIESTRO',
      E'Mediocampista mixto con llegada al área y remate de media distancia.\nManeja ambos perfiles con naturalidad.',
      '[{"club_name":"Real Madrid Río Grande","logo_url":"https://placehold.co/120x120/7C2D12/FFFFFF/png?text=RMR","period":"2016 - 2020"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Santiago', 'Méndez', '2002-03-08',
      v_rol_fut_med, 'Mediocampista', 10, 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Grande', 'Argentina', 'IZQUIERDO',
      E'Enganche creativo encargado de la pelota parada y el último pase.\nEl hincha lo reconoce por su visión de juego y gambeta corta.',
      '[{"club_name":"CAI Comodoro","logo_url":"https://placehold.co/120x120/2563EB/FFFFFF/png?text=CAI","period":"2018 - 2022"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Ezequiel', 'Gómez', '1995-12-21',
      v_rol_fut_del, 'Delantero', 9, 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=600&h=600&q=80',
      'Tolhuin', 'Argentina', 'DERECHO',
      E'Goleador histórico del ciclo reciente, potente en el área y generoso en la presión alta.\nAcumula 48 goles oficiales con nuestra casaca.',
      '[{"club_name":"Huracán Comodoro","logo_url":"https://placehold.co/120x120/DC2626/FFFFFF/png?text=HUR","period":"2015 - 2018"},{"club_name":"Germinal Rawson","logo_url":"https://placehold.co/120x120/15803D/FFFFFF/png?text=GER","period":"2019 - 2021"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'PLAYER', 'Nicolás', 'Ibáñez', '2003-05-14',
      v_rol_fut_del, 'Delantero', 11, 'https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?auto=format&fit=crop&w=600&h=600&q=80',
      'Río Grande', 'Argentina', 'IZQUIERDO',
      E'Extremo desequilibrante en el uno contra uno por ambas bandas.\nPromovido desde Reserva tras ser el máximo asistidor del torneo.',
      '[{"club_name":"Santa Casaca (Formativas)","logo_url":null,"period":"2017 - 2023"}]'::jsonb
    ),
    -- 3 STAFF Fútbol Primera (sin dorsal ni birth_city/birth_country/dominant_side)
    (
      v_club_id, v_cat_fut_primera, 'STAFF', 'Gustavo', 'Rivarola', '1978-07-09',
      v_rol_fut_dt, 'Director Técnico', NULL, 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=600&h=600&q=80',
      NULL, NULL, NULL,
      E'Entrenador con licencia CONMEBOL Pro y amplia trayectoria en ligas patagónicas.\nConduce el proyecto integral de Primera División desde 2023.',
      '[{"club_name":"Boxing Club","logo_url":"https://placehold.co/120x120/1D4ED8/FFFFFF/png?text=BOX","period":"2017 - 2020"},{"club_name":"Camioneros RG","logo_url":"https://placehold.co/120x120/166534/FFFFFF/png?text=CAM","period":"2021 - 2022"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'STAFF', 'Diego', 'Ferreira', '1986-03-17',
      v_rol_fut_pf, 'Preparador Físico', NULL, 'https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=600&h=600&q=80',
      NULL, NULL, NULL,
      E'Licenciado en Educación Física especializado en rendimiento y prevención de lesiones en climas fríos.',
      '[{"club_name":"Liga Oficial Tierra del Fuego","logo_url":null,"period":"2018 - 2022"}]'::jsonb
    ),
    (
      v_club_id, v_cat_fut_primera, 'STAFF', 'Alejandro', 'Morales', '1982-10-25',
      v_rol_fut_ea, 'Entrenador de Arqueros', NULL, 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=600&h=600&q=80',
      NULL, NULL, NULL,
      E'Exarquero de la institución dedicado al perfeccionamiento técnico de arqueros desde juveniles hasta Primera.',
      '[{"club_name":"Santa Casaca FC","logo_url":null,"period":"2010 - 2019"}]'::jsonb
    ),

    -- --- Fútbol → Reserva: 4 PLAYER + 1 STAFF ---
    (v_club_id, v_cat_fut_reserva, 'PLAYER', 'Agustín', 'Luna', '2004-02-11', v_rol_fut_arq, 'Arquero', 1, 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Arquero titular de Reserva con convocatorias frecuentes al banco de Primera.', '[]'::jsonb),
    (v_club_id, v_cat_fut_reserva, 'PLAYER', 'Ramiro', 'Castaño', '2004-06-05', v_rol_fut_def, 'Defensor', 6, 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'IZQUIERDO', 'Segundo marcador central sólido en el juego aéreo.', '[]'::jsonb),
    (v_club_id, v_cat_fut_reserva, 'PLAYER', 'Franco', 'Pereyra', '2005-01-27', v_rol_fut_med, 'Mediocampista', 7, 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&h=600&q=80', 'Tolhuin', 'Argentina', 'DERECHO', 'Volante interno dinámico con gran recuperación.', '[]'::jsonb),
    (v_club_id, v_cat_fut_reserva, 'PLAYER', 'Tiago', 'Bogado', '2005-09-18', v_rol_fut_del, 'Delantero', 9, 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Centrodelantero de gran movilidad en los últimos metros.', '[]'::jsonb),
    (v_club_id, v_cat_fut_reserva, 'STAFF', 'Hernán', 'Quiñones', '1984-05-02', v_rol_fut_dt, 'Director Técnico', NULL, 'https://images.unsplash.com/photo-1557862921-37829c790f19?auto=format&fit=crop&w=600&h=600&q=80', NULL, NULL, NULL, 'Responsable de la transición de los juveniles al plantel superior.', '[]'::jsonb),

    -- --- Fútbol → Sub-17: 3 PLAYER + 1 STAFF ---
    (v_club_id, v_cat_fut_sub17, 'PLAYER', 'Santino', 'Rojas', '2009-03-14', v_rol_fut_def, 'Defensor', 2, 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Defensor central capitán de la categoría Sub-17.', '[]'::jsonb),
    (v_club_id, v_cat_fut_sub17, 'PLAYER', 'Bautista', 'Acosta', '2009-07-22', v_rol_fut_med, 'Mediocampista', 10, 'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'IZQUIERDO', 'Mediocampista ofensivo con excelente pegada de media distancia.', '[]'::jsonb),
    (v_club_id, v_cat_fut_sub17, 'PLAYER', 'Gael', 'Vargas', '2010-01-09', v_rol_fut_del, 'Delantero', 11, 'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=600&h=600&q=80', 'Ushuaia', 'Argentina', 'DERECHO', 'Delantero veloz goleador de los juegos fueguinos.', '[]'::jsonb),
    (v_club_id, v_cat_fut_sub17, 'STAFF', 'Marcos', 'Santillán', '1988-11-30', v_rol_fut_dt, 'Director Técnico', NULL, 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&w=600&h=600&q=80', NULL, NULL, NULL, 'Formador juvenil certificado enfocado en técnica individual.', '[]'::jsonb),

    -- --- Básquet → Primera Masculino: 5 PLAYER + 1 STAFF ---
    (v_club_id, v_cat_bas_primera, 'PLAYER', 'Ignacio', 'Fernández', '1998-05-11', v_rol_bas_base, 'Base', 4, 'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=600&h=600&q=80', 'Bahía Blanca', 'Argentina', 'DERECHO', 'Base organizador con lectura veloz de pick and roll y tiro exterior.', '[{"club_name":"Olimpo BB","logo_url":"https://placehold.co/120x120/CA8A04/FFFFFF/png?text=OLI","period":"2017 - 2021"}]'::jsonb),
    (v_club_id, v_cat_bas_primera, 'PLAYER', 'Julián', 'Ortega', '2000-08-19', v_rol_bas_esc, 'Escolta', 7, 'https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Escolta tirador con gran efectividad desde la línea de tres puntos.', '[]'::jsonb),
    (v_club_id, v_cat_bas_primera, 'PLAYER', 'Luciano', 'Herrera', '1997-12-03', v_rol_bas_alero, 'Alero', 9, 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?auto=format&fit=crop&w=600&h=600&q=80', 'Comodoro Rivadavia', 'Argentina', 'IZQUIERDO', 'Alero versátil capaz de defender múltiples posiciones.', '[]'::jsonb),
    (v_club_id, v_cat_bas_primera, 'PLAYER', 'Esteban', 'Montoya', '1996-03-28', v_rol_bas_ap, 'Ala-Pívot', 13, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Ala-pívot intenso en el rebote ofensivo y juego de poste.', '[]'::jsonb),
    (v_club_id, v_cat_bas_primera, 'PLAYER', 'Damián', 'Coronel', '1995-09-07', v_rol_bas_pivot, 'Pívot', 15, 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=600&h=600&q=80', 'Trelew', 'Argentina', 'DERECHO', 'Pívot de 2,01 m referente en la pintura defensiva.', '[]'::jsonb),
    (v_club_id, v_cat_bas_primera, 'STAFF', 'Pablo', 'Gutiérrez', '1980-04-04', v_rol_bas_dt, 'Director Técnico', NULL, 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=600&h=600&q=80', NULL, NULL, NULL, 'Entrenador ENEBA Nivel 3 a cargo de la Primera de Básquet.', '[]'::jsonb),

    -- --- Básquet → Formativas U17: 3 PLAYER ---
    (v_club_id, v_cat_bas_u17, 'PLAYER', 'Tobías', 'Navarro', '2009-06-15', v_rol_bas_base, 'Base', 5, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Conductor de la categoría U17 en torneos provinciales.', '[]'::jsonb),
    (v_club_id, v_cat_bas_u17, 'PLAYER', 'Simón', 'Aguirre', '2009-10-12', v_rol_bas_alero, 'Alero', 10, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'IZQUIERDO', 'Alero goleador formado en las escuelas del club.', '[]'::jsonb),
    (v_club_id, v_cat_bas_u17, 'PLAYER', 'Máximo', 'Toledo', '2010-02-20', v_rol_bas_pivot, 'Pívot', 14, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&h=600&q=80', 'Tolhuin', 'Argentina', 'DERECHO', 'Interno de gran proyección en el básquet fueguino.', '[]'::jsonb),

    -- --- Vóley → Primera Femenino: 5 PLAYER + 1 STAFF ---
    (v_club_id, v_cat_vol_primera, 'PLAYER', 'Camila', 'Domínguez', '1999-05-21', v_rol_vol_arm, 'Armadora', 3, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Capitana y armadora titular del equipo femenino de vóley.', '[{"club_name":"Universitario TDF","logo_url":"https://placehold.co/120x120/0284C7/FFFFFF/png?text=UNI","period":"2017 - 2020"}]'::jsonb),
    (v_club_id, v_cat_vol_primera, 'PLAYER', 'Valentina', 'Ríos', '2001-09-08', v_rol_vol_op, 'Opuesta', 8, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&h=600&q=80', 'Ushuaia', 'Argentina', 'IZQUIERDO', 'Opuesta zurda de potente ataque por zona dos.', '[]'::jsonb),
    (v_club_id, v_cat_vol_primera, 'PLAYER', 'Sofía', 'Ledesma', '2000-01-30', v_rol_vol_punta, 'Punta', 11, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Punta receptora destacada por su regularidad en saque y defensa.', '[]'::jsonb),
    (v_club_id, v_cat_vol_primera, 'PLAYER', 'Julieta', 'Paz', '1998-11-16', v_rol_vol_central, 'Central', 14, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&h=600&q=80', 'Río Gallegos', 'Argentina', 'DERECHO', 'Central líder en bloqueos de la Liga Provincial.', '[]'::jsonb),
    (v_club_id, v_cat_vol_primera, 'PLAYER', 'Micaela', 'Ávila', '2002-07-04', v_rol_vol_libero, 'Líbero', 18, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&h=600&q=80', 'Río Grande', 'Argentina', 'DERECHO', 'Líbero incansable en recepción y cobertura.', '[]'::jsonb),
    (v_club_id, v_cat_vol_primera, 'STAFF', 'Andrea', 'Ceballos', '1983-08-12', v_rol_vol_dt, 'Directora Técnica', NULL, 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&h=600&q=80', NULL, NULL, NULL, 'Entrenadora nacional de vóley al frente de la rama femenina desde 2021.', '[]'::jsonb);

  -- -------------------------------------------------------------------
  -- 8. Noticias: 4 Categorías + 12 Artículos
  --    (3 destacadas + 7 últimas + 1 programada + 1 borrador)
  -- -------------------------------------------------------------------
  INSERT INTO public.news_categories (club_id, name, slug) VALUES (v_club_id, 'Fútbol',        'futbol')        RETURNING id INTO v_ncat_futbol;
  INSERT INTO public.news_categories (club_id, name, slug) VALUES (v_club_id, 'Polideportivo', 'polideportivo') RETURNING id INTO v_ncat_polidep;
  INSERT INTO public.news_categories (club_id, name, slug) VALUES (v_club_id, 'Institucional', 'institucional') RETURNING id INTO v_ncat_inst;
  INSERT INTO public.news_categories (club_id, name, slug) VALUES (v_club_id, 'Socios',        'socios')        RETURNING id INTO v_ncat_socios;

  INSERT INTO public.news (
    club_id, category_id, title, slug, subtitle, summary, content,
    image_url, tags, is_featured, is_published, published_at
  ) VALUES
    -- 3 Destacadas publicadas
    (
      v_club_id, v_ncat_futbol,
      'Triunfo clave en casa para quedar en lo más alto',
      'triunfo-clave-en-casa-apertura-2026',
      'Santa Casaca venció 2-0 a Camioneros RG en una tarde vibrante',
      'Con goles de Ezequiel Gómez y Santiago Méndez, el plantel superior sumó tres puntos fundamentales ante un gran marco de público.',
      E'Santa Casaca FC volvió a hacerse fuerte en Río Grande y derrotó 2-0 a Camioneros RG por la séptima fecha del Torneo Apertura.\nDesde el arranque, el equipo dirigido por Gustavo Rivarola impuso intensidad en la mitad de la cancha y presionó alto la salida rival.\nEn el complemento llegaron los gritos de Ezequiel Gómez de cabeza y un tiro libre impecable de Santiago Méndez para sellar una victoria que ilusiona a toda la familia del club.',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1600&q=80',
      ARRAY['primera-division', 'victoria', 'apertura-2026'],
      true, true, now() - interval '2 days'
    ),
    (
      v_club_id, v_ncat_socios,
      'Lanzamos la Campaña de Socios 2026 con nuevos beneficios',
      'campana-de-socios-2026-nuevos-beneficios',
      'Descuentos en comercios locales y acceso prioritario a todas las disciplinas',
      'Ya podés asociarte de forma rápida por WhatsApp y retirar tu carnet digital para disfrutar de la temporada completa.',
      E'La Comisión Directiva presentó oficialmente la Campaña de Socios 2026 bajo el lema "El club lo hacemos entre todos".\nQuienes se asocien contarán con ingreso bonificado a los partidos de local en fútbol, básquet y vóley, descuentos en comercios adheridos de Río Grande y prioridad en las escuelitas formativas.\nEl trámite es simple y se gestiona directamente desde la sección Socios de nuestra web.',
      'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1600&q=80',
      ARRAY['socios', 'beneficios', 'campana-2026'],
      true, true, now() - interval '4 days'
    ),
    (
      v_club_id, v_ncat_polidep,
      'El básquet clasificó a semifinales de la Liga Provincial',
      'basquet-clasifico-semifinales-liga-provincial',
      'Gran serie ante Ushuaia con el gimnasio colmado',
      'El equipo de Primera Masculino cerró su llave con autoridad y enfrentará a Petrolero Austral en casa.',
      E'Noche inolvidable en el gimnasio cubierto de Santa Casaca. Con 24 puntos de Julián Ortega y una defensa asfixiante en el último cuarto, nuestro plantel superó la serie de cuartos de final.\nEl próximo compromiso será la semifinal a partido único frente a Petrolero Austral en Río Grande.',
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1600&q=80',
      ARRAY['basquet', 'semifinales', 'liga-provincial'],
      true, true, now() - interval '6 days'
    ),

    -- 7 Últimas publicadas (10 publicadas en total → prueba paginación de 9 por página)
    (
      v_club_id, v_ncat_polidep,
      'Las chicas del vóley lideran invictas el certamen local',
      'voley-femenino-lider-invicto-certamen-local',
      'Cinco victorias consecutivas para Primera Femenino',
      'El conjunto conducido por Andrea Ceballos suma puntaje ideal tras vencer en sets corridos en la última jornada.',
      E'El vóley femenino de Santa Casaca atraviesa un presente inmejorable. Con sólido trabajo en bloqueo y recepción, el equipo sumó un nuevo triunfo por 3-0.\nEl cuerpo técnico destacó el compromiso del grupo y la integración de jugadoras juveniles.',
      'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1600&q=80',
      ARRAY['voley', 'femenino', 'invicto'],
      false, true, now() - interval '8 days'
    ),
    (
      v_club_id, v_ncat_inst,
      'Renovación completa del sistema de iluminación LED',
      'renovacion-iluminacion-led-predio',
      'Mejora sustancial para entrenamientos nocturnos en invierno',
      'Se instalaron 16 reflectores de última generación que duplican la luminosidad en la cancha principal.',
      E'Pensando en los entrenamientos durante los meses de menor luz natural en Tierra del Fuego, completamos la obra eléctrica en nuestra cancha principal.\nEsta inversión beneficia directamente a las categorías infantiles, juveniles y superiores.',
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=80',
      ARRAY['infraestructura', 'predio', 'obras'],
      false, true, now() - interval '10 days'
    ),
    (
      v_club_id, v_ncat_futbol,
      'La Reserva goleó y sigue prendida en la pelea',
      'reserva-goleo-y-sigue-prendida',
      'Sólida actuación colectiva con doblete de Tiago Bogado',
      'Los juveniles mostraron gran intensidad y suman cuatro encuentros sin conocer la derrota.',
      E'El equipo de Reserva sigue demostrando el gran trabajo de las divisiones formativas del club.\nCon goles de Tiago Bogado (x2) y Franco Pereyra, sumó tres puntos valiosos fuera de casa.',
      'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1600&q=80',
      ARRAY['reserva', 'formativas', 'futbol'],
      false, true, now() - interval '12 days'
    ),
    (
      v_club_id, v_ncat_inst,
      'Jornada solidaria de abrigo junto a las familias del barrio',
      'jornada-solidaria-abrigo-familias',
      'Gran respuesta de socios, deportistas y comercios amigos',
      'Más de 180 prendas de invierno y alimentos no perecederos fueron reunidos en la sede del club.',
      E'Agradecemos de corazón a cada familia que se acercó al predio para colaborar con la colecta solidaria de invierno.\nLas donaciones ya fueron distribuidas en merenderos y centros comunitarios de Río Grande.',
      'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1600&q=80',
      ARRAY['comunidad', 'solidaridad', 'rio-grande'],
      false, true, now() - interval '15 days'
    ),
    (
      v_club_id, v_ncat_futbol,
      'Convocatoria abierta para pruebas de jugadores Sub-17',
      'convocatoria-pruebas-sub-17',
      'Los entrenamientos evaluativos se realizarán martes y jueves',
      'Invitamos a jóvenes categorías 2009 y 2010 interesados en sumarse a las formativas del club.',
      E'El área de captación y el cuerpo técnico de Sub-17 abren sus puertas para nuevas pruebas de jugadores en nuestro predio de Av. San Martín.\nLos interesados deben presentarse con ropa deportiva 20 minutos antes del horario indicado.',
      'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1600&q=80',
      ARRAY['sub-17', 'pruebas', 'juveniles'],
      false, true, now() - interval '18 days'
    ),
    (
      v_club_id, v_ncat_polidep,
      'Encuentro regional de básquet formativo U17 en casa',
      'encuentro-regional-basquet-u17',
      'Nos visitaron delegaciones de Ushuaia y Tolhuin',
      'Durante todo el fin de semana se vivieron tres jornadas a puro deporte y camaradería provincial.',
      E'El gimnasio cubierto recibió a más de 100 chicos de toda la provincia en un encuentro de desarrollo técnico y amistad deportiva.',
      'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=1600&q=80',
      ARRAY['basquet', 'u17', 'formativas'],
      false, true, now() - interval '21 days'
    ),
    (
      v_club_id, v_ncat_socios,
      'Nuevos comercios se suman a la red de descuentos para socios',
      'nuevos-comercios-red-descuentos-socios',
      'Presentando tu carnet accedés a beneficios todos los días',
      'Indumentaria deportiva, gastronomía y farmacias locales ofrecen entre 10% y 20% de descuento.',
      E'Seguimos ampliando los beneficios de nuestra cuota social en Río Grande.\nConsultá el listado completo en secretaría o a través de nuestros canales digitales.',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80',
      ARRAY['socios', 'descuentos', 'comercios'],
      false, true, now() - interval '25 days'
    ),

    -- 1 Programada a futuro (no debe verse en web pública aún)
    (
      v_club_id, v_ncat_inst,
      'Presentación oficial de la nueva indumentaria temporada 2026',
      'presentacion-oficial-nueva-indumentaria-2026',
      'Diseñada especialmente para los colores históricos de Santa Casaca',
      'El próximo fin de semana revelaremos las nuevas camisetas titular y alternativa para todas las disciplinas.',
      E'Contenido programado para publicación automática una vez que se realice el lanzamiento oficial en sede.',
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1600&q=80',
      ARRAY['indumentaria', 'lanzamiento'],
      true, true, now() + interval '5 days'
    ),

    -- 1 Borrador (no debe verse en web pública)
    (
      v_club_id, v_ncat_futbol,
      'Balance de mitad de temporada del fútbol formativo (Borrador)',
      'balance-mitad-temporada-futbol-formativo-borrador',
      'Nota interna en redacción',
      'Resumen estadístico pendiente de revisión por la coordinación deportiva.',
      E'Borrador interno previo a la publicación definitiva con planillas actualizadas.',
      'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1600&q=80',
      ARRAY['borrador', 'formativas'],
      false, false, NULL
    );

  -- -------------------------------------------------------------------
  -- 9. Socios (membership_info)
  -- -------------------------------------------------------------------
  INSERT INTO public.membership_info (
    club_id, subtitle, paragraph, benefits, faqs, join_url_or_phone
  ) VALUES (
    v_club_id,
    'Sumate a la familia más grande de Río Grande',
    E'Ser socio de Santa Casaca FC es acompañar el crecimiento deportivo y social de cientos de chicos, jóvenes y adultos de nuestra ciudad.\nCon una cuota accesible ayudás a sostener las tres disciplinas, el mantenimiento de nuestro predio y las becas deportivas.',
    '[
      "Ingreso bonificado en todos los partidos de local (Fútbol, Básquet y Vóley)",
      "Descuentos del 10% al 20% en comercios adheridos de Río Grande",
      "Prioridad y arancel preferencial en escuelitas deportivas formativas",
      "Descuento exclusivo en la compra de indumentaria oficial del club",
      "Acceso a sorteos mensuales de camisetas, entradas y premios de sponsors",
      "Voz y voto en asambleas institucionales según estatuto vigente"
    ]'::jsonb,
    '[
      {
        "question": "¿Cómo hago para asociarme por primera vez?",
        "answer": "Hacé clic en el botón Quiero asociarme para escribirnos directo por WhatsApp. Te pedimos tu nombre completo, DNI y elegís la categoría de socio (Activo, Juvenil o Grupo Familiar)."
      },
      {
        "question": "¿Qué medios de pago aceptan para la cuota mensual?",
        "answer": "Podés abonar por transferencia bancaria, débito automático o presencialmente en la secretaría del club de lunes a viernes de 17:00 a 21:00 hs."
      },
      {
        "question": "¿Existe un plan especial para grupos familiares?",
        "answer": "Sí, contamos con el abono Grupo Familiar que incluye a dos adultos y menores de 18 años con una bonificación del 25% sobre la cuota individual."
      },
      {
        "question": "¿La cuota de socio incluye el entrenamiento en las disciplinas?",
        "answer": "La cuota social habilita los beneficios generales e ingresos a partidos. Quienes practican una disciplina federada abonan un adicional deportivo reducido."
      }
    ]'::jsonb,
    '+54 9 2964 41-2580'
  );

  -- -------------------------------------------------------------------
  -- 10. Sponsors PRO (3 Categorías, 9 Sponsors)
  -- -------------------------------------------------------------------
  INSERT INTO public.sponsor_categories (club_id, name, display_order) VALUES (v_club_id, 'Main Sponsor',       1) RETURNING id INTO v_scat_main;
  INSERT INTO public.sponsor_categories (club_id, name, display_order) VALUES (v_club_id, 'Sponsors Oficiales', 2) RETURNING id INTO v_scat_oficial;
  INSERT INTO public.sponsor_categories (club_id, name, display_order) VALUES (v_club_id, 'Colaboradores',      3) RETURNING id INTO v_scat_colab;

  INSERT INTO public.sponsors (club_id, sponsor_category_id, name, logo_url, website_url, display_order) VALUES
    -- Main Sponsor (3)
    (v_club_id, v_scat_main,    'Austral Energía',        'https://placehold.co/320x120/1E3A8A/FFFFFF/png?text=AUSTRAL+ENERGIA', 'https://example.com/austral-energia', 1),
    (v_club_id, v_scat_main,    'Banco del Sur',          'https://placehold.co/320x120/0F766E/FFFFFF/png?text=BANCO+DEL+SUR',   'https://example.com/banco-sur',       2),
    (v_club_id, v_scat_main,    'Patagonia Deportes',     'https://placehold.co/320x120/B91C1C/FFFFFF/png?text=PATAGONIA+SPORT', NULL,                                  3),

    -- Sponsors Oficiales (3)
    (v_club_id, v_scat_oficial, 'Transporte Fueguino',    'https://placehold.co/320x120/D97706/FFFFFF/png?text=TRANS+FUEGUINO',  'https://example.com/transporte',      1),
    (v_club_id, v_scat_oficial, 'Café Río Grande',        'https://placehold.co/320x120/7C2D12/FFFFFF/png?text=CAFE+RIO+GRANDE', NULL,                                  2),
    (v_club_id, v_scat_oficial, 'Clínica Austral',        'https://placehold.co/320x120/0369A1/FFFFFF/png?text=CLINICA+AUSTRAL', 'https://example.com/clinica',         3),

    -- Colaboradores (3)
    (v_club_id, v_scat_colab,   'Ferretería San Martín',  'https://placehold.co/320x120/4338CA/FFFFFF/png?text=SAN+MARTIN',      NULL,                                  1),
    (v_club_id, v_scat_colab,   'Óptica Fin del Mundo',   'https://placehold.co/320x120/047857/FFFFFF/png?text=OPTICA+FDM',      'https://example.com/optica',          2),
    (v_club_id, v_scat_colab,   'Panadería La Estación',  'https://placehold.co/320x120/BE185D/FFFFFF/png?text=LA+ESTACION',     NULL,                                  3);

  -- -------------------------------------------------------------------
  -- 11. Pagos de ejemplo (solo si el club no tiene ninguno cargado)
  -- -------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.payments WHERE club_id = v_club_id) THEN
    INSERT INTO public.payments (club_id, amount, payment_date, period_covered, notes) VALUES
      (
        v_club_id,
        45000.00,
        ((now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date - 60),
        'Mes anterior — Plan Pro',
        'Método: Transferencia | Comprobante: TRF-00412 | Abono mensual registrado'
      ),
      (
        v_club_id,
        45000.00,
        ((now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date - 30),
        'Período actual — Plan Pro',
        'Método: Transferencia | Comprobante: TRF-00589 | Renovación Plan Pro'
      );
  END IF;
END $$;

COMMIT;
