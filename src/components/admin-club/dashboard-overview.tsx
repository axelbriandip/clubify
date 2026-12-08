import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  CreditCard,
  ExternalLink,
  Home,
  ImageIcon,
  Megaphone,
  Newspaper,
  Settings,
  Users,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlanBadge, StatusBadge } from "@/components/superadmin/status-badges";
import { SECTION_BANNER_KEYS, type Club } from "@/lib/clubs";
import { daysUntil, formatDate } from "@/lib/format";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const DASHBOARD_EXTRA: Record<
  AppLocale,
  {
    helloPrefix: string;
    heroSummary: string;
    editHomeBtn: string;
    checklistTitle: string;
    checklistDesc: (done: number, total: number) => string;
    stepCrest: string;
    stepCrestAction: string;
    stepBanners: (done: number, total: number) => string;
    stepBannersAction: string;
    stepSlides: string;
    stepSlidesAction: string;
    stepContent: string;
    stepContentAction: string;
    planCardDesc: string;
    overdueShort: (d: number) => string;
    dueToday: string;
    dueInDays: (d: number) => string;
    visualIdentityTitle: string;
    visualIdentityDesc: string;
  }
> = {
  "es-AR": {
    helloPrefix: "Hola,",
    heroSummary:
      "Resumen general de tu sitio público y accesos rápidos para administrar el club.",
    editHomeBtn: "Editar portada",
    checklistTitle: "Puesta a punto del sitio",
    checklistDesc: (done, total) =>
      `${done} de ${total} pasos completados para tener el club listo.`,
    stepCrest: "Subir escudo oficial del club",
    stepCrestAction: "Cargar escudo",
    stepBanners: (done, total) =>
      `Configurar portadas por sección (${done}/${total})`,
    stepBannersAction: "Ir a portadas",
    stepSlides: "Agregar al menos un slide en la portada principal",
    stepSlidesAction: "Editar inicio",
    stepContent: "Publicar noticias o cargar integrantes del plantel",
    stepContentAction: "Cargar contenido",
    planCardDesc: "Vigencia y próximo vencimiento de la suscripción.",
    overdueShort: (d) => `Vencido hace ${d}d`,
    dueToday: "Vence hoy",
    dueInDays: (d) => `En ${d} días`,
    visualIdentityTitle: "Identidad visual",
    visualIdentityDesc: "Escudos, colores y portadas de cada sección.",
  },
  "es-ES": {
    helloPrefix: "Hola,",
    heroSummary:
      "Resumen general de tu sitio público y accesos rápidos para administrar el club.",
    editHomeBtn: "Editar portada",
    checklistTitle: "Puesta a punto del sitio",
    checklistDesc: (done, total) =>
      `${done} de ${total} pasos completados para tener el club listo.`,
    stepCrest: "Subir escudo oficial del club",
    stepCrestAction: "Cargar escudo",
    stepBanners: (done, total) =>
      `Configurar portadas por sección (${done}/${total})`,
    stepBannersAction: "Ir a portadas",
    stepSlides: "Añadir al menos un slide en la portada principal",
    stepSlidesAction: "Editar inicio",
    stepContent: "Publicar noticias o cargar integrantes de la plantilla",
    stepContentAction: "Cargar contenido",
    planCardDesc: "Vigencia y próximo vencimiento de la suscripción.",
    overdueShort: (d) => `Vencido hace ${d}d`,
    dueToday: "Vence hoy",
    dueInDays: (d) => `En ${d} días`,
    visualIdentityTitle: "Identidad visual",
    visualIdentityDesc: "Escudos, colores y portadas de cada sección.",
  },
  en: {
    helloPrefix: "Hello,",
    heroSummary:
      "Overview of your public site and quick shortcuts to manage your club.",
    editHomeBtn: "Edit home",
    checklistTitle: "Site setup checklist",
    checklistDesc: (done, total) =>
      `${done} of ${total} steps completed to get your club ready.`,
    stepCrest: "Upload official club crest",
    stepCrestAction: "Upload crest",
    stepBanners: (done, total) => `Configure section banners (${done}/${total})`,
    stepBannersAction: "Go to banners",
    stepSlides: "Add at least one slide to the main home carousel",
    stepSlidesAction: "Edit home",
    stepContent: "Publish news or add squad members",
    stepContentAction: "Add content",
    planCardDesc: "Current validity and next subscription expiration.",
    overdueShort: (d) => `Overdue ${d}d`,
    dueToday: "Due today",
    dueInDays: (d) => `In ${d} days`,
    visualIdentityTitle: "Visual identity",
    visualIdentityDesc: "Crests, colors, and section banners.",
  },
};

export type ClubDashboardStats = {
  slidesCount: number;
  matchesCount: number;
  squadCount: number;
  newsCount: number;
  sponsorsCount: number;
  hasMembershipInfo: boolean;
  configuredBannersCount: number;
};

