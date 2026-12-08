import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SponsorsManager } from "@/components/admin-club/sponsors-manager";
import { requireClubAccess } from "@/lib/auth-guard";
import { getAdminClubCopy } from "@/lib/i18n";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";
import {
  SPONSOR_CATEGORY_COLUMNS,
  SPONSOR_COLUMNS,
  type Sponsor,
  type SponsorCategory,
} from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";

export default async function ClubSponsorsPage({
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

  const [{ data: categories }, { data: sponsors }] = await Promise.all([
    supabase
      .from("sponsor_categories")
      .select(SPONSOR_CATEGORY_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<SponsorCategory[]>(),
    supabase
      .from("sponsors")
      .select(SPONSOR_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<Sponsor[]>(),
  ]);

  const limits = PLAN_LIMITS[club.plan_type];
  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={copy.sponsorsModule.title}
        description={`${copy.sponsorsModule.description} ${club.short_name || club.name}.`}
      />

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      <SponsorsManager
        clubId={club.id}
        planType={club.plan_type}
        categories={categories ?? []}
        sponsors={sponsors ?? []}
        maxCategories={limits.sponsorCategories}
        maxSponsors={limits.sponsorsTotal}
      />
    </div>
  );
}
