import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ExternalLink,
  Mail,
  Megaphone,
  MessageCircle,
  Newspaper,
  Palette,
  Share2,
  Shield,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import {
  buildPlatformMailtoUrl,
  buildPlatformWhatsAppUrl,
  formatPlatformPriceARS,
  type DemoClubPreview,
  type PlatformSettings,
} from "@/lib/platform-settings";
import { getClubTheme } from "@/lib/public-helpers";

const STEPS = [
  {
    number: "01",
    title: "Activamos tu club",
    description:
      "Cargamos tu escudo, colores oficiales y te damos acceso inmediato a tu propio panel autoadministrable.",
  },
  {
    number: "02",
    title: "Cargás todo desde el celu",
    description:
      "Publicás partidos, resultados, planteles, noticias, beneficios para socios y sponsors sin saber programar.",
  },
  {
    number: "03",
    title: "Difundís como un club de Primera",
    description:
      "Cada noticia genera placas listas para WhatsApp, Facebook e Instagram para llegar a toda tu comunidad.",
  },
];

const FEATURES = [
  {
    icon: Palette,
    title: "Identidad 100% propia",
    description:
      "Tus colores oficiales, tres versiones de escudo (original, blanco y negro) y 7 portadas con encuadre Pan & Zoom.",
  },
  {
    icon: Calendar,
    title: "Agenda y Resultados",
    description:
      "Tres bloques independientes en portada para combinar próximos partidos y resultados con catálogo de rivales y categorías.",
  },
  {
    icon: UsersRound,
    title: "Planteles y fichas PRO",
    description:
      "Jugadores y cuerpo técnico ordenados por disciplina, categoría, posición, dorsal y ficha individual con trayectoria.",
  },
  {
    icon: Share2,
    title: "Noticias + placas automáticas",
    description:
      "Publicá novedades al instante o programalas. Cada nota genera su placa 1200×630 para WhatsApp/FB y 1080×1080 para Instagram.",
  },
  {
    icon: Users,
    title: "Campaña de Socios",
    description:
      "Mostrá beneficios, preguntas frecuentes y conectá el botón “Asociate” directo a tu WhatsApp, formulario o link de pago.",
  },
  {
    icon: Megaphone,
    title: "Sponsors en carrusel",
    description:
      "Espacio destacado para tus auspiciantes con carrusel infinito. Con 3 o 4 comercios locales el club cubre el abono mensual.",
  },
  {
    icon: Smartphone,
    title: "Panel pensado para dirigentes",
    description:
      "Diseñado para usarse desde el celular en la cancha o desde la compu, con modo claro, modo oscuro y cero tecnicismos.",
  },
];

const FAQS = [
  {
    q: "¿Necesito conocimientos técnicos o saber programar?",
    a: "Para nada. Si sabés mandar un mensaje o subir una foto desde el celular, podés administrar todo el sitio web de tu club en minutos.",
  },
  {
    q: "¿Puedo cargar resultados y noticias directamente desde el celular?",
    a: "Sí. Tanto el sitio público como el panel de administración están pensados primero para celular, para que actualices un partido o una noticia apenas termina.",
  },
  {
    q: "¿Puedo empezar con el Plan Club (Básico) y pasar a Pro más adelante?",
    a: "Sí, podés subir de plan en cualquier momento sin perder ni una foto, noticia ni jugador cargado. Y si alguna vez bajás de plan, tus datos históricos también se conservan.",
  },
  {
    q: "¿El Plan Pro permite usar nuestro dominio propio (.com.ar)?",
    a: "Sí. En el Plan Club tenés tu enlace directo dentro de Clubify (ej. clubify.../tu-club) y en el Plan Pro podés conectar tu dominio propio como tuclub.com.ar.",
  },
  {
    q: "¿Cómo se abona el servicio mensual?",
    a: "El abono es mensual por transferencia bancaria y no tiene costos ocultos de instalación ni contratos largos.",
  },
  {
    q: "¿Cómo ayuda el módulo de Sponsors a financiar la web del club?",
    a: "Tu sitio incluye una sección y carrusel permanente de auspiciantes arriba del pie de página. Ofreciendo ese espacio a comercios locales, el club recupera fácilmente la cuota mensual.",
  },
];

function PlanContactButton({
  planLabel,
  whatsapp,
  email,
  highlighted,
}: {
  planLabel: string;
  whatsapp: string | null;
  email: string | null;
  highlighted?: boolean;
}) {
  const waMessage = `Hola! Quiero consultar por el ${planLabel} de Clubify para nuestro club.`;
  const waHref = buildPlatformWhatsAppUrl(whatsapp, waMessage);
  const mailHref = buildPlatformMailtoUrl(
    email,
    `Consulta ${planLabel} — Clubify`,
    waMessage
  );
  const href = waHref ?? mailHref;

  const baseClass = highlighted
    ? "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-emerald-400"
    : "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800";

  if (!href) {
    return (
      <span className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-5 text-sm font-medium text-slate-500">
        Contacto comercial pendiente
      </span>
    );
  }

  return (
    <a
      href={href}
      target={waHref ? "_blank" : undefined}
      rel={waHref ? "noopener noreferrer" : undefined}
      className={baseClass}
    >
      <MessageCircle className="size-4" />
      Consultar por {planLabel}
    </a>
  );
}

