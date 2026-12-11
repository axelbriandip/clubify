import { redirect } from "next/navigation";
import {
  DashboardOverview,
  type ClubDashboardData,
} from "@/components/admin-club/dashboard-overview";
import { getClubAnalyticsSummary } from "@/lib/analytics";
import { requireClubAccess } from "@/lib/auth-guard";
import {
  DISCIPLINE_COLUMNS,
  SECTION_BANNER_KEYS,
  SQUAD_CATEGORY_COLUMNS,
  type ClubContact,
  type Discipline,
  type MembershipInfo,
  type SquadCategory,
} from "@/lib/clubs";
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
    newsRes,
    sponsorsRes,
    historyRes,
    membershipRes,
    contactRes,
    disciplinesRes,
    categoriesRes,
    squadMembersRes,
    memberLinksRes,
    analytics,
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
      .from("news")
      .select("id, title, slug, is_published, published_at, created_at")
      .eq("club_id", clubId)
      .order("created_at", { ascending: false })
      .returns<
        {
          id: string;
          title: string;
          slug: string;
          is_published: boolean;
          published_at: string | null;
          created_at: string;
        }[]
      >(),
    supabase
      .from("sponsors")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("club_history_milestones")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId),
    supabase
      .from("membership_info")
      .select("club_id, subtitle, paragraph, benefits, join_url_or_phone")
      .eq("club_id", clubId)
      .maybeSingle<Pick<MembershipInfo, "club_id" | "subtitle" | "paragraph" | "benefits" | "join_url_or_phone">>(),
    supabase
      .from("club_contact")
      .select("contact1_phone, contact2_phone, email, social_links")
      .eq("club_id", clubId)
      .maybeSingle<
        Pick<
          ClubContact,
          "contact1_phone" | "contact2_phone" | "email" | "social_links"
        >
      >(),
    supabase
      .from("disciplines")
      .select(DISCIPLINE_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .returns<Discipline[]>(),
    supabase
      .from("categories")
      .select(SQUAD_CATEGORY_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .returns<SquadCategory[]>(),
    supabase
      .from("squad_members")
      .select("id, category_id, member_type, photo_url")
      .eq("club_id", clubId)
      .returns<
        {
          id: string;
          category_id: string;
          member_type: "PLAYER" | "STAFF";
          photo_url: string | null;
        }[]
      >(),
    supabase
      .from("squad_member_categories")
      .select("member_id, category_id")
      .eq("club_id", clubId)
      .returns<{ member_id: string; category_id: string }[]>(),
    getClubAnalyticsSummary(supabase, clubId, club.timezone),
  ]);

  const nowMs = Date.now();
  const newsRows = newsRes.data ?? [];
  let publishedNewsCount = 0;
  let scheduledNewsCount = 0;
  let draftNewsCount = 0;

  for (const n of newsRows) {
    if (!n.is_published) {
      draftNewsCount++;
    } else if (n.published_at && Date.parse(n.published_at) > nowMs) {
      scheduledNewsCount++;
    } else {
      publishedNewsCount++;
    }
  }

  const disciplines = disciplinesRes.data ?? [];
  const categories = categoriesRes.data ?? [];
  const squadMembers = squadMembersRes.data ?? [];
  const memberLinks = memberLinksRes.data ?? [];

  const catCountsByDiscipline = new Map<string, number>();
  const catDisciplineMap = new Map<string, string>();
  for (const c of categories) {
    catDisciplineMap.set(c.id, c.discipline_id);
    catCountsByDiscipline.set(
      c.discipline_id,
      (catCountsByDiscipline.get(c.discipline_id) ?? 0) + 1
    );
  }
  const maxCategoriesInDiscipline =
    catCountsByDiscipline.size > 0
      ? Math.max(...Array.from(catCountsByDiscipline.values()))
      : 0;

  const memberIdsByDiscipline = new Map<string, Set<string>>();
  for (const link of memberLinks) {
    const discId = catDisciplineMap.get(link.category_id);
    if (!discId) continue;
    let set = memberIdsByDiscipline.get(discId);
    if (!set) {
      set = new Set<string>();
      memberIdsByDiscipline.set(discId, set);
    }
    set.add(link.member_id);
  }
  for (const m of squadMembers) {
    const discId = catDisciplineMap.get(m.category_id);
    if (!discId) continue;
    let set = memberIdsByDiscipline.get(discId);
    if (!set) {
      set = new Set<string>();
      memberIdsByDiscipline.set(discId, set);
    }
    set.add(m.id);
  }

  const playersCount = squadMembers.filter((m) => m.member_type === "PLAYER").length;
  const staffCount = squadMembers.filter((m) => m.member_type === "STAFF").length;
  const membersWithoutPhotoCount = squadMembers.filter((m) => !m.photo_url).length;

  const membershipData = membershipRes.data;
  const hasMembershipBenefits = Array.isArray(membershipData?.benefits)
    ? membershipData.benefits.some((b) => typeof b === "string" && b.trim() !== "")
    : false;
  const hasMembershipInfo = Boolean(
    membershipData &&
      (membershipData.subtitle ||
        membershipData.paragraph ||
        hasMembershipBenefits ||
        membershipData.join_url_or_phone)
  );

  const contactData = contactRes.data;
  const hasSocialOrWhatsapp = Boolean(
    contactData?.contact1_phone ||
      contactData?.contact2_phone ||
      Object.values(contactData?.social_links ?? {}).some(
        (v) => typeof v === "string" && v.trim() !== ""
      )
  );

  const configuredBannersCount = SECTION_BANNER_KEYS.filter((key) =>
    Boolean(club.section_banners?.[key]?.url)
  ).length;

  const adminLocale = await resolveAdminClubLocale(club.locale);

  const dashboardData: ClubDashboardData = {
    slidesCount: slidesRes.count ?? 0,
    matchesCount: matchesRes.count ?? 0,
    squadCount: squadMembers.length,
    playersCount,
    staffCount,
    membersWithoutPhotoCount,
    disciplinesCount: disciplines.length,
    maxCategoriesInDiscipline,
    disciplineBreakdown: disciplines.map((d) => ({
      id: d.id,
      name: d.name,
      categoriesCount: catCountsByDiscipline.get(d.id) ?? 0,
      membersCount: memberIdsByDiscipline.get(d.id)?.size ?? 0,
    })),
    newsTotalCount: newsRows.length,
    publishedNewsCount,
    scheduledNewsCount,
    draftNewsCount,
    latestNews: newsRows.slice(0, 3),
    historyCount: historyRes.count ?? 0,
    sponsorsCount: sponsorsRes.count ?? 0,
    hasMembershipInfo,
    hasMembershipBenefits,
    hasSocialOrWhatsapp,
    configuredBannersCount,
    analytics,
  };

  return (
    <DashboardOverview
      club={club}
      adminLocale={adminLocale}
      isSuperAdmin={isSuperAdmin}
      isSuspended={isSuspended}
      stats={dashboardData}
    />
  );
}
