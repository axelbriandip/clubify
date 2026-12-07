"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaymentDialog } from "@/components/superadmin/payment-dialog";
import { deletePayment } from "@/app/superadmin/payment-actions";
import type { Payment } from "@/lib/clubs";
import { formatARS, formatDate } from "@/lib/format";

export type PaymentRow = Payment & { club_name?: string };

export function PaymentsTable({
  payments,
  showClub = false,
}: {
  payments: PaymentRow[];
  showClub?: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<PaymentRow | null>(null);
  const [deleting, setDeleting] = useState<PaymentRow | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deletePayment(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Pago eliminado.");
      setDeleting(null);
      router.refresh();
    });
  }

  if (payments.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No hay pagos registrados.
      </p>
    );
  }

  return (
    <>
      {/* Vista móvil */}
      <div className="space-y-3 md:hidden">
        {payments.map((p) => (
          <div
            key={p.id}
            className="space-y-2.5 rounded-xl border border-border bg-card p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {showClub && (
                  <p className="truncate text-sm font-semibold text-foreground">
                    {p.club_name ?? "—"}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {formatDate(p.payment_date)}
                  {p.period_covered ? ` · ${p.period_covered}` : ""}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                {formatARS(Number(p.amount))}
              </p>
            </div>
            {p.notes && (
              <p className="truncate text-xs text-muted-foreground">{p.notes}</p>
            )}
            <div className="flex justify-end gap-1.5 border-t border-border/60 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(p)}
              >
                <Pencil />
                Editar
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => setDeleting(p)}
              >
                <Trash2 />
                Eliminar
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Vista desktop */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              {showClub && <TableHead>Club</TableHead>}
              <TableHead className="text-right">Monto</TableHead>
              <TableHead>Período</TableHead>
              <TableHead>Detalle</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{formatDate(p.payment_date)}</TableCell>
                {showClub && <TableCell>{p.club_name ?? "—"}</TableCell>}
                <TableCell className="text-right font-medium tabular-nums">
                  {formatARS(Number(p.amount))}
                </TableCell>
                <TableCell>{p.period_covered ?? "—"}</TableCell>
                <TableCell className="max-w-64 truncate text-muted-foreground">
                  {p.notes ?? "—"}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setEditing(p)}
                      aria-label="Editar pago"
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive"
                      onClick={() => setDeleting(p)}
                      aria-label="Eliminar pago"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editing && (
        <PaymentDialog
          open
          onOpenChange={(o) => !o && setEditing(null)}
          payment={editing}
        />
      )}

      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este pago?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrará el pago de{" "}
              {deleting ? formatARS(Number(deleting.amount)) : ""} del{" "}
              {deleting ? formatDate(deleting.payment_date) : ""}. No modifica
              las fechas del club.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
