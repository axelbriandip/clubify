import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Users } from "lucide-react";
import { PlantelSelectors } from "@/components/public/plantel-selectors";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { SquadMemberCard } from "@/components/public/squad-member-card";
import {
  DISCIPLINE_COLUMNS,
  DISCIPLINE_ROLE_COLUMNS,
  DISCIPLINE_ROLE_GROUP_COLUMNS,
  SQUAD_CATEGORY_COLUMNS,
  SQUAD_MEMBER_COLUMNS,
  type Discipline,
  type DisciplineRole,
  type DisciplineRoleGroup,
  type SquadCategory,
  type SquadMember,
} from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { normalizePlantelParams } from "@/lib/planteles";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  groupSquadForPublic,
  isSectionVisible,
  resolveSectionBanner,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) return { title: "Squads" };
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  return {
    title: getPublicClubCopy(effectiveLocale).metadata.squadsTitle,
  };
}

export default async function PublicPlantelesPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ discipline?: string; category?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const club = await getPublicClubBySlug(slug);
  if (!club || !isSectionVisible(club, "planteles")) notFound();
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale);

  const supabase = await createClient();
  const [{ data: disciplines }, { data: categories }, { data: roles }, { data: roleGroups }] =
    await Promise.all([
      supabase
        .from("disciplines")
        .select(DISCIPLINE_COLUMNS)
        .eq("club_id", club.id)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<Discipline[]>(),
      supabase
        .from("categories")
        .select(SQUAD_CATEGORY_COLUMNS)
        .eq("club_id", club.id)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<SquadCategory[]>(),
      supabase
        .from("discipline_roles")
        .select(DISCIPLINE_ROLE_COLUMNS)
        .eq("club_id", club.id)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<DisciplineRole[]>(),
      supabase
        .from("discipline_role_groups")
        .select(DISCIPLINE_ROLE_GROUP_COLUMNS)
        .eq("club_id", club.id)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<DisciplineRoleGroup[]>(),
    ]);

  const disciplineList = disciplines ?? [];
  const categoryList = categories ?? [];
  const roleList = roles ?? [];
  const roleGroupList = roleGroups ?? [];

  const { activeDisciplineId, activeCategoryId } = normalizePlantelParams(
    disciplineList,
    categoryList,
    query.discipline,
    query.category
  );

  let membersList: SquadMember[] = [];
  if (activeCategoryId) {
    let linkedIds: string[] = [];
    try {
      const { data: catLinks, error: linksError } = await supabase
        .from("squad_member_categories")
        .select("member_id")
        .eq("club_id", club.id)
        .eq("category_id", activeCategoryId)
        .returns<{ member_id: string }[]>();
      if (!linksError && catLinks) {
        linkedIds = Array.from(new Set(catLinks.map((l) => l.member_id)));
      }
    } catch {
      linkedIds = [];
    }

    const { data: members } =
      linkedIds.length > 0
        ? await supabase
            .from("squad_members")
            .select(SQUAD_MEMBER_COLUMNS)
            .eq("club_id", club.id)
            .or(
              `category_id.eq.${activeCategoryId},id.in.(${linkedIds.join(",")})`
            )
            .returns<SquadMember[]>()
        : await supabase
            .from("squad_members")
            .select(SQUAD_MEMBER_COLUMNS)
            .eq("club_id", club.id)
            .eq("category_id", activeCategoryId)
            .returns<SquadMember[]>();

    membersList = members ?? [];
  }

  const { playerGroups, staff } = groupSquadForPublic(
    membersList,
    roleList,
    activeDisciplineId,
    roleGroupList
  );

  const isPro = PLAN_LIMITS[club.plan_type].canUseDetailedPlayerProfile;
  const activeDiscipline = disciplineList.find(
    (d) => d.id === activeDisciplineId
  );
  const activeCategory = categoryList.find((c) => c.id === activeCategoryId);

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow={copy.squads.eyebrow}
        title={copy.squads.pageTitle}
        subtitle={copy.squads.pageSubtitle}
        breadcrumbCurrent={copy.squads.pageTitle}
        banner={resolveSectionBanner(club, "planteles")}
        locale={effectiveLocale}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
          {disciplineList.length === 0 ? (
            <PublicEmptyState
              icon={Users}
              locale={effectiveLocale}
              description={copy.squads.emptyDisciplines}
            />
          ) : (
            <>
              <PlantelSelectors
                slug={club.slug}
                disciplines={disciplineList}
                categories={categoryList}
                activeDisciplineId={activeDisciplineId}
                activeCategoryId={activeCategoryId}
                locale={effectiveLocale}
              />

              {activeDiscipline && (
                <div className="flex flex-wrap items-baseline gap-2.5 border-b border-[var(--club-border)] pb-3.5">
                  <h2 className="font-club-display text-3xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                    {activeDiscipline.name}
                  </h2>
                  {activeCategory && (
                    <span
                      className="rounded-lg px-2.5 py-0.5 text-sm font-bold"
                      style={{
                        backgroundColor: "var(--club-soft-active)",
                        color: "var(--club-accent)",
                      }}
                    >
                      {activeCategory.name}
                    </span>
                  )}
                </div>
              )}

              {!activeCategoryId ? (
                <PublicEmptyState
                  icon={Users}
                  locale={effectiveLocale}
                  description={copy.squads.emptyCategories}
                />
              ) : playerGroups.length === 0 && staff.length === 0 ? (
                <PublicEmptyState
                  icon={Users}
                  locale={effectiveLocale}
                  description={copy.squads.emptyMembers}
                />
              ) : (
                <div className="space-y-12">
                  {/* Jugadores agrupados por posición */}
                  {playerGroups.length > 0 && (
                    <div className="space-y-10">
                      {playerGroups.map((group) => (
                        <div key={group.key} className="space-y-4">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="inline-block h-4 w-1 rounded-full"
                              style={{ backgroundColor: "var(--club-primary)" }}
                              aria-hidden="true"
                            />
                            <h3 className="font-club-display text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                              {group.key === "unassigned"
                                ? copy.squads.unassignedRole
                                : group.label}
                            </h3>
                            <span className="rounded-full bg-[var(--club-surface-alt)] px-2.5 py-0.5 text-xs font-bold text-[var(--club-fg-muted)] tabular-nums">
                              {group.members.length}
                            </span>
                          </div>

                          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {group.members.map((member) => (
                              <SquadMemberCard
                                key={member.id}
                                member={member}
                                slug={club.slug}
                                clubId={club.id}
                                clubName={club.short_name || club.name}
                                disciplineId={activeDisciplineId}
                                categoryId={activeCategoryId}
                                isPro={isPro}
                                locale={effectiveLocale}
                                timezone={club.timezone}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Cuerpo Técnico */}
                  {staff.length > 0 && (
                    <div className="space-y-4 border-t border-[var(--club-border)] pt-10">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="inline-block h-4 w-1 rounded-full"
                          style={{ backgroundColor: "var(--club-primary)" }}
                          aria-hidden="true"
                        />
                        <h3 className="font-club-display text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                          {copy.squads.staffSection}
                        </h3>
                        <span className="rounded-full bg-[var(--club-surface-alt)] px-2.5 py-0.5 text-xs font-bold text-[var(--club-fg-muted)] tabular-nums">
                          {staff.length}
                        </span>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {staff.map((member) => (
                          <SquadMemberCard
                            key={member.id}
                            member={member}
                            slug={club.slug}
                            clubId={club.id}
                            clubName={club.short_name || club.name}
                            disciplineId={activeDisciplineId}
                            categoryId={activeCategoryId}
                            isPro={isPro}
                            locale={effectiveLocale}
                            timezone={club.timezone}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
