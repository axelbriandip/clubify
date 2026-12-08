import { redirect } from "next/navigation";
import { DashboardOverview } from "@/components/admin-club/dashboard-overview";
import { requireClubAccess } from "@/lib/auth-guard";
import { SECTION_BANNER_KEYS } from "@/lib/clubs";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";

export default async function ClubDashboardPage({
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

  const [
    slidesRes,
    matchesRes,
    squadRes,
    newsRes,
    sponsorsRes,
    membershipRes,
  ] = await Promise.all([
    supabase
      .from("hero_slides")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("matches")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("squad_members")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("news")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("sponsors")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("membership_info")
      .select("id")
      .eq("club_id", clubId)
      .maybeSingle(),
  ]);

  const configuredBannersCount = SECTION_BANNER_KEYS.filter((key) =>
    Boolean(club.section_banners?.[key]?.url)
  ).length;

  const adminLocale = await resolveAdminClubLocale(club.locale);

  return (
    <DashboardOverview
      club={club}
      adminLocale={adminLocale}
      isSuperAdmin={isSuperAdmin}
      isSuspended={isSuspended}
      stats={{
        slidesCount: slidesRes.count ?? 0,
        matchesCount: matchesRes.count ?? 0,
        squadCount: squadRes.count ?? 0,
        newsCount: newsRes.count ?? 0,
        sponsorsCount: sponsorsRes.count ?? 0,
        hasMembershipInfo: Boolean(membershipRes.data),
        configuredBannersCount,
      }}
    />
  );
}
