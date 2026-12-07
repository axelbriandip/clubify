"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { Field } from "@/components/superadmin/club-fields";
import { createPayment, updatePayment } from "@/app/superadmin/payment-actions";
import type { Payment } from "@/lib/clubs";
import { splitPaymentNotes, todayISO } from "@/lib/format";

export type ClubOption = { id: string; name: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
} & (
  | { payment: Payment; clubs?: undefined; fixedClubId?: undefined }
  | { payment?: undefined; clubs: ClubOption[]; fixedClubId?: string }
);

export function PaymentDialog({
  open,
  onOpenChange,
  payment,
  clubs,
  fixedClubId,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [updateClub, setUpdateClub] = useState(false);
  const parts = splitPaymentNotes(payment?.notes ?? null);
  const isEdit = !!payment;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = payment
        ? await updatePayment(payment.id, formData)
        : await createPayment(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Listo.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar pago" : "Registrar pago"}</DialogTitle>
          <DialogDescription>
            Pago manual (por ejemplo, transferencia bancaria).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          {!isEdit && (
            <Field label="Club *" htmlFor="pay_club_id">
              <NativeSelect
                id="pay_club_id"
                name="club_id"
                required
                defaultValue={fixedClubId ?? ""}
                disabled={!!fixedClubId}
              >
                <option value="" disabled>
                  Elegí un club…
                </option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
              {fixedClubId && (
                <input type="hidden" name="club_id" value={fixedClubId} />
              )}
            </Field>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Monto (ARS) *" htmlFor="pay_amount">
              <Input
                id="pay_amount"
                name="amount"
                inputMode="decimal"
                required
                placeholder="50000"
                defaultValue={payment ? String(payment.amount).replace(".", ",") : ""}
              />
            </Field>
            <Field label="Fecha de pago *" htmlFor="pay_date">
              <Input
                id="pay_date"
                name="payment_date"
                type="date"
                required
                defaultValue={payment?.payment_date ?? todayISO()}
              />
            </Field>
            <Field label="Período cubierto" htmlFor="pay_period">
              <Input
                id="pay_period"
                name="period_covered"
                placeholder="Ej: Enero 2027"
                defaultValue={payment?.period_covered ?? ""}
              />
            </Field>
            <Field label="Método" htmlFor="pay_method">
              <NativeSelect
                id="pay_method"
                name="method"
                defaultValue={parts.method}
              >
                <option>Transferencia</option>
                <option>Efectivo</option>
                <option>Otro</option>
              </NativeSelect>
            </Field>
          </div>
          <Field label="Comprobante / referencia" htmlFor="pay_receipt">
            <Input
              id="pay_receipt"
              name="receipt"
              placeholder="N° de operación, CBU origen…"
              defaultValue={parts.receipt}
            />
          </Field>
          <Field label="Notas" htmlFor="pay_notes">
            <Textarea
              id="pay_notes"
              name="notes"
              rows={2}
              defaultValue={parts.extra}
            />
          </Field>

          {!isEdit && (
            <div className="space-y-3 rounded-lg border bg-muted/40 p-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="update_club"
                  className="size-4 accent-primary"
                  checked={updateClub}
                  onChange={(e) => setUpdateClub(e.target.checked)}
                />
                Actualizar vigencia del club
              </label>
              {updateClub && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Próximo pago" htmlFor="pay_next">
                    <Input id="pay_next" name="next_payment_date" type="date" />
                  </Field>
                  <Field label="Fin del plan (opcional)" htmlFor="pay_end">
                    <Input id="pay_end" name="plan_end_date" type="date" />
                  </Field>
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input
                      type="checkbox"
                      name="activate"
                      className="size-4 accent-primary"
                      defaultChecked
                    />
                    Pasar el club a estado Activo
                  </label>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {isEdit ? "Guardar" : "Registrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
