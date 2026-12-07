{\rtf1}# SPEC.md — Clubify (SaaS de Sitios Web Autoadministrables para Clubes)

## 1. Visión General del Producto
**Clubify** es una plataforma SaaS multi-tenant que permite a clubes deportivos gestionar su sitio web institucional completo desde un panel de administración simple y moderno.
Cada club obtiene una web pública dinámica (personalizada con sus escudos y colores corporativos) y un panel privado para administrar sus contenidos según el plan contratado.

---

## 2. Stack Tecnológico y Arquitectura
* **Framework Fullstack:** Next.js (App Router) + React + TypeScript.
* **Estilos y UI:** Tailwind CSS + `shadcn/ui` (componentes accesibles y limpios) + `lucide-react` para íconos.
* **Base de Datos, Auth y Storage:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security).
* **Despliegue:** Vercel.
* **Arquitectura Multi-tenant:**
  * Todos los clubes comparten la misma base de datos aislados por `club_id`.
  * Enrutamiento público en MVP: `/[slug]` (ej: `clubify.app/club-central`), preparado para escalar a subdominios (`club-central.clubify.app`) y dominios propios (`clubcentral.com.ar` en Plan Pro).
  * **Tematización dinámica:** El sitio público inyecta `color_primario` y `color_secundario` del club como variables CSS (`--club-primary`, `--club-secondary`) en el layout raíz de `/[slug]`.

---

## 3. Autenticación, Roles y Control de Acceso
* **Método de Login:** Exclusivamente **Email + Contraseña** mediante Supabase Auth.
* **Concurrencia:** 1 único usuario administrador por club en el MVP. Las sesiones JWT permiten que múltiples personas (ej. Presidente y CM) utilicen la misma cuenta en simultáneo sin expulsarse entre sí.
* **Roles del sistema (`profiles.role`):**
  1. `SUPERADMIN` (Dueño de Clubify): CRUD total sobre todo el sistema, tanto en el **Panel Clubify** como en el **Panel Club** de cualquier cliente.
  2. `ADMIN_CLUB` (Usuario del Club): CRUD completo únicamente sobre los recursos asociados a su `club_id`.
* **Acceso SuperAdmin al Panel de cualquier Club (Sin contraseñas):**
  * Todas las rutas de administración de un club reciben explícitamente el identificador del club: `/admin/club/[clubId]/...`.
  * Si el usuario autenticado es `ADMIN_CLUB`, el middleware y las políticas RLS validan que `params.clubId === user.club_id`.
  * Si el usuario autenticado es `SUPERADMIN`, desde el Panel Clubify puede hacer clic en **"Administrar este club"** y entrar directamente a `/admin/club/[clubId]/...` con la misma interfaz y permisos absolutos de lectura/escritura, sin tocar ni conocer la contraseña del cliente.
  * Mostrar un banner discreto arriba cuando un `SUPERADMIN` está operando dentro del panel de un club (ej: *"Modo SuperAdmin — Administrando: [Nombre del Club] | Volver al Panel Clubify"*).

---

## 4. Planes y Reglas de Negocio (Feature Gating)
Los cobros en el MVP se gestionan **manualmente por transferencia bancaria** y se registran desde el Panel Clubify.
El sistema debe validar los límites del plan tanto en la **interfaz (UI)** (mostrando contadores y bloqueando botones al llegar al tope) como en el **backend (Server Actions / API)**.

| Funcionalidad | Plan Club (`BASICO`) | Plan Pro (`PRO`) |
| :--- | :--- | :--- |
| **Ficha de Jugadores y CT** | Grilla estándar. Sin página de detalle individual. | Grilla estándar + **Página de Detalle Individual** (ciudad/país, lado hábil, trayectoria con escudos y biografía). |
| **Disciplinas** | Máximo **2** disciplinas. | **Ilimitadas**. |
| **Categorías por Disciplina** | Máximo **3** categorías por cada disciplina. | **Ilimitadas**. |
| **Noticias activas** | Máximo **15** noticias activas (al llegar al límite debe borrar una para crear otra). Etiquetas libres y destacadas incluidas. | **Ilimitadas**. Etiquetas libres y destacadas incluidas. |
| **Categorías de Noticias** | Máximo **3** categorías. | **Ilimitadas**. |
| **Historia (Hitos)** | Máximo **5** hitos históricos. | **Ilimitados**. |
| **Sponsors (Tipos/Categorías)** | Máximo **1** categoría/tipo de sponsor. | Máximo **5** categorías/tipos de sponsor. |
| **Sponsors (Total)** | Máximo **3** sponsors en total. | Máximo **20** sponsors en total. |
| **Dominio Web** | Subdominio/ruta de Clubify. | Dominio propio (campo informativo/configuración de dominio custom). |

