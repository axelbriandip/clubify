import { ExternalLink, Settings2, ShieldCheck } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LinkButton } from "@/components/ui/link-button";
import { PlanBadge, StatusBadge } from "@/components/superadmin/status-badges";
import type { Club } from "@/lib/clubs";
import { DUE_SOON_DAYS, daysUntil, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export type ClubRow = Club & { admin_email: string | null };

function NextPayment({ date }: { date: string | null }) {
  if (!date) return <span className="text-muted-foreground">—</span>;
  const days = daysUntil(date);
  return (
    <span
      className={cn(
        days < 0 && "font-medium text-red-600 dark:text-red-400",
        days >= 0 &&
          days <= DUE_SOON_DAYS &&
          "font-medium text-amber-600 dark:text-amber-400"
      )}
    >
      {formatDate(date)}
    </span>
  );
}

export function ClubsTable({
  rows,
  hasClubs,
}: {
  rows: ClubRow[];
  hasClubs: boolean;
}) {
  if (rows.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        {hasClubs
          ? "Ningún club coincide con los filtros."
          : "Todavía no hay clubes. Creá el primero con “Nuevo club”."}
      </p>
    );
  }

  return (
    <>
      {/* Vista móvil en tarjetas */}
      <div className="space-y-3 md:hidden">
        {rows.map((c) => (
          <div
            key={c.id}
            className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {c.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  /{c.slug}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1.5">
                <PlanBadge plan={c.plan_type} />
                <StatusBadge status={c.status} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs">
              <div>
                <p className="text-muted-foreground">Próximo pago</p>
                <p className="mt-0.5 font-medium">
                  <NextPayment date={c.next_payment_date} />
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-muted-foreground">Admin</p>
                <p className="mt-0.5 truncate font-medium text-foreground">
                  {c.admin_email ?? "Sin admin"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <LinkButton
                href={`/admin/club/${c.id}`}
                variant="outline"
                size="sm"
                className="min-h-9 flex-1"
              >
                <ShieldCheck />
                Administrar
              </LinkButton>
              <LinkButton
                href={`/superadmin/clubes/${c.id}`}
                variant="secondary"
                size="sm"
                className="min-h-9 flex-1"
              >
                <Settings2 />
                Gestionar
              </LinkButton>
              <LinkButton
                href={`/${c.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="icon-sm"
                className="size-9 shrink-0"
                title="Ver sitio público"
                aria-label="Ver sitio público"
              >
                <ExternalLink />
              </LinkButton>
            </div>
          </div>
        ))}
      </div>

      {/* Vista desktop en tabla */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Club</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Próximo pago</TableHead>
              <TableHead>Admin</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.slug}</div>
                </TableCell>
                <TableCell>
                  <PlanBadge plan={c.plan_type} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={c.status} />
                </TableCell>
                <TableCell>
                  <NextPayment date={c.next_payment_date} />
                </TableCell>
                <TableCell className="max-w-48 truncate text-muted-foreground">
                  {c.admin_email ?? "Sin admin"}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <LinkButton
                      href={`/admin/club/${c.id}`}
                      variant="outline"
                      size="sm"
                    >
                      <ShieldCheck />
                      Administrar este club
                    </LinkButton>
                    <LinkButton
                      href={`/superadmin/clubes/${c.id}`}
                      variant="secondary"
                      size="sm"
                    >
                      <Settings2 />
                      Gestionar
                    </LinkButton>
                    <LinkButton
                      href={`/${c.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="icon-sm"
                      title="Ver sitio público"
                      aria-label="Ver sitio público"
                    >
                      <ExternalLink />
                    </LinkButton>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
