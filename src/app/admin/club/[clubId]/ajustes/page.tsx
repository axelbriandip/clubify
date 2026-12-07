import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { ClubSettingsForm } from "@/components/admin-club/club-settings-form";
import { requireClubAccess } from "@/lib/auth-guard";

export default async function ClubAjustesPage({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const { club, isSuperAdmin, isSuspended } = await requireClubAccess(clubId);

  if (!isSuperAdmin && isSuspended) {
    redirect(`/admin/club/${clubId}/plan`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Ajustes del Club
        </h1>
        <p className="text-sm text-muted-foreground">
          Identidad institucional, escudos y colores corporativos.
        </p>
      </div>

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            Este club está <strong>suspendido</strong>. Como SuperAdmin podés
            editar sus ajustes normalmente.
          </span>
        </div>
      )}

      <ClubSettingsForm club={club} canEditSlug={isSuperAdmin} />
    </div>
  );
}