---

## 5. Especificación Funcional — Paneles de Administración

### 5.1. Panel Clubify (`/superadmin`) — Exclusivo `SUPERADMIN`
* **Gestión de Clubes (CRUD completo):**
  * Crear nuevo club (Nombre, Slug, Plan `BASICO`/`PRO`, Estado `TRIAL`/`ACTIVO`/`SUSPENDIDO`, Fecha inicio plan, Fecha fin / próximo pago, Observaciones internas) y generar su usuario `ADMIN_CLUB` inicial (Email, Contraseña temporal, Nombre, Apellido, Teléfono).
  * Si un club está `SUSPENDIDO`, su web pública muestra una pantalla amigable de "Sitio temporalmente inactivo" y su acceso al panel queda restringido a ver su estado de plan.
  * Botón **"Administrar este club"** -> redirige a `/admin/club/[clubId]`.
* **Historial de Pagos:** Registrar pagos manuales (fecha, monto, período cubierto, comprobante/nota, método: transferencia) y actualizar fecha de próximo pago.
* **Gestión de Usuarios (CRUD completo):** Ver, editar datos, resetear contraseña o desactivar usuarios de cualquier club.

### 5.2. Panel Club (`/admin/club/[clubId]`) — `ADMIN_CLUB` y `SUPERADMIN`
Navegación lateral (Sidebar) con las siguientes secciones:

1. **Mi Usuario (Perfil):**
   * Nombre, Apellido, Cargo/Rol en el club (ej. Presidente, CM, Secretario), Email (solo lectura o editable con cuidado), Teléfono de contacto (WhatsApp), Cambio de contraseña.
2. **Mi Plan (Solo lectura para `ADMIN_CLUB`):**
   * Plan actual (`BASICO` / `PRO`), Vigencia (Desde - Hasta), Fecha de próximo pago, Historial de pagos registrados, Términos y condiciones del servicio.
3. **Ajustes del Club:**
   * Nombre completo del club, Nombre corto del club, Slug (solo editable por SuperAdmin o validado como único).
   * Escudo original (PNG), Escudo blanco (PNG, para fondos oscuros), Escudo negro (PNG, para fondos claros).
   * Color principal (Hex) y Color secundario opcional (Hex).
4. **Inicio:**
   * **Hero (Slides):** Lista dinámica ordenada. **Regla estricta: mínimo 3 slides, máximo 5 slides.** (En el estado inicial del club o al cargar, impedir eliminar si hay ≤ 3 slides; deshabilitar "Agregar slide" si hay 5).
     * Campos por slide: Foto, Título, Texto, Texto del botón, URL/Redirección del botón.
   * **Partidos:** Bloque configurable de **exactamente hasta 3 partidos** (permite combinaciones libres: 2 últimos + 1 próximo, 1 último + 2 próximos, 3 próximos o 3 últimos).
     * Campos por partido: Tipo (`RESULTADO` o `PROXIMO`), Orden (1, 2, 3), Temporada, Liga, Torneo, Instancia, Fecha/Hora, Local (Nombre, Escudo PNG, Goles opcional), Visitante (Nombre, Escudo PNG, Goles opcional).
5. **Club:**
   * **Quiénes Somos:**
     * *Autoridades:* CRUD de integrantes (Nombre, Apellido, Foto PNG, Cargo, Orden).
     * *Cuerpo de texto:* Bloques ordenables (Subtítulo + Párrafo).
   * **Historia (Hitos cronológicos):**
     * CRUD de hitos (límite: 5 en `BASICO`, ilimitado en `PRO`).
     * Campos por hito: Fecha/Año, Título, Subtítulo (opcional), Texto, Foto (opcional).
   * **Contacto:**
     * Ubicación (dirección y link/embed opcional de mapa), Contacto 1 (Número, Cargo), Contacto 2 (Número, Cargo), Correo institucional, Redes sociales (Instagram, Facebook, X, YouTube opcionales).