export function ClubifyLanding({
  settings,
  demoClub,
  panelHref,
  fontClassName,
}: {
  settings: PlatformSettings;
  demoClub: DemoClubPreview | null;
  panelHref: string | null;
  fontClassName: string;
}) {
  const demoMessage =
    "Hola! Quiero pedir una demo de Clubify para nuestro club.";
  const primaryWaHref = buildPlatformWhatsAppUrl(
    settings.sales_whatsapp,
    demoMessage
  );
  const primaryMailHref = buildPlatformMailtoUrl(
    settings.sales_email,
    "Solicitud de demo — Clubify",
    demoMessage
  );
  const demoCtaHref = primaryWaHref ?? primaryMailHref ?? "#planes";
  const demoCtaExternal = Boolean(primaryWaHref);

  const basicLimits = PLAN_LIMITS.BASICO;
  const proLimits = PLAN_LIMITS.PRO;

  const showBasicPrice =
    settings.show_prices && settings.basic_price_ars !== null;
  const showProPrice =
    settings.show_prices && settings.pro_price_ars !== null;
  const hasTrialBadge =
    settings.trial_days !== null && settings.trial_days > 0;

  const demoTheme = demoClub
    ? getClubTheme(demoClub.primary_color, demoClub.secondary_color)
    : null;
  const demoLogo = demoClub
    ? (demoClub.logo_original_url ?? demoClub.logo_white_url ?? null)
    : null;

  const planRows: {
    label: string;
    basic: string | boolean;
    pro: string | boolean;
  }[] = [
    {
      label: "Disciplinas",
      basic: `Hasta ${basicLimits.disciplines}`,
      pro: "Ilimitadas",
    },
    {
      label: "Categorías por disciplina",
      basic: `Hasta ${basicLimits.categoriesPerDiscipline}`,
      pro: "Ilimitadas",
    },
    {
      label: "Noticias publicadas",
      basic: `Hasta ${basicLimits.activeNews}`,
      pro: "Ilimitadas",
    },
    {
      label: "Categorías de noticias",
      basic: `Hasta ${basicLimits.newsCategories}`,
      pro: "Ilimitadas",
    },
    {
      label: "Hitos de Historia",
      basic: `Hasta ${basicLimits.historyMilestones}`,
      pro: "Ilimitados",
    },
    {
      label: "Niveles de sponsors",
      basic: `${basicLimits.sponsorCategories} nivel`,
      pro: `Hasta ${proLimits.sponsorCategories} niveles`,
    },
    {
      label: "Sponsors totales",
      basic: `Hasta ${basicLimits.sponsorsTotal}`,
      pro: `Hasta ${proLimits.sponsorsTotal}`,
    },
    {
      label: "Ficha individual de jugador y trayectoria",
      basic: basicLimits.playerDetailPage,
      pro: proLimits.playerDetailPage,
    },
    {
      label: "Dominio propio (.com.ar)",
      basic: basicLimits.customDomain,
      pro: proLimits.customDomain,
    },
  ];

  return (
    <div
      className={`${fontClassName} landing-root font-landing-sans min-h-screen overflow-x-clip bg-slate-50 text-slate-900`}
    >
      <LandingNavbar
        panelHref={panelHref}
        demoCtaHref={demoCtaHref}
        demoCtaExternal={demoCtaExternal}
      />

      {/* 1. HERO */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#090e1a] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(16, 185, 129, 0.22), transparent 45%), radial-gradient(circle at 85% 25%, rgba(56, 189, 248, 0.16), transparent 42%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
              <Sparkles className="size-3.5" />
              Plataforma web para clubes deportivos
            </div>

            <h1 className="font-landing-display text-4xl leading-[0.98] font-extrabold tracking-tight uppercase sm:text-5xl lg:text-6xl">
              La web oficial de tu club,{" "}
              <span className="text-emerald-400">lista para jugar</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Mostrá partidos, planteles, noticias, campaña de socios y sponsors
              con los colores y escudos de tu institución. Autoadministrable desde
              el celular, sin saber programar.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={demoCtaHref}
                target={demoCtaExternal ? "_blank" : undefined}
                rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition-colors hover:bg-emerald-400"
              >
                {primaryWaHref ? (
                  <>
                    <MessageCircle className="size-4" />
                    Pedir demo por WhatsApp
                  </>
                ) : primaryMailHref ? (
                  <>
                    <Mail className="size-4" />
                    Solicitar demo
                  </>
                ) : (
                  <>
                    Ver planes
                    <ArrowRight className="size-4" />
                  </>
                )}
              </a>

              {demoClub && (
                <a
                  href={`/${demoClub.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Ver club de ejemplo
                  <ExternalLink className="size-4 text-emerald-300" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-400" />
                Sin costos de instalación
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-400" />
                Adaptado 100% a celular
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-400" />
                Listo en el día
              </span>
            </div>
          </div>

          {/* Composición ilustrativa HTML/CSS */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg rounded-2xl border border-white/15 bg-slate-900/90 p-4 shadow-2xl sm:p-5">
              {/* Barra superior simulada */}
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500 text-xs font-bold text-slate-950">
                    CA
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Club Atlético Ejemplo
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Sitio Oficial · Primera División
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  En vivo
                </span>
              </div>

              {/* Bloque partido */}
              <div className="mb-3 rounded-xl border border-white/10 bg-slate-950/80 p-3.5">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  <span>Último resultado · Primera</span>
                  <span className="text-emerald-400">Torneo Apertura</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold">
                      LOC
                    </span>
                    <span className="text-sm font-semibold">Nuestro Club</span>
                  </div>
                  <div className="font-landing-display rounded-lg bg-white/10 px-3 py-1 text-xl font-bold tracking-wider">
                    2 - 0
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-300">
                      Rival FC
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-slate-300">
                      VIS
                    </span>
                  </div>
                </div>
              </div>

              {/* Placa de noticia + vista móvil */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300 uppercase">
                    <Newspaper className="size-3" />
                    Placa WhatsApp / IG
                  </div>
                  <p className="text-xs font-semibold leading-snug text-white">
                    Gran triunfo de local para seguir en lo más alto
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Imagen 1200×630 y 1080×1080 listas para compartir.
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300 uppercase">
                    <Trophy className="size-3" />
                    Campaña de Socios
                  </div>
                  <p className="text-xs font-semibold leading-snug text-white">
                    Asociate directo desde la web
                  </p>
                  <p className="mt-1 text-[11px] text-emerald-100/80">
                    Beneficios, cuotas y botón directo a WhatsApp.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CÓMO FUNCIONA */}
      <section id="como-funciona" className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-600 uppercase">
              Simple de principio a fin
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-4xl">
              En 3 pasos tenés el club online
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Diseñado para comisiones directivas y encargados de prensa con poco
              tiempo.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-colors hover:border-slate-300"
              >
                <span className="font-landing-display text-3xl font-extrabold text-emerald-600">
                  {step.number}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FUNCIONALIDADES */}
      <section id="funciones" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-600 uppercase">
              Todo en un solo lugar
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-4xl">
              Herramientas pensadas para clubes reales
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Cada sección está lista para cargar tu contenido y reflejar la
              identidad de tu club.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-shadow hover:shadow-md"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-slate-950 text-emerald-400">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-950">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CLUB DEMO EN VIVO (condicional) */}
      {demoClub && demoTheme && (
        <section className="border-y border-slate-200 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 text-white shadow-xl">
              <div
                className="h-2 w-full"
                style={{ backgroundColor: demoTheme.primary }}
              />
              <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  {demoLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={demoLogo}
                      alt={demoClub.name}
                      className="size-16 shrink-0 rounded-2xl border border-white/15 bg-white object-contain p-1.5"
                    />
                  ) : (
                    <div
                      className="flex size-16 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold"
                      style={{
                        backgroundColor: demoTheme.primary,
                        color: demoTheme.primaryFg,
                      }}
                    >
                      {(demoClub.short_name || demoClub.name)
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-0.5 text-[11px] font-semibold text-emerald-300 uppercase">
                      Mirá cómo queda un club real
                    </span>
                    <h2 className="font-landing-display text-2xl font-extrabold uppercase sm:text-3xl">
                      {demoClub.name}
                    </h2>
                    <p className="max-w-xl text-sm text-slate-300">
                      Recorré un sitio completo funcionando en vivo: portada,
                      planteles, noticias compartibles, historia y socios.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
                  <a
                    href={`/${demoClub.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                  >
                    Recorrer sitio demo
                    <ExternalLink className="size-4" />
                  </a>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                    <a
                      href={`/${demoClub.slug}/planteles`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/15 px-2.5 py-1 hover:bg-white/10"
                    >
                      Planteles ↗
                    </a>
                    <a
                      href={`/${demoClub.slug}/noticias`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/15 px-2.5 py-1 hover:bg-white/10"
                    >
                      Noticias ↗
                    </a>
                    <a
                      href={`/${demoClub.slug}/socios`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/15 px-2.5 py-1 hover:bg-white/10"
                    >
                      Socios ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. PLANES Y PRECIOS */}
      <section id="planes" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-600 uppercase">
              Planes transparentes
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-4xl">
              Elegí el plan ideal para tu club
            </h2>
            {hasTrialBadge && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
                <Sparkles className="size-3.5" />
                Incluye {settings.trial_days} días de prueba inicial
              </div>
            )}
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Plan Club (Básico) */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 uppercase">
                    Plan Club (Básico)
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-baseline gap-2">
                  <span className="font-landing-display text-4xl font-extrabold text-slate-950 sm:text-5xl">
                    {showBasicPrice
                      ? formatPlatformPriceARS(settings.basic_price_ars!)
                      : "Consultar valor"}
                  </span>
                  {showBasicPrice && (
                    <span className="text-sm text-slate-500">
                      {settings.billing_period_label}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  Ideal para clubes que quieren profesionalizar su presencia web
                  de forma rápida y accesible.
                </p>

                <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-sm">
                  {planRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-slate-600">{row.label}</span>
                      {typeof row.basic === "boolean" ? (
                        row.basic ? (
                          <Check className="size-4 shrink-0 text-emerald-600" />
                        ) : (
                          <X className="size-4 shrink-0 text-slate-300" />
                        )
                      ) : (
                        <span className="shrink-0 font-semibold text-slate-900">
                          {row.basic}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <PlanContactButton
                  planLabel="Plan Club (Básico)"
                  whatsapp={settings.sales_whatsapp}
                  email={settings.sales_email}
                />
              </div>
            </div>

            {/* Plan Pro */}
            <div className="relative flex flex-col justify-between rounded-3xl border-2 border-emerald-500 bg-slate-950 p-6 text-white shadow-xl sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 uppercase">
                    Plan Pro
                  </span>
                  <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950 uppercase">
                    Más elegido
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-baseline gap-2">
                  <span className="font-landing-display text-4xl font-extrabold text-white sm:text-5xl">
                    {showProPrice
                      ? formatPlatformPriceARS(settings.pro_price_ars!)
                      : "Consultar valor"}
                  </span>
                  {showProPrice && (
                    <span className="text-sm text-slate-400">
                      {settings.billing_period_label}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-slate-300">
                  Sin límites de contenido, con fichas individuales de plantel,
                  más espacios de sponsors y dominio propio (.com.ar).
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
                  {planRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-slate-300">{row.label}</span>
                      {typeof row.pro === "boolean" ? (
                        row.pro ? (
                          <Check className="size-4 shrink-0 text-emerald-400" />
                        ) : (
                          <X className="size-4 shrink-0 text-slate-600" />
                        )
                      ) : (
                        <span className="shrink-0 font-semibold text-emerald-300">
                          {row.pro}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <PlanContactButton
                  planLabel="Plan Pro"
                  whatsapp={settings.sales_whatsapp}
                  email={settings.sales_email}
                  highlighted
                />
              </div>
            </div>
          </div>

          {settings.pricing_note && (
            <p className="mt-6 text-center text-xs text-slate-500 sm:text-sm">
              {settings.pricing_note}
            </p>
          )}
        </div>
      </section>

      {/* 6. PREGUNTAS FRECUENTES */}
      <section id="faq" className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-600 uppercase">
              Dudas comunes
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-4xl">
              Preguntas frecuentes
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4 open:bg-white open:shadow-xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-950 sm:text-base">
                  <span>{item.q}</span>
                  <ChevronDown className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA FINAL + FOOTER */}
      <section className="border-t border-slate-200 bg-[#090e1a] py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-landing-display text-3xl font-extrabold uppercase sm:text-4xl">
            Llevá la presencia digital de tu club al próximo nivel
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Escribinos y te mostramos en vivo cómo se ve tu club cargado en
            Clubify.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={demoCtaHref}
              target={demoCtaExternal ? "_blank" : undefined}
              rel={demoCtaExternal ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <MessageCircle className="size-4" />
              Pedir demo ahora
            </a>
            <Link
              href={panelHref ?? "/login"}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {panelHref ? "Ir a mi panel" : "Ingresar al panel"}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#060911] py-8 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 text-white">
            <Shield className="size-4 text-emerald-400" />
            <span className="font-landing-display text-base font-bold uppercase">
              Clubify
            </span>
            <span className="text-slate-500">· Sitios web para clubes</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {primaryWaHref && (
              <a
                href={primaryWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <MessageCircle className="size-3.5" />
                WhatsApp
              </a>
            )}
            {settings.sales_email && (
              <a
                href={`mailto:${settings.sales_email}`}
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Mail className="size-3.5" />
                {settings.sales_email}
              </a>
            )}
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Camera className="size-3.5" />
                Instagram
              </a>
            )}
            <Link href="/login" className="hover:text-white">
              Acceso al panel
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
