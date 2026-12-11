import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Circle,
  CreditCard,
  ExternalLink,
  Home,
  MessageCircle,
  Newspaper,
  Plus,
  Settings,
  Share2,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlanBadge, StatusBadge } from "@/components/superadmin/status-badges";
import type { ClubAnalyticsSummary } from "@/lib/analytics";
import {
  SECTION_BANNER_KEYS,
  type AnalyticsSection,
  type Club,
  type ClubStatus,
  type PlanType,
} from "@/lib/clubs";
import { daysUntil, formatDate } from "@/lib/format";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/types";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { cn } from "@/lib/utils";

export type ClubDashboardData = {
  slidesCount: number;
  matchesCount: number;
  squadCount: number;
  playersCount: number;
  staffCount: number;
  membersWithoutPhotoCount: number;
  disciplinesCount: number;
  maxCategoriesInDiscipline: number;
  disciplineBreakdown: {
    id: string;
    name: string;
    categoriesCount: number;
    membersCount: number;
  }[];
  newsTotalCount: number;
  publishedNewsCount: number;
  scheduledNewsCount: number;
  draftNewsCount: number;
  latestNews: {
    id: string;
    title: string;
    slug: string;
    is_published: boolean;
    published_at: string | null;
    created_at: string;
  }[];
  historyCount: number;
  sponsorsCount: number;
  hasMembershipInfo: boolean;
  hasMembershipBenefits: boolean;
  hasSocialOrWhatsapp: boolean;
  configuredBannersCount: number;
  analytics: ClubAnalyticsSummary;
};

type DashboardCopy = {
  helloPrefix: string;
  heroSummary: string;
  editHomeBtn: string;
  trafficTitle: string;
  trafficDesc: string;
  todayVisits: string;
  last7Visits: string;
  last30Visits: string;
  interactions30: string;
  waClicks: string;
  membersClicks: string;
  shareClicks: string;
  dailyTrendTitle: string;
  topSectionsTitle: string;
  noVisitsYet: string;
  sectionNames: Record<AnalyticsSection, string>;
  quotasTitle: string;
  quotasDesc: string;
  quotaNews: string;
  quotaDisciplines: string;
  quotaCategoriesPerDisc: string;
  quotaHistory: string;
  quotaSponsors: string;
  subscriptionPlanLabel: string;
  planNames: Record<PlanType, string>;
  statusNames: Record<ClubStatus, string>;
  validityLabel: string;
  daysLeftTitle: string;
  nextPaymentLabel: string;
  noEndDate: string;
  renewalReminder: string;
  daysRemainingText: (d: number) => string;
  remainingLabel: (n: number) => string;
  newsBreakdownTitle: string;
  newsBreakdownDesc: string;
  publishedLabel: string;
  scheduledLabel: string;
  draftsLabel: string;
  newNewsBtn: string;
  latestNewsTitle: string;
  noNewsYet: string;
  squadsTitle: string;
  squadsDesc: string;
  playersLabel: string;
  staffLabel: string;
  missingPhotosAlert: (n: number) => string;
  goToSquadsBtn: string;
  noDisciplinesYet: string;
  categoriesWord: string;
  membersWord: string;
  checklistTitle: string;
  checklistDesc: (done: number, total: number) => string;
  stepCrest: string;
  stepCrestAction: string;
  stepBanners: (done: number, total: number) => string;
  stepBannersAction: string;
  stepSlides: string;
  stepSlidesAction: string;
  stepSponsors: string;
  stepSponsorsAction: string;
  stepPhotos: (n: number) => string;
  stepPhotosAction: string;
  stepMembership: string;
  stepMembershipAction: string;
  stepContact: string;
  stepContactAction: string;
  overdueShort: (d: number) => string;
  dueToday: string;
  dueInDays: (d: number) => string;
};