6. **Planteles:**
   * Jerarquía: **Disciplinas** -> **Categorías** -> **Integrantes (Jugadores y Cuerpo Técnico)**.
   * Respeta límites de plan (2 disciplinas y 3 categorías por disciplina en `BASICO`).
   * **Jugadores:**
     * *Campos en ambos planes:* Nombre, Apellido, Fecha de nacimiento, Posición (ej. Arquero, Defensor, Mediocampista, Delantero, o texto adaptable a otras disciplinas), Dorsal (opcional), Foto 1:1 (JPG/PNG).
     * *Campos habilitados solo en Plan `PRO`:* Ciudad de nacimiento, País de nacimiento, Lado hábil (Derecho/Izquierdo/Ambidiestro), Biografía (opcional), Trayectoria (lista dinámica opcional: Nombre del club, Escudo PNG, Período).
   * **Cuerpo Técnico (CT):**
     * *Campos en ambos planes:* Nombre, Apellido, Fecha de nacimiento, Cargo (DT, PF, AT, MÉD, etc.), Foto 1:1 (JPG/PNG). *(Sin dorsal).*
     * *Campos habilitados solo en Plan `PRO`:* Biografía (opcional), Trayectoria (lista dinámica opcional: Nombre del club, Escudo PNG, Período).
7. **Noticias:**
   * **Categorías de Noticias:** CRUD completo (límite: 3 en `BASICO`, ilimitado en `PRO`).
   * **Noticias:** CRUD completo con búsqueda y filtro por categoría/estado (límite: 15 noticias activas en `BASICO`, ilimitado en `PRO`).
     * Campos: **1 sola foto principal (formato 16:9**, adaptable a 1:1 en tarjetas mediante CSS `object-cover`), Título, Subtítulo, Resumen, Texto ampliado (editor limpio), Categoría, Etiquetas libres (array de tags), Destacada (boolean), Fecha de publicación, Publicada (boolean).
8. **Socios:**
   * Texto principal (Subtítulo + Párrafo), Listado dinámico de Beneficios, Listado dinámico de Preguntas Frecuentes (Pregunta + Respuesta), Link o número de WhatsApp para asociarse.
9. **Sponsors:**
   * **Tipos/Categorías de Sponsor:** CRUD (límite: 1 en `BASICO`, hasta 5 en `PRO`). Ej: *Main Sponsor, Oro, Plata*.
   * **Sponsors:** CRUD (límite: 3 totales en `BASICO`, hasta 20 totales en `PRO`). Campos: Nombre, Categoría/Tipo, Logo (PNG), Link externo opcional, Orden.

---

## 6. Especificación Funcional — Sitio Web Público (`/[slug]`)

### Elementos Globales (presentes en todas las páginas del club)
* **Navbar:** Escudo del club (con contraste automático usando escudo original/blanco/negro), Nombre corto, links a `Inicio`, `Club`, `Planteles`, `Noticias`, `Socios`. Responsive con menú móvil.
* **Sección Sponsors (arriba del Footer):** Carrusel(es) infinito(s) horizontal(es) continuo(s) con los logos de los sponsors agrupados por categoría/tipo (si el club cargó sponsors).
* **Footer:** Escudo del club, datos de contacto rápido, redes sociales, links de navegación y crédito discreto *"Powered by Clubify"*.

### Páginas Públicas
1. **Inicio (`/[slug]`):**
   * Carrusel Hero (3 a 5 slides) con imagen de fondo, título, texto y CTA.
   * Bloque de los 3 Partidos (escudos, instancia, liga y resultado o fecha del próximo partido).
   * Resumen de Noticias destacadas y recientes (link a `/[slug]/noticias`).
   * Banner/Resumen de acceso rápido a Planteles y Socios.
2. **Club (`/[slug]/club`):**
   * Navegación interna o subrutas para:
     * **Quiénes Somos:** Presentación institucional + grilla de Autoridades.
     * **Historia:** Línea de tiempo cronológica visual con año, título, subtítulo, texto y foto.
     * **Contacto:** Ubicación, Contactos 1 y 2 (con enlace directo a WhatsApp), correo institucional y formulario de contacto simple.
3. **Planteles (`/[slug]/planteles`):**
   * Selector de Disciplina -> Selector de Categoría.
   * Grilla de Jugadores (agrupados por posición) y sección de Cuerpo Técnico.
   * **Comportamiento según Plan:**
     * Plan `BASICO`: Tarjetas informativas no clickeables (muestran foto 1:1, nombre, apellido, edad calculada, posición/cargo y dorsal).
     * Plan `PRO`: Hacer clic en cualquier Jugador o miembro del CT abre la vista detallada (`/[slug]/planteles/[memberId]`) mostrando todos sus datos, biografía y tabla/lista de trayectoria con escudos.
4. **Noticias (`/[slug]/noticias` y `/[slug]/noticias/[newsSlug]`):**
   * Listado paginado con buscador, filtro por categoría y filtro por etiqueta. Destacar visualmente las noticias marcadas como "Destacada".
   * Vista detallada de noticia con foto 16:9, fecha, categoría, etiquetas, título, subtítulo, cuerpo completo y noticias relacionadas.