export function DashboardOverview({
  club,
  stats,
  isSuperAdmin,
  isSuspended,
  adminLocale,
}: {
  club: Club;
  stats: ClubDashboardStats;
  isSuperAdmin: boolean;
  isSuspended: boolean;
  adminLocale?: AppLocale;
}) {
  const locale = normalizeLocale(adminLocale ?? club.locale);
  const copy = getAdminClubCopy(locale);
  const t = DASHBOARD_EXTRA[locale];
  const base = `/admin/club/${club.id}`;
  const displayName = club.short_name || club.name;
  const endDays = club.plan_end_date ? daysUntil(club.plan_end_date) : null;

  const statCards = [
    {
      label: copy.dashboard.slidesLabel,
      value: stats.slidesCount,
      hint:
        stats.slidesCount === 0
          ? copy.dashboard.slidesEmpty
          : copy.dashboard.slidesActive,
      href: `${base}/inicio`,
      icon: ImageIcon,
    },
    {
      label: copy.dashboard.matchesLabel,
      value: stats.matchesCount,
      hint: copy.dashboard.matchesHint,
      href: `${base}/inicio`,
      icon: Calendar,
    },
    {
      label: copy.dashboard.squadsLabel,
      value: stats.squadCount,
      hint: copy.dashboard.squadsHint,
      href: `${base}/planteles`,
      icon: UsersRound,
    },
    {
      label: copy.dashboard.newsLabel,
      value: stats.newsCount,
      hint: copy.dashboard.newsHint,
      href: `${base}/noticias`,
      icon: Newspaper,
    },
    {
      label: copy.dashboard.sponsorsLabel,
      value: stats.sponsorsCount,
      hint: copy.dashboard.sponsorsHint,
      href: `${base}/sponsors`,
      icon: Megaphone,
    },
    {
      label: copy.dashboard.membersLabel,
      value: stats.hasMembershipInfo ? copy.common.active : copy.common.pending,
      hint: stats.hasMembershipInfo
        ? copy.dashboard.membersConfigured
        : copy.dashboard.membersPending,
      href: `${base}/socios`,
      icon: Users,
    },
  ];

  const hasCrest = Boolean(club.logo_original_url || club.logo_white_url || club.logo_black_url);
  const checklist = [
    {
      label: t.stepCrest,
      done: hasCrest,
      href: `${base}/ajustes`,
      action: t.stepCrestAction,
    },
    {
      label: t.stepBanners(stats.configuredBannersCount, SECTION_BANNER_KEYS.length),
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
      label: t.stepContent,
      done: stats.newsCount > 0 || stats.squadCount > 0,
      href: stats.newsCount === 0 ? `${base}/noticias` : `${base}/planteles`,
      action: t.stepContentAction,
    },
  ];

  const completedSteps = checklist.filter((item) => item.done).length;

  return (
    <div className="space-y-6">
      {/* Encabezado de bienvenida */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t.helloPrefix} {displayName}
            </h1>
            <PlanBadge plan={club.plan_type} />
            <StatusBadge status={club.status} />
          </div>
          <p className="text-sm text-muted-foreground">{t.heroSummary}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            render={<Link href={`${base}/inicio`} />}
            style={{
              backgroundColor: "var(--admin-club-primary, #0f172a)",
              color: "var(--admin-club-primary-fg, #ffffff)",
            }}
            className="min-h-10 ring-1 ring-black/10 hover:opacity-90 dark:ring-white/15"
          >
            <Home className="size-4" />
            {t.editHomeBtn}
          </Button>
          <Button
            variant="outline"
            className="min-h-10"
            render={
              <a
                href={`/${club.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            {copy.dashboard.viewSite}
            <ExternalLink className="size-4" />
          </Button>
        </div>
      </div>

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      {/* Métricas de contenido */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group block rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Card className="h-full transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-foreground/20 group-hover:shadow-sm">
                <CardContent className="flex items-center justify-between gap-4 pt-1">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      {item.value}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.hint}</p>
                  </div>
                  <div
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: "var(--admin-club-soft)",
                      color: "var(--admin-club-accent)",
                      borderColor: "var(--admin-club-border)",
                    }}
                  >
                    <Icon className="size-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Checklist + Estado de suscripción */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>{t.checklistTitle}</CardTitle>
              <CardDescription>
                {t.checklistDesc(completedSteps, checklist.length)}
              </CardDescription>
            </div>
            <span
              className="rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: "var(--admin-club-soft)",
                color: "var(--admin-club-accent)",
                borderColor: "var(--admin-club-border)",
              }}
            >
              {Math.round((completedSteps / checklist.length) * 100)}%
            </span>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {checklist.map((step) => (
              <div
                key={step.label}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm",
                  step.done
                    ? "border-border/60 bg-muted/30 text-muted-foreground"
                    : "border-border bg-background text-foreground"
                )}
              >
                <div className="flex items-center gap-2.5">
                  {step.done ? (
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="size-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className={cn(step.done && "line-through")}>
                    {step.label}
                  </span>
                </div>
                {!step.done && (
                  <Link
                    href={step.href}
                    className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                    style={{ color: "var(--admin-club-accent)" }}
                  >
                    {step.action}
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="size-4 text-muted-foreground" />
                {copy.dashboard.planCardTitle}
              </CardTitle>
              <CardDescription>{t.planCardDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/35 px-3.5 py-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {copy.dashboard.endDateLabel}
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatDate(club.plan_end_date, locale)}
                  </p>
                </div>
                {endDays !== null && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-medium",
                      endDays < 0
                        ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                        : endDays <= 5
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    )}
                  >
                    {endDays < 0
                      ? t.overdueShort(Math.abs(endDays))
                      : endDays === 0
                        ? t.dueToday
                        : t.dueInDays(endDays)}
                  </span>
                )}
              </div>

              <Button
                variant="outline"
                className="min-h-10 w-full justify-between"
                render={<Link href={`${base}/plan`} />}
              >
                {copy.dashboard.managePlanBtn}
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Settings className="size-4 text-muted-foreground" />
                {t.visualIdentityTitle}
              </CardTitle>
              <CardDescription>{t.visualIdentityDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="min-h-10 w-full justify-between"
                render={<Link href={`${base}/ajustes`} />}
              >
                {copy.dashboard.editSettingsBtn}
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