const DASHBOARD_COPY: Record<AppLocale, DashboardCopy> = {
  "es-AR": {
    helloPrefix: "Hola,",
    heroSummary:
      "Resumen ejecutivo de visitas, cupos de tu plan, contenido publicado y pendientes del sitio.",
    editHomeBtn: "Editar portada",
    trafficTitle: "Visitas y actividad del sitio",
    trafficDesc:
      "Tráfico público real de tu web en los últimos 30 días (sin contar visitas desde el panel).",
    todayVisits: "Visitas hoy",
    last7Visits: "Últimos 7 días",
    last30Visits: "Últimos 30 días",
    interactions30: "Interacciones (30d)",
    waClicks: "WhatsApp",
    membersClicks: "Socios",
    shareClicks: "Compartir",
    dailyTrendTitle: "Evolución diaria (últimos 14 días)",
    topSectionsTitle: "Secciones más visitadas",
    noVisitsYet: "Todavía no hay visitas registradas en el sitio público.",
    sectionNames: {
      inicio: "Inicio",
      club: "Club",
      planteles: "Planteles",
      noticias: "Noticias",
      socios: "Socios",
    },
    quotasTitle: "Estado del plan y cupos",
    quotasDesc: "Uso actual según los límites de tu plan.",
    quotaNews: "Noticias totales",
    quotaDisciplines: "Disciplinas",
    quotaCategoriesPerDisc: "Categorías (máx. por disciplina)",
    quotaHistory: "Hitos históricos",
    quotaSponsors: "Sponsors",
    subscriptionPlanLabel: "Plan y estado",
    planNames: { BASICO: "Plan Base", CLUB: "Plan Club", PRO: "Plan Pro" },
    statusNames: {
      ACTIVO: "Activo",
      TRIAL: "Período de prueba",
      SUSPENDIDO: "Suspendido",
    },
    validityLabel: "Vigencia",
    daysLeftTitle: "Vencimiento",
    nextPaymentLabel: "Próximo pago",
    noEndDate: "Sin fecha límite",
    renewalReminder:
      "Recordá abonar o renovar antes de la fecha límite para evitar suspensión.",
    daysRemainingText: (d) =>
      d === 1 ? "Falta 1 día" : `Faltan ${d} días`,
    remainingLabel: (n) => `${n} disponibles`,
    newsBreakdownTitle: "Noticias",
    newsBreakdownDesc: "Estado editorial de tus publicaciones.",
    publishedLabel: "Publicadas",
    scheduledLabel: "Programadas",
    draftsLabel: "Borradores",
    newNewsBtn: "Nueva noticia",
    latestNewsTitle: "Últimas notas cargadas",
    noNewsYet: "Todavía no cargaste noticias.",
    squadsTitle: "Estado de Planteles",
    squadsDesc: "Resumen de jugadores y cuerpo técnico por disciplina.",
    playersLabel: "Jugadores",
    staffLabel: "Cuerpo Técnico",
    missingPhotosAlert: (n) =>
      `Tenés ${n} ${n === 1 ? "integrante" : "integrantes"} sin foto cargada.`,
    goToSquadsBtn: "Ir a Planteles",
    noDisciplinesYet: "Todavía no creaste disciplinas ni categorías.",
    categoriesWord: "categorías",
    membersWord: "integrantes",
    checklistTitle: "Pendientes del sitio",
    checklistDesc: (done, total) =>
      `${done} de ${total} puntos completos para aprovechar el sitio al máximo.`,
    stepCrest: "Subir el escudo oficial del club",
    stepCrestAction: "Cargar escudo",
    stepBanners: (done, total) =>
      `Cargar portadas internas (${done}/${total} secciones)`,
    stepBannersAction: "Ir a portadas",
    stepSlides: "Cargar al menos un slide en el carrusel de Inicio",
    stepSlidesAction: "Editar inicio",
    stepSponsors: "Cargar auspiciantes / sponsors del club",
    stepSponsorsAction: "Ir a sponsors",
    stepPhotos: (n) =>
      `Completar fotos faltantes en Planteles (${n} pendientes)`,
    stepPhotosAction: "Completar fotos",
    stepMembership: "Completar beneficios de la campaña de Socios",
    stepMembershipAction: "Ir a socios",
    stepContact: "Configurar WhatsApp o redes sociales de contacto",
    stepContactAction: "Ir a contacto",
    overdueShort: (d) => `Vencido hace ${d}d`,
    dueToday: "Vence hoy",
    dueInDays: (d) => `En ${d} días`,
  },
  "es-ES": {
    helloPrefix: "Hola,",
    heroSummary:
      "Resumen ejecutivo de visitas, cupos de tu plan, contenido publicado y pendientes del sitio.",
    editHomeBtn: "Editar portada",
    trafficTitle: "Visitas y actividad del sitio",
    trafficDesc:
      "Tráfico público real de tu web en los últimos 30 días (sin contar visitas desde el panel).",
    todayVisits: "Visitas hoy",
    last7Visits: "Últimos 7 días",
    last30Visits: "Últimos 30 días",
    interactions30: "Interacciones (30d)",
    waClicks: "WhatsApp",
    membersClicks: "Socios",
    shareClicks: "Compartir",
    dailyTrendTitle: "Evolución diaria (últimos 14 días)",
    topSectionsTitle: "Secciones más visitadas",
    noVisitsYet: "Todavía no hay visitas registradas en el sitio público.",
    sectionNames: {
      inicio: "Inicio",
      club: "Club",
      planteles: "Plantillas",
      noticias: "Noticias",
      socios: "Socios",
    },
    quotasTitle: "Estado del plan y cupos",
    quotasDesc: "Uso actual según los límites de tu plan.",
    quotaNews: "Noticias totales",
    quotaDisciplines: "Disciplinas",
    quotaCategoriesPerDisc: "Categorías (máx. por disciplina)",
    quotaHistory: "Hitos históricos",
    quotaSponsors: "Patrocinadores",
    subscriptionPlanLabel: "Plan y estado",
    planNames: { BASICO: "Plan Base", CLUB: "Plan Club", PRO: "Plan Pro" },
    statusNames: {
      ACTIVO: "Activo",
      TRIAL: "Período de prueba",
      SUSPENDIDO: "Suspendido",
    },
    validityLabel: "Vigencia",
    daysLeftTitle: "Vencimiento",
    nextPaymentLabel: "Próximo pago",
    noEndDate: "Sin fecha límite",
    renewalReminder:
      "Recuerda abonar o renovar antes de la fecha límite para evitar la suspensión.",
    daysRemainingText: (d) =>
      d === 1 ? "Falta 1 día" : `Faltan ${d} días`,
    remainingLabel: (n) => `${n} disponibles`,
    newsBreakdownTitle: "Noticias",
    newsBreakdownDesc: "Estado editorial de tus publicaciones.",
    publishedLabel: "Publicadas",
    scheduledLabel: "Programadas",
    draftsLabel: "Borradores",
    newNewsBtn: "Nueva noticia",
    latestNewsTitle: "Últimas noticias creadas",
    noNewsYet: "Todavía no has creado noticias.",
    squadsTitle: "Estado de Plantillas",
    squadsDesc: "Resumen de jugadores y cuerpo técnico por disciplina.",
    playersLabel: "Jugadores",
    staffLabel: "Cuerpo Técnico",
    missingPhotosAlert: (n) =>
      `Tienes ${n} ${n === 1 ? "integrante" : "integrantes"} sin foto cargada.`,
    goToSquadsBtn: "Ir a Plantillas",
    noDisciplinesYet: "Todavía no has creado disciplinas ni categorías.",
    categoriesWord: "categorías",
    membersWord: "integrantes",
    checklistTitle: "Pendientes del sitio",
    checklistDesc: (done, total) =>
      `${done} de ${total} puntos completados para aprovechar la web al máximo.`,
    stepCrest: "Subir el escudo oficial del club",
    stepCrestAction: "Cargar escudo",
    stepBanners: (done, total) =>
      `Configurar portadas internas (${done}/${total} secciones)`,
    stepBannersAction: "Ir a portadas",
    stepSlides: "Añadir al menos un slide en el carrusel de Inicio",
    stepSlidesAction: "Editar inicio",
    stepSponsors: "Añadir patrocinadores del club",
    stepSponsorsAction: "Ir a patrocinadores",
    stepPhotos: (n) =>
      `Completar fotos faltantes en Plantillas (${n} pendientes)`,
    stepPhotosAction: "Completar fotos",
    stepMembership: "Completar beneficios de la campaña de Socios",
    stepMembershipAction: "Ir a socios",
    stepContact: "Configurar WhatsApp o redes sociales de contacto",
    stepContactAction: "Ir a contacto",
    overdueShort: (d) => `Vencido hace ${d}d`,
    dueToday: "Vence hoy",
    dueInDays: (d) => `En ${d} días`,
  },
  en: {
    helloPrefix: "Hello,",
    heroSummary:
      "Executive overview of site traffic, plan quotas, published content, and pending tasks.",
    editHomeBtn: "Edit home",
    trafficTitle: "Site visits & activity",
    trafficDesc:
      "Real public traffic over the last 30 days (excluding admin panel visits).",
    todayVisits: "Visits today",
    last7Visits: "Last 7 days",
    last30Visits: "Last 30 days",
    interactions30: "Interactions (30d)",
    waClicks: "WhatsApp",
    membersClicks: "Members",
    shareClicks: "Share",
    dailyTrendTitle: "Daily trend (last 14 days)",
    topSectionsTitle: "Most visited sections",
    noVisitsYet: "No public site visits recorded yet.",
    sectionNames: {
      inicio: "Home",
      club: "Club",
      planteles: "Squads",
      noticias: "News",
      socios: "Members",
    },
    quotasTitle: "Plan status & quotas",
    quotasDesc: "Current usage against your plan limits.",
    quotaNews: "Total articles",
    quotaDisciplines: "Sports / disciplines",
    quotaCategoriesPerDisc: "Categories (max per sport)",
    quotaHistory: "History milestones",
    quotaSponsors: "Sponsors",
    subscriptionPlanLabel: "Plan & status",
    planNames: { BASICO: "Base Plan", CLUB: "Club Plan", PRO: "Pro Plan" },
    statusNames: {
      ACTIVO: "Active",
      TRIAL: "Trial period",
      SUSPENDIDO: "Suspended",
    },
    validityLabel: "Validity",
    daysLeftTitle: "Expiration",
    nextPaymentLabel: "Next payment",
    noEndDate: "No expiration date",
    renewalReminder:
      "Remember to pay or renew before the deadline to avoid service interruption.",
    daysRemainingText: (d) =>
      d === 1 ? "1 day left" : `${d} days left`,
    remainingLabel: (n) => `${n} left`,
    newsBreakdownTitle: "News",
    newsBreakdownDesc: "Editorial status of your articles.",
    publishedLabel: "Published",
    scheduledLabel: "Scheduled",
    draftsLabel: "Drafts",
    newNewsBtn: "New article",
    latestNewsTitle: "Latest articles",
    noNewsYet: "No articles created yet.",
    squadsTitle: "Squads overview",
    squadsDesc: "Players and coaching staff breakdown by sport.",
    playersLabel: "Players",
    staffLabel: "Coaching Staff",
    missingPhotosAlert: (n) =>
      `You have ${n} ${n === 1 ? "member" : "members"} without a photo yet.`,
    goToSquadsBtn: "Go to Squads",
    noDisciplinesYet: "No sports or categories created yet.",
    categoriesWord: "categories",
    membersWord: "members",
    checklistTitle: "Site checklist",
    checklistDesc: (done, total) =>
      `${done} of ${total} items completed to get the most out of your site.`,
    stepCrest: "Upload the official club crest",
    stepCrestAction: "Upload crest",
    stepBanners: (done, total) =>
      `Configure section banners (${done}/${total} sections)`,
    stepBannersAction: "Go to banners",
    stepSlides: "Add at least one slide to the home carousel",
    stepSlidesAction: "Edit home",
    stepSponsors: "Add club sponsors",
    stepSponsorsAction: "Go to sponsors",
    stepPhotos: (n) => `Upload missing squad photos (${n} pending)`,
    stepPhotosAction: "Add photos",
    stepMembership: "Complete membership campaign benefits",
    stepMembershipAction: "Go to members",
    stepContact: "Set up WhatsApp or social links",
    stepContactAction: "Go to contact",
    overdueShort: (d) => `Overdue ${d}d`,
    dueToday: "Due today",
    dueInDays: (d) => `In ${d} days`,
  },
};

