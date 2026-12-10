import { AlertTriangle, ExternalLink, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlanBadge, StatusBadge } from "@/components/superadmin/status-badges";
import { TermsDialogButton } from "@/components/admin-club/terms-dialog";
import { requireClubAccess } from "@/lib/auth-guard";
import { PAYMENT_COLUMNS, type Payment } from "@/lib/clubs";
import {
  DUE_SOON_DAYS,
  GRACE_DAYS,
  addDays,
  daysUntil,
  formatARS,
  formatDate,
} from "@/lib/format";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_COMPARISON, PLAN_LIMITS } from "@/lib/plan-limits";
import { cn } from "@/lib/utils";

const PLAN_TEXT = {
  "es-AR": {
    manageInClubify: "Gestionar plan y pagos en Panel Grex Club",
    suspendedTitle: "El club se encuentra suspendido",
    suspendedSuperAdmin:
      "El sitio público muestra el aviso de sitio inactivo y los administradores del club solo tienen acceso a esta sección hasta reactivarlo desde el Panel Grex Club.",
    readOnlySubtitle: "Información de solo lectura administrada por Grex Club.",
    planStart: "Inicio del plan",
    planEnd: "Fin del plan",
    gracePrefix: "Límite de gracia",
    daysUnit: "días",
    nextPayment: "Próximo pago",
    expiredAgo: (d: number) => `Vencido hace ${d} ${d === 1 ? "día" : "días"}`,
    dueToday: "Vence hoy",
    dueIn: (d: number) => `Vence en ${d} ${d === 1 ? "día" : "días"}`,
    webAddress: "Dirección web",
    viewPublicSite: "Ver sitio público",
    baseRoute: "Ruta base",
    comparisonDesc: "Comparativa entre Plan Base, Plan Club y Plan Pro.",
    featureCol: "Funcionalidad",
    basicPlan: "Plan Base",
    clubPlan: "Plan Club",
    proPlan: "Plan Pro",
    yourPlan: "Tu plan",
    paymentsTitle: "Historial de pagos",
    paymentsDesc: "Pagos registrados manualmente por Grex Club.",
    noPayments: "Todavía no hay pagos registrados para este club.",
    dateCol: "Fecha",
    periodCol: "Período cubierto",
    amountCol: "Monto",
    notesCol: "Detalle",
  },
  "es-ES": {
    manageInClubify: "Gestionar plan y pagos en Panel Grex Club",
    suspendedTitle: "El club se encuentra suspendido",
    suspendedSuperAdmin:
      "El sitio público muestra el aviso de sitio inactivo y los administradores del club solo tienen acceso a esta sección hasta reactivarlo desde el Panel Grex Club.",
    readOnlySubtitle: "Información de solo lectura administrada por Grex Club.",
    planStart: "Inicio del plan",
    planEnd: "Fin del plan",
    gracePrefix: "Límite de gracia",
    daysUnit: "días",
    nextPayment: "Próximo pago",
    expiredAgo: (d: number) => `Vencido hace ${d} ${d === 1 ? "día" : "días"}`,
    dueToday: "Vence hoy",
    dueIn: (d: number) => `Vence en ${d} ${d === 1 ? "día" : "días"}`,
    webAddress: "Dirección web",
    viewPublicSite: "Ver sitio público",
    baseRoute: "Ruta base",
    comparisonDesc: "Comparativa entre Plan Base, Plan Club y Plan Pro.",
    featureCol: "Funcionalidad",
    basicPlan: "Plan Base",
    clubPlan: "Plan Club",
    proPlan: "Plan Pro",
    yourPlan: "Tu plan",
    paymentsTitle: "Historial de pagos",
    paymentsDesc: "Pagos registrados manualmente por Grex Club.",
    noPayments: "Todavía no hay pagos registrados para este club.",
    dateCol: "Fecha",
    periodCol: "Período cubierto",
    amountCol: "Monto",
    notesCol: "Detalle",
  },
  en: {
    manageInClubify: "Manage plan & payments in Grex Club Panel",
    suspendedTitle: "This club is suspended",
    suspendedSuperAdmin:
      "The public site shows an inactive notice and club admins only have access to this section until reactivated from the Grex Club Panel.",
    readOnlySubtitle: "Read-only information managed by Grex Club.",
    planStart: "Plan start",
    planEnd: "Plan end",
    gracePrefix: "Grace period limit",
    daysUnit: "days",
    nextPayment: "Next payment",
    expiredAgo: (d: number) => `Overdue by ${d} ${d === 1 ? "day" : "days"}`,
    dueToday: "Due today",
    dueIn: (d: number) => `Due in ${d} ${d === 1 ? "day" : "days"}`,
    webAddress: "Web address",
    viewPublicSite: "View public site",
    baseRoute: "Base path",
    comparisonDesc: "Comparison between Base Plan, Club Plan, and Pro Plan.",
    featureCol: "Feature",
    basicPlan: "Base Plan",
    clubPlan: "Club Plan",
    proPlan: "Pro Plan",
    yourPlan: "Your plan",
    paymentsTitle: "Payment history",
    paymentsDesc: "Payments manually recorded by Grex Club.",
    noPayments: "No payments recorded for this club yet.",
    dateCol: "Date",
    periodCol: "Period covered",
    amountCol: "Amount",
    notesCol: "Notes",
  },
} as const;