5. **Socios (`/[slug]/socios`):**
   * Página única informativa: Presentación (subtítulo y párrafo), grilla/lista de Beneficios, acordeón de Preguntas Frecuentes y botón destacado (CTA) para asociarse.

---

## 7. Esquema Conceptual de Base de Datos (PostgreSQL / Supabase)
Tablas principales a crear con sus respectivas políticas RLS:
* `clubs` (id, name, short_name, slug, plan_type, status, plan_start_date, plan_end_date, next_payment_date, notes, logo_original_url, logo_white_url, logo_black_url, primary_color, secondary_color, custom_domain, created_at)
* `profiles` (id -> auth.users.id, club_id nullable, role, first_name, last_name, job_title, phone, email)
* `payments` (id, club_id, amount, payment_date, period_covered, notes, created_at)
* `hero_slides` (id, club_id, image_url, title, text, button_text, button_url, display_order)
* `matches` (id, club_id, match_type, display_order, season, league, tournament, stage, match_date, home_name, home_logo_url, home_goals, away_name, away_logo_url, away_goals)
* `club_authorities` (id, club_id, first_name, last_name, role, photo_url, display_order)
* `club_about_blocks` (id, club_id, subtitle, paragraph, display_order)
* `club_history_milestones` (id, club_id, date_label, title, subtitle, content, image_url, display_order)
* `club_contact` (club_id PK, address, map_url, contact1_phone, contact1_role, contact2_phone, contact2_role, email, social_links jsonb)
* `disciplines` (id, club_id, name, display_order)
* `categories` (id, club_id, discipline_id, name, display_order)
* `squad_members` (id, club_id, category_id, member_type ['PLAYER'|'STAFF'], first_name, last_name, birth_date, position_or_role, jersey_number, photo_url, birth_city, birth_country, dominant_side, biography, career_history jsonb)
* `news_categories` (id, club_id, name, slug)
* `news` (id, club_id, category_id, title, slug, subtitle, summary, content, image_url, tags text[], is_featured, is_published, published_at, created_at)
* `membership_info` (club_id PK, subtitle, paragraph, benefits jsonb, faqs jsonb, join_url_or_phone)
* `sponsor_categories` (id, club_id, name, display_order)
* `sponsors` (id, club_id, sponsor_category_id, name, logo_url, website_url, display_order)

**Política de Almacenamiento (Supabase Storage):**
* Bucket público `club-assets` organizado por carpetas `/{club_id}/{module}/{filename}` para escudos, slides, noticias, planteles y sponsors. Validar tamaño máximo de archivo y formatos permitidos (`image/png`, `image/jpeg`, `image/webp`).

---

## 8. Plan de Ejecución por Fases (Para trabajar iterativamente)
Ejecutar estrictamente una fase a la vez, verificando compilación y funcionamiento antes de avanzar:

* **Fase 1 — Base, Auth y Base de Datos:** Inicializar Next.js + Tailwind + shadcn/ui + cliente Supabase. Crear el script SQL completo con todas las tablas, índices, storage bucket y políticas RLS (incluyendo acceso total para `SUPERADMIN`). Implementar pantalla de Login (`/login`) y redirección según rol.
* **Fase 2 — Panel SuperAdmin (`/superadmin`):** CRUD de Clubes, creación de usuario inicial del club, gestión de estado/plan, registro manual de pagos y botón "Administrar este club".
* **Fase 3 — Panel Club: Core e Identidad:** Layout del Panel Club (`/admin/club/[clubId]`) con banner SuperAdmin, Mi Usuario, Mi Plan (lectura), Ajustes del Club (escudos y colores), Hero Slides (validación 3 a 5) y Partidos (3 bloques).
* **Fase 4 — Panel Club: Institucional y Sponsors:** Quiénes Somos (autoridades + bloques), Historia (con límite 5 vs ilimitado), Contacto, Socios (beneficios + FAQs) y Sponsors (con límite 3/1 tipo vs 20/5 tipos).
* **Fase 5 — Panel Club: Planteles y Noticias:** Disciplinas -> Categorías -> Jugadores/CT (habilitando campos extra solo si `plan_type === 'PRO'`) y módulo completo de Noticias + Categorías (validando tope de 15 noticias y 3 categorías en `BASICO`).
* **Fase 6 — Sitio Web Público (`/[slug]`):** Construir las 5 secciones públicas con diseño moderno, responsivo, variables CSS dinámicas por club, carrusel infinito de sponsors arriba del footer y ficha detallada de Jugador/CT condicional para Plan Pro.