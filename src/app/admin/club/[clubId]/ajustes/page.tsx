import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { ClubSettingsForm } from "@/components/admin-club/club-settings-form";
import { requireClubAccess } from "@/lib/auth-guard";
import { getAdminClubCopy } from "@/lib/i18n";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";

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

  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {copy.settings.pageTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {copy.settings.pageSubtitle}
        </p>
      </div>

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      <ClubSettingsForm
        club={club}
        canEditSlug={isSuperAdmin}
        adminLocale={adminLocale}
      />
    </div>
  );
}