export default async function ClubPlanPage({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const { club, isSuperAdmin, isSuspended, supabase } =
    await requireClubAccess(clubId);

  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);
  const t = PLAN_TEXT[adminLocale];

  const { data: payments } = await supabase
    .from("payments")
    .select(PAYMENT_COLUMNS)
    .eq("club_id", clubId)
    .order("payment_date", { ascending: false })
    .order("created_at", { ascending: false })
    .returns<Payment[]>();

  const nextPaymentDays = club.next_payment_date
    ? daysUntil(club.next_payment_date)
    : null;
  const graceDate = club.plan_end_date
    ? addDays(club.plan_end_date, GRACE_DAYS)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {copy.planModule.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {copy.planModule.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <TermsDialogButton />
          {isSuperAdmin && (
            <LinkButton href={`/superadmin/clubes/${club.id}`}>
              <ShieldCheck />
              {t.manageInClubify}
            </LinkButton>
          )}
        </div>
      </div>

      {isSuspended && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
          <div className="space-y-1">
            <p className="font-semibold">{t.suspendedTitle}</p>
            <p className="text-red-800 dark:text-red-200/90">
              {isSuperAdmin
                ? t.suspendedSuperAdmin
                : copy.planModule.suspendedNotice}
            </p>
          </div>
        </div>
      )}

      {/* Resumen del plan actual */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{copy.planModule.currentPlanTitle}</CardTitle>
              <CardDescription>{t.readOnlySubtitle}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <PlanBadge plan={club.plan_type} />
              <StatusBadge status={club.status} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">{t.planStart}</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(club.plan_start_date, adminLocale)}
              </dd>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">{t.planEnd}</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(club.plan_end_date, adminLocale)}
              </dd>
              {graceDate && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t.gracePrefix} (+{GRACE_DAYS} {t.daysUnit}):{" "}
                  <span className="font-medium text-foreground">
                    {formatDate(graceDate, adminLocale)}
                  </span>
                </p>
              )}
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">{t.nextPayment}</dt>
              <dd
                className={cn(
                  "mt-1 text-sm font-medium",
                  nextPaymentDays !== null &&
                    nextPaymentDays < 0 &&
                    "text-red-600 dark:text-red-400",
                  nextPaymentDays !== null &&
                    nextPaymentDays >= 0 &&
                    nextPaymentDays <= DUE_SOON_DAYS &&
                    "text-amber-600 dark:text-amber-400"
                )}
              >
                {formatDate(club.next_payment_date, adminLocale)}
              </dd>
              {nextPaymentDays !== null && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {nextPaymentDays < 0
                    ? t.expiredAgo(Math.abs(nextPaymentDays))
                    : nextPaymentDays === 0
                      ? t.dueToday
                      : t.dueIn(nextPaymentDays)}
                </p>
              )}
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">{t.webAddress}</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                <span className="truncate">
                  {PLAN_LIMITS[club.plan_type].canUseCustomDomain &&
                  club.custom_domain
                    ? club.custom_domain
                    : `/${club.slug}`}
                </span>
                <a
                  href={`/${club.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground"
                  title={t.viewPublicSite}
                >
                  <ExternalLink className="size-3.5" />
                </a>
              </dd>
              {PLAN_LIMITS[club.plan_type].canUseCustomDomain &&
                club.custom_domain && (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {t.baseRoute}: /{club.slug}
                  </p>
                )}
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Comparativa de planes */}
      <Card>
        <CardHeader>
          <CardTitle>{copy.planModule.limitsTitle}</CardTitle>
          <CardDescription>{t.comparisonDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.featureCol}</TableHead>
                <TableHead>
                  <span className="inline-flex items-center gap-2">
                    {t.basicPlan}
                    {club.plan_type === "BASICO" && (
                      <Badge variant="secondary">{t.yourPlan}</Badge>
                    )}
                  </span>
                </TableHead>
                <TableHead>
                  <span className="inline-flex items-center gap-2">
                    {t.clubPlan}
                    {club.plan_type === "CLUB" && (
                      <Badge variant="secondary">{t.yourPlan}</Badge>
                    )}
                  </span>
                </TableHead>
                <TableHead>
                  <span className="inline-flex items-center gap-2">
                    {t.proPlan}
                    {club.plan_type === "PRO" && (
                      <Badge variant="secondary">{t.yourPlan}</Badge>
                    )}
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PLAN_COMPARISON.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  <TableCell
                    className={
                      club.plan_type === "BASICO"
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {row.basico}
                  </TableCell>
                  <TableCell
                    className={
                      club.plan_type === "CLUB"
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {row.club}
                  </TableCell>
                  <TableCell
                    className={
                      club.plan_type === "PRO"
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {row.pro}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Historial de pagos */}
      <Card>
        <CardHeader>
          <CardTitle>{t.paymentsTitle}</CardTitle>
          <CardDescription>{t.paymentsDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          {!payments || payments.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t.noPayments}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.dateCol}</TableHead>
                  <TableHead>{t.periodCol}</TableHead>
                  <TableHead className="text-right">{t.amountCol}</TableHead>
                  <TableHead>{t.notesCol}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      {formatDate(p.payment_date, adminLocale)}
                    </TableCell>
                    <TableCell>{p.period_covered ?? "—"}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatARS(Number(p.amount))}
                    </TableCell>
                    <TableCell className="max-w-72 truncate text-muted-foreground">
                      {p.notes ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
