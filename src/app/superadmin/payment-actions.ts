"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth-guard";
import type { createClient } from "@/lib/supabase/server";
import {
  isValidDate,
  parsePaymentForm,
  str,
  translateError,
  type ActionResult,
} from "@/lib/validation";

// Las tablas public.* se operan con el cliente de sesión del SuperAdmin:
// los triggers de clubs dependen de auth.uid().
type Db = Awaited<ReturnType<typeof createClient>>;

function refresh() {
  revalidatePath("/superadmin", "layout");
}

/** Si se tilda "actualizar vigencia", aplica next_payment_date / plan_end_date / ACTIVO al club. */
async function applyClubUpdates(
  db: Db,
  clubId: string,
  formData: FormData
): Promise<string | null> {
  if (formData.get("update_club") !== "on") return null;

  const nextPayment = str(formData, "next_payment_date");
  const planEnd = str(formData, "plan_end_date");
  if (nextPayment && !isValidDate(nextPayment)) {
    return "La fecha del próximo pago no es válida.";
  }
  if (planEnd && !isValidDate(planEnd)) {
    return "La fecha de fin del plan no es válida.";
  }

  const patch: Record<string, string> = {};
  if (nextPayment) patch.next_payment_date = nextPayment;
  if (planEnd) patch.plan_end_date = planEnd;
  if (formData.get("activate") === "on") patch.status = "ACTIVO";
  if (Object.keys(patch).length === 0) return null;

  const { error } = await db.from("clubs").update(patch).eq("id", clubId);
  return error ? translateError(error) : null;
}

export async function createPayment(
  formData: FormData
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const clubId = str(formData, "club_id");
  if (!clubId) return { ok: false, error: "Elegí un club." };

  const parsed = parsePaymentForm(formData);
  if (!parsed.ok) return parsed;

  const { data: club } = await db
    .from("clubs")
    .select("id")
    .eq("id", clubId)
    .maybeSingle();
  if (!club) return { ok: false, error: "El club no existe." };

  const { error } = await db
    .from("payments")
    .insert({ club_id: clubId, ...parsed.data });
  if (error) return { ok: false, error: translateError(error) };

  const clubError = await applyClubUpdates(db, clubId, formData);
  refresh();
  if (clubError) {
    return {
      ok: false,
      error: `El pago se registró, pero no se pudo actualizar el club: ${clubError}`,
    };
  }
  return {
    ok: true,
    message:
      formData.get("update_club") === "on"
        ? "Pago registrado y club actualizado."
        : "Pago registrado.",
  };
}

export async function updatePayment(
  paymentId: string,
  formData: FormData
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const parsed = parsePaymentForm(formData);
  if (!parsed.ok) return parsed;

  const { error } = await db
    .from("payments")
    .update(parsed.data)
    .eq("id", paymentId);
  if (error) return { ok: false, error: translateError(error) };

  refresh();
  return { ok: true, message: "Pago actualizado." };
}

export async function deletePayment(paymentId: string): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const { error } = await db.from("payments").delete().eq("id", paymentId);
  if (error) return { ok: false, error: translateError(error) };

  refresh();
  return { ok: true, message: "Pago eliminado." };
}
