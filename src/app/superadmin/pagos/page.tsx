import { Suspense } from "react";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { PaymentsTable, type PaymentRow } from "@/components/superadmin/payments-table";
import { NewPaymentButton } from "@/components/superadmin/new-payment-button";
import { ClubFilterSelect } from "@/components/superadmin/club-filter-select";
import { StatusBadge } from "@/components/superadmin/status-badges";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createClient } from "@/lib/supabase/server";
import { PAYMENT_COLUMNS, type ClubStatus, type Payment } from "@/lib/clubs";
import { DUE_SOON_DAYS, daysUntil, formatARS, formatDate } from "@/lib/format";

type SearchParams = Promise<{ club?: string }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function PaymentsOverview({ searchParams }: { searchParams: SearchParams }) {
  await requireSuperAdmin();
  const { club } = await searchParams;
  const clubFilter = club && UUID.test(club) ? club : undefined;

  const supabase = await createClient();
  let paymentsQuery = supabase
    .from("payments")
    .select(PAYMENT_COLUMNS)
    .order("payment_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (clubFilter) paymentsQuery = paymentsQuery.eq("club_id", clubFilter);

  const [{ data: payments }, { data: clubs }] = await Promise.all([
    paymentsQuery.returns<Payment[]>(),
    supabase
      .from("clubs")
      .select("id, name, status, next_payment_date")
      .order("name"),
  ]);

  const clubList = clubs ?? [];
  const names = new Map(clubList.map((c) => [c.id as string, c.name as string]));
  const rows: PaymentRow[] = (payments ?? []).map((p) => ({
    ...p,
    club_name: names.get(p.club_id),
  }));
  const total = rows.reduce((sum, p) => sum + Number(p.amount), 0);

  const due = clubList
    .filter((c) => c.next_payment_date && daysUntil(c.next_payment_date) <= DUE_SOON_DAYS)
    .sort((a, b) =>
      String(a.next_payment_date).localeCompare(String(b.next_payment_date))
    );

  return (
    <>
      {due.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800/60 dark:bg-amber-950/35">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="size-4" />
              Pagos vencidos o por vencer (próximos {DUE_SOON_DAYS} días)
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {due.map((c) => {
              const days = daysUntil(c.next_payment_date as string);
              return (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{c.name}</span>
                    <StatusBadge status={c.status as ClubStatus} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={
                        days < 0
                          ? "text-sm font-medium text-red-600 dark:text-red-400"
                          : "text-sm font-medium text-amber-700 dark:text-amber-300"
                      }
                    >
                      {formatDate(c.next_payment_date)} ·{" "}
                      {days < 0
                        ? `vencido hace ${Math.abs(days)} ${Math.abs(days) === 1 ? "día" : "días"}`
                        : days === 0
                          ? "vence hoy"
                          : `vence en ${days} ${days === 1 ? "día" : "días"}`}
                    </span>
                    <LinkButton
                      href={`/superadmin/clubes/${c.id}`}
                      variant="outline"
                      size="sm"
                    >
                      Gestionar
                    </LinkButton>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Historial de pagos</CardTitle>
              <CardDescription>
                Total {clubFilter ? "del club" : "general"}:{" "}
                <span className="font-semibold text-foreground">
                  {formatARS(total)}
                </span>{" "}
                ({rows.length} {rows.length === 1 ? "pago" : "pagos"})
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <ClubFilterSelect
                clubs={clubList.map((c) => ({ id: c.id, name: c.name }))}
              />
              <NewPaymentButton
                clubs={clubList.map((c) => ({ id: c.id, name: c.name }))}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <PaymentsTable payments={rows} showClub />
        </CardContent>
      </Card>
    </>
  );
}

export default function PaymentsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pagos</h1>
        <p className="text-sm text-muted-foreground">
          Registro manual de pagos y vencimientos.
        </p>
      </div>
      <Suspense fallback={null}>
        <PaymentsOverview searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
