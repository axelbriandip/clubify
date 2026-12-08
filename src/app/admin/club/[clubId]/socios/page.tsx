import { redirect } from "next/navigation";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MembershipForm } from "@/components/admin-club/membership-form";
import { Button } from "@/components/ui/button";
import { requireClubAccess } from "@/lib/auth-guard";
import { getAdminClubCopy } from "@/lib/i18n";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";
import { MEMBERSHIP_INFO_COLUMNS, type MembershipInfo } from "@/lib/clubs";

export default async function ClubSociosPage({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const { club, isSuperAdmin, isSuspended, supabase } =
    await requireClubAccess(clubId);

  if (!isSuperAdmin && isSuspended) {
    redirect(`/admin/club/${clubId}/plan`);
  }

  const { data: info } = await supabase
    .from("membership_info")
    .select(MEMBERSHIP_INFO_COLUMNS)
    .eq("club_id", clubId)
    .maybeSingle<MembershipInfo>();

  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={copy.sociosModule.title}
        description={`${copy.sociosModule.description} ${club.short_name || club.name}.`}
        actions={
          <Button
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-9"
            render={
              <a
                href={`/${club.slug}/socios`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            {copy.nav.viewPublicSite}
            <ExternalLink className="size-3.5" />
          </Button>
        }
      />

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      <MembershipForm clubId={club.id} info={info ?? null} />
    </div>
  );
}
