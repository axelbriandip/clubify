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
import { PLAN_COMPARISON } from "@/lib/plan-limits";
import { cn } from "@/lib/utils";

export default async function ClubPlanPage({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const { club, isSuperAdmin, isSuspended, supabase } =
    await requireClubAccess(clubId);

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
          <h1 className="text-2xl font-semibold tracking-tight">Mi Plan</h1>
          <p className="text-sm text-muted-foreground">
            Estado de la suscripción, funcionalidades habilitadas e historial de
            pagos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <TermsDialogButton />
          {isSuperAdmin && (
            <LinkButton href={`/superadmin/clubes/${club.id}`}>
              <ShieldCheck />
              Gestionar plan y pagos en Panel Clubify
            </LinkButton>
          )}
        </div>
      </div>

      {isSuspended && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
          <div className="space-y-1">
            <p className="font-semibold">El club se encuentra suspendido</p>
            <p className="text-red-800 dark:text-red-200/90">
              {isSuperAdmin
                ? "El sitio público muestra el aviso de sitio inactivo y los administradores del club solo tienen acceso a esta sección hasta reactivarlo desde el Panel Clubify."
                : "Actualmente el sitio web público muestra una pantalla de sitio temporalmente inactivo y la edición del panel está deshabilitada. Contactá a Clubify para regularizar el pago y reactivar el servicio."}
            </p>
          </div>
        </div>
      )}

      {/* Resumen del plan actual */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Resumen de suscripción</CardTitle>
              <CardDescription>
                Información de solo lectura administrada por Clubify.
              </CardDescription>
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
              <dt className="text-xs text-muted-foreground">Inicio del plan</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(club.plan_start_date)}
              </dd>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">Fin del plan</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(club.plan_end_date)}
              </dd>
              {graceDate && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Límite de gracia (+{GRACE_DAYS} días):{" "}
                  <span className="font-medium text-foreground">
                    {formatDate(graceDate)}
                  </span>
                </p>
              )}
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">Próximo pago</dt>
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
                {formatDate(club.next_payment_date)}
              </dd>
              {nextPaymentDays !== null && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {nextPaymentDays < 0
                    ? `Vencido hace ${Math.abs(nextPaymentDays)} ${Math.abs(nextPaymentDays) === 1 ? "día" : "días"}`
                    : nextPaymentDays === 0
                      ? "Vence hoy"
                      : `Vence en ${nextPaymentDays} ${nextPaymentDays === 1 ? "día" : "días"}`}
                </p>
              )}
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">Dirección web</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                <span className="truncate">
                  {club.plan_type === "PRO" && club.custom_domain
                    ? club.custom_domain
                    : `/${club.slug}`}
                </span>
                <a
                  href={`/${club.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground"
                  title="Ver sitio público"
                >
                  <ExternalLink className="size-3.5" />
                </a>
              </dd>
              {club.plan_type === "PRO" && club.custom_domain && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Ruta base: /{club.slug}
                </p>
              )}
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Comparativa de planes */}
      <Card>
        <CardHeader>
          <CardTitle>Funcionalidades y límites del plan</CardTitle>
          <CardDescription>
            Comparativa entre Plan Básico y Plan Pro.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Funcionalidad</TableHead>
                <TableHead>
                  <span className="inline-flex items-center gap-2">
                    Plan Básico
                    {club.plan_type === "BASICO" && (
                      <Badge variant="secondary">Tu plan</Badge>
                    )}
                  </span>
                </TableHead>
                <TableHead>
                  <span className="inline-flex items-center gap-2">
                    Plan Pro
                    {club.plan_type === "PRO" && (
                      <Badge variant="secondary">Tu plan</Badge>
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
          <CardTitle>Historial de pagos</CardTitle>
          <CardDescription>
            Pagos registrados manualmente por Clubify.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!payments || payments.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Todavía no hay pagos registrados para este club.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Período cubierto</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead>Detalle</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{formatDate(p.payment_date)}</TableCell>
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