function formatShortDay(dayIso: string): string {
  const parts = dayIso.split("-");
  if (parts.length !== 3) return dayIso;
  return `${parts[2]}/${parts[1]}`;
}

export function DashboardOverview({
  club,
  stats,
  isSuperAdmin,
  isSuspended,
  adminLocale,
}: {
  club: Club;
  stats: ClubDashboardData;
  isSuperAdmin: boolean;
  isSuspended: boolean;
  adminLocale?: AppLocale;
}) {
  const locale = normalizeLocale(adminLocale ?? club.locale);
  const copy = getAdminClubCopy(locale);
  const t = DASHBOARD_COPY[locale];
  const base = `/admin/club/${club.id}`;
  const displayName = club.short_name || club.name;
  const endDays = club.plan_end_date
    ? daysUntil(club.plan_end_date, club.timezone)
    : null;
  const showRenewalNotice =
    club.status === "TRIAL" ||
    club.status === "SUSPENDIDO" ||
    (endDays !== null && endDays <= 7);
  const limits = PLAN_LIMITS[club.plan_type];

  const { analytics } = stats;
  const maxDailyVisits = Math.max(
    1,
    ...analytics.dailySeries.map((d) => d.visits)
  );
  const totalInteractions30 =
    analytics.whatsappClicks30 +
    analytics.membershipClicks30 +
    analytics.shareClicks30;

  const quotas: {
    label: string;
    used: number;
    limit: number | null;
    href: string;
  }[] = [
    {
      label: t.quotaNews,
      used: stats.newsTotalCount,
      limit: limits.activeNews,
      href: `${base}/noticias`,
    },
    {
      label: t.quotaDisciplines,
      used: stats.disciplinesCount,
      limit: limits.disciplines,
      href: `${base}/planteles`,
    },
    {
      label: t.quotaCategoriesPerDisc,
      used: stats.maxCategoriesInDiscipline,
      limit: limits.categoriesPerDiscipline,
      href: `${base}/planteles`,
    },
    {
      label: t.quotaHistory,
      used: stats.historyCount,
      limit: limits.historyMilestones,
      href: `${base}/club`,
    },
    {
      label: t.quotaSponsors,
      used: stats.sponsorsCount,
      limit: limits.sponsorsTotal,
      href: `${base}/sponsors`,
    },
  ];

  const hasCrest = Boolean(
    club.logo_original_url || club.logo_white_url || club.logo_black_url
  );
  const checklist = [
    {
      label: t.stepCrest,
      done: hasCrest,
      href: `${base}/ajustes`,
      action: t.stepCrestAction,
    },
    {
      label: t.stepBanners(
        stats.configuredBannersCount,
        SECTION_BANNER_KEYS.length
      ),
      done: stats.configuredBannersCount > 0,
      href: `${base}/ajustes`,
      action: t.stepBannersAction,
    },
    {
      label: t.stepSlides,
      done: stats.slidesCount > 0,
      href: `${base}/inicio`,
      action: t.stepSlidesAction,
    },
    {
      label: t.stepSponsors,
      done: stats.sponsorsCount > 0,
      href: `${base}/sponsors`,
      action: t.stepSponsorsAction,
    },
    ...(stats.squadCount > 0
      ? [
          {
            label: t.stepPhotos(stats.membersWithoutPhotoCount),
            done: stats.membersWithoutPhotoCount === 0,
            href: `${base}/planteles`,
            action: t.stepPhotosAction,
          },
        ]
      : []),
    {
      label: t.stepMembership,
      done: stats.hasMembershipBenefits,
      href: `${base}/socios`,
      action: t.stepMembershipAction,
    },
    {
      label: t.stepContact,
      done: stats.hasSocialOrWhatsapp,
      href: `${base}/club`,
      action: t.stepContactAction,
    },
  ];
  const completedSteps = checklist.filter((item) => item.done).length;

  return (
    <div className="space-y-6">
      {/* Encabezado de bienvenida */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t.helloPrefix} {displayName}
            </h1>
            <PlanBadge plan={club.plan_type} />
            <StatusBadge status={club.status} />
          </div>
          <p className="text-sm text-muted-foreground">{t.heroSummary}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-9"
            render={<Link href={`${base}/inicio`} />}
          >
            <Home className="size-3.5" />
            {t.editHomeBtn}
          </Button>
          <Button
            size="sm"
            className="min-h-10 sm:min-h-9"
            render={
              <a
                href={`/${club.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            {copy.dashboard.viewSite}
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
      </div>

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      {/* 1. Visitas y actividad del sitio */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="size-4 text-muted-foreground" />
                {t.trafficTitle}
              </CardTitle>
              <CardDescription>{t.trafficDesc}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t.todayVisits}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {analytics.todayVisits}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t.last7Visits}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {analytics.last7Visits}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t.last30Visits}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {analytics.last30Visits}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t.interactions30}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {totalInteractions30}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="size-3" />
                  {t.waClicks}: {analytics.whatsappClicks30}
                </span>
                <span className="inline-flex items-center gap-1">
                  <UserPlus className="size-3" />
                  {t.membersClicks}: {analytics.membershipClicks30}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Share2 className="size-3" />
                  {t.shareClicks}: {analytics.shareClicks30}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            {/* Gráfico de barras liviano CSS */}
            <div className="space-y-3 rounded-xl border border-border bg-muted/15 p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t.dailyTrendTitle}
              </p>
              {analytics.last30Visits === 0 ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  {t.noVisitsYet}
                </p>
              ) : (
                <div className="flex h-36 items-end gap-1.5 pt-4">
                  {analytics.dailySeries.map((point) => {
                    const pct =
                      point.visits > 0
                        ? Math.max(8, Math.round((point.visits / maxDailyVisits) * 100))
                        : 3;
                    return (
                      <div
                        key={point.day}
                        className="group flex min-w-0 flex-1 flex-col items-center gap-1.5"
                        title={`${formatShortDay(point.day)}: ${point.visits}`}
                      >
                        <div className="flex h-24 w-full items-end justify-center">
                          <div
                            className="w-full max-w-5 rounded-t-sm transition-all"
                            style={{
                              height: `${pct}%`,
                              backgroundColor:
                                point.visits > 0
                                  ? "var(--admin-club-accent)"
                                  : "var(--border)",
                              opacity: point.visits > 0 ? 0.9 : 0.5,
                            }}
                          />
                        </div>
                        <span className="truncate text-[10px] text-muted-foreground tabular-nums">
                          {formatShortDay(point.day)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Secciones más visitadas */}
            <div className="space-y-3 rounded-xl border border-border bg-muted/15 p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t.topSectionsTitle}
              </p>
              <div className="space-y-2.5">
                {analytics.sectionBreakdown.map((sec) => {
                  const pct =
                    analytics.last30Visits > 0
                      ? Math.round((sec.visits / analytics.last30Visits) * 100)
                      : 0;
                  return (
                    <div key={sec.section} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">
                          {t.sectionNames[sec.section]}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          {sec.visits} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(sec.visits > 0 ? 4 : 0, pct)}%`,
                            backgroundColor: "var(--admin-club-accent)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Plan & Cupos + 3. Noticias */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="text-base">{t.quotasTitle}</CardTitle>
              <CardDescription>{t.quotasDesc}</CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <PlanBadge plan={club.plan_type} />
              <StatusBadge status={club.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-muted-foreground">
                    {t.subscriptionPlanLabel}
                  </p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {t.planNames[club.plan_type]} · {t.statusNames[club.status]}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t.validityLabel}</p>
                  <p className="mt-0.5 font-medium text-foreground">
                    {club.plan_start_date && club.plan_end_date
                      ? `${formatDate(club.plan_start_date, locale)} — ${formatDate(club.plan_end_date, locale)}`
                      : club.plan_end_date
                        ? formatDate(club.plan_end_date, locale)
                        : t.noEndDate}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t.daysLeftTitle}</p>
                  {endDays !== null ? (
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          endDays < 0
                            ? "bg-red-500"
                            : endDays <= 5
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          "font-semibold",
                          endDays < 0
                            ? "text-red-600 dark:text-red-400"
                            : endDays <= 5
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-foreground"
                        )}
                      >
                        {endDays < 0
                          ? t.overdueShort(Math.abs(endDays))
                          : endDays === 0
                            ? t.dueToday
                            : t.daysRemainingText(endDays)}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-0.5 font-medium text-foreground">
                      {t.noEndDate}
                    </p>
                  )}
                </div>
                {club.next_payment_date && (
                  <div>
                    <p className="text-muted-foreground">{t.nextPaymentLabel}</p>
                    <p className="mt-0.5 font-medium text-foreground">
                      {formatDate(club.next_payment_date, locale)}
                    </p>
                  </div>
                )}
              </div>

              {showRenewalNotice && (
                <p className="border-t border-border/70 pt-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  {t.renewalReminder}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {quotas.map((q) => {
                const isUnlimited = q.limit === null;
                const pct =
                  !isUnlimited && q.limit && q.limit > 0
                    ? Math.min(100, Math.round((q.used / q.limit) * 100))
                    : 0;
                const remaining =
                  !isUnlimited && q.limit !== null ? Math.max(0, q.limit - q.used) : null;
                const atLimit = remaining === 0;

                return (
                  <Link
                    key={q.label}
                    href={q.href}
                    className="block space-y-1.5 rounded-lg p-1.5 transition-colors hover:bg-muted/40"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-foreground">{q.label}</span>
                      {isUnlimited ? (
                        <span className="flex items-center gap-1.5 tabular-nums">
                          <span className="font-semibold text-foreground">{q.used}</span>
                          <Badge variant="secondary" className="text-[10px]">
                            {copy.common.unlimited}
                          </Badge>
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "font-medium tabular-nums",
                            atLimit ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
                          )}
                        >
                          {q.used} / {q.limit} · {t.remainingLabel(remaining ?? 0)}
                        </span>
                      )}
                    </div>
                    {!isUnlimited && (
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(q.used > 0 ? 4 : 0, pct)}%`,
                            backgroundColor: atLimit
                              ? "#d97706"
                              : "var(--admin-club-accent)",
                          }}
                        />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              className="min-h-10 w-full sm:min-h-9"
              render={<Link href={`${base}/plan`} />}
            >
              <CreditCard className="size-3.5" />
              {copy.dashboard.managePlanBtn}
            </Button>
          </CardContent>
        </Card>

        {/* 3. Desglose de Noticias */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Newspaper className="size-4 text-muted-foreground" />
                {t.newsBreakdownTitle}
              </CardTitle>
              <CardDescription>{t.newsBreakdownDesc}</CardDescription>
            </div>
            <Button
              size="sm"
              className="min-h-9"
              render={<Link href={`${base}/noticias`} />}
            >
              <Plus className="size-3.5" />
              {t.newNewsBtn}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-border bg-muted/20 p-3 text-center">
                <p className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {stats.publishedNewsCount}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                  {t.publishedLabel}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-3 text-center">
                <p className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  {stats.scheduledNewsCount}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                  {t.scheduledLabel}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-3 text-center">
                <p className="text-xl font-bold tabular-nums text-muted-foreground">
                  {stats.draftNewsCount}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                  {t.draftsLabel}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t.latestNewsTitle}
              </p>
              {stats.latestNews.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                  {t.noNewsYet}
                </p>
              ) : (
                <div className="space-y-2">
                  {stats.latestNews.map((n) => (
                    <Link
                      key={n.id}
                      href={`${base}/noticias`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/15 px-3 py-2.5 text-sm transition-colors hover:bg-muted/40"
                    >
                      <span className="min-w-0 truncate font-medium text-foreground">
                        {n.title}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatDate(n.published_at ?? n.created_at, locale)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Estado de Planteles + 5. Pendientes del sitio */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <UsersRound className="size-4 text-muted-foreground" />
                {t.squadsTitle}
              </CardTitle>
              <CardDescription>{t.squadsDesc}</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="min-h-9"
              render={<Link href={`${base}/planteles`} />}
            >
              {t.goToSquadsBtn}
              <ArrowRight className="size-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">{t.playersLabel}</p>
                <p className="mt-0.5 text-xl font-bold tabular-nums">
                  {stats.playersCount}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">{t.staffLabel}</p>
                <p className="mt-0.5 text-xl font-bold tabular-nums">
                  {stats.staffCount}
                </p>
              </div>
            </div>

            {stats.membersWithoutPhotoCount > 0 && (
              <Link
                href={`${base}/planteles`}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-100/80 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  {t.missingPhotosAlert(stats.membersWithoutPhotoCount)}
                </span>
                <ArrowRight className="size-3.5 shrink-0" />
              </Link>
            )}

            {stats.disciplineBreakdown.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-3 py-5 text-center text-xs text-muted-foreground">
                {t.noDisciplinesYet}
              </p>
            ) : (
              <div className="space-y-2">
                {stats.disciplineBreakdown.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/15 px-3 py-2 text-sm"
                  >
                    <span className="truncate font-medium text-foreground">
                      {d.name}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {d.categoriesCount} {t.categoriesWord} · {d.membersCount}{" "}
                      {t.membersWord}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pendientes del sitio */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="text-base">{t.checklistTitle}</CardTitle>
              <CardDescription>
                {t.checklistDesc(completedSteps, checklist.length)}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="min-h-9"
              render={<Link href={`${base}/ajustes`} />}
            >
              <Settings className="size-3.5" />
              {copy.dashboard.editSettingsBtn}
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {checklist.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-muted/20 px-3 py-2.5 text-sm transition-colors hover:bg-muted/50"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="size-4 shrink-0 text-muted-foreground" />
                  )}
                  <span
                    className={cn(
                      "truncate",
                      item.done
                        ? "text-muted-foreground line-through"
                        : "font-medium text-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                </span>
                {!item.done && (
                  <span
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium"
                    style={{ color: "var(--admin-club-accent)" }}
                  >
                    {item.action}
                    <ArrowRight className="size-3" />
                  </span>
                )}
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
