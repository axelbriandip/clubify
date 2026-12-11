import { redirect } from "next/navigation";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PlantelesManager } from "@/components/admin-club/planteles-manager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireClubAccess } from "@/lib/auth-guard";
import {
  DISCIPLINE_COLUMNS,
  DISCIPLINE_ROLE_COLUMNS,
  DISCIPLINE_ROLE_GROUP_COLUMNS,
  SQUAD_CATEGORY_COLUMNS,
  SQUAD_MEMBER_CATEGORY_COLUMNS,
  SQUAD_MEMBER_COLUMNS,
  type Discipline,
  type DisciplineRole,
  type DisciplineRoleGroup,
  type SquadCategory,
  type SquadMember,
  type SquadMemberCategory,
} from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { normalizePlantelParams } from "@/lib/planteles";

export default async function ClubPlantelesPage({
  params,
  searchParams,
}: {
  params: Promise<{ clubId: string }>;
  searchParams: Promise<{ discipline?: string; category?: string }>;
}) {
  const [{ clubId }, { discipline, category }] = await Promise.all([
    params,
    searchParams,
  ]);

  const { club, isSuperAdmin, isSuspended, supabase } =
    await requireClubAccess(clubId);

  if (!isSuperAdmin && isSuspended) {
    redirect(`/admin/club/${clubId}/plan`);
  }

  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);

  const [
    { data: disciplines },
    { data: categories },
    { data: roles },
    { data: roleGroups },
    { data: memberLinks },
  ] = await Promise.all([
    supabase
      .from("disciplines")
      .select(DISCIPLINE_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<Discipline[]>(),
    supabase
      .from("categories")
      .select(SQUAD_CATEGORY_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<SquadCategory[]>(),
    supabase
      .from("discipline_roles")
      .select(DISCIPLINE_ROLE_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<DisciplineRole[]>(),
    supabase
      .from("discipline_role_groups")
      .select(DISCIPLINE_ROLE_GROUP_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<DisciplineRoleGroup[]>(),
    supabase
      .from("squad_member_categories")
      .select(SQUAD_MEMBER_CATEGORY_COLUMNS)
      .eq("club_id", clubId)
      .returns<SquadMemberCategory[]>(),
  ]);

  const disciplineList = disciplines ?? [];
  const categoryList = categories ?? [];
  const { activeDisciplineId, activeCategoryId } = normalizePlantelParams(
    disciplineList,
    categoryList,
    discipline,
    category
  );

  const memberCategoryIdsMap: Record<string, string[]> = {};
  const memberIdsInActiveCategory = new Set<string>();
  for (const link of memberLinks ?? []) {
    const arr = memberCategoryIdsMap[link.member_id] ?? [];
    if (!arr.includes(link.category_id)) arr.push(link.category_id);
    memberCategoryIdsMap[link.member_id] = arr;
    if (activeCategoryId && link.category_id === activeCategoryId) {
      memberIdsInActiveCategory.add(link.member_id);
    }
  }

  let members: SquadMember[] = [];
  if (activeCategoryId) {
    const idsList = Array.from(memberIdsInActiveCategory);
    const { data } =
      idsList.length > 0
        ? await supabase
            .from("squad_members")
            .select(SQUAD_MEMBER_COLUMNS)
            .eq("club_id", clubId)
            .or(
              `category_id.eq.${activeCategoryId},id.in.(${idsList.join(",")})`
            )
            .returns<SquadMember[]>()
        : await supabase
            .from("squad_members")
            .select(SQUAD_MEMBER_COLUMNS)
            .eq("club_id", clubId)
            .eq("category_id", activeCategoryId)
            .returns<SquadMember[]>();

    members = data ?? [];
    for (const m of members) {
      const arr = memberCategoryIdsMap[m.id] ?? [];
      if (!arr.includes(m.category_id)) {
        arr.unshift(m.category_id);
        memberCategoryIdsMap[m.id] = arr;
      }
    }
  }

  const limits = PLAN_LIMITS[club.plan_type];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={copy.plantelesModule.title}
        description={`${copy.plantelesModule.description} ${club.short_name || club.name}.`}
        badges={
          <Badge variant="secondary">
            {limits.disciplines !== null
              ? `${disciplineList.length} / ${limits.disciplines} ${copy.plantelesModule.disciplinesBtn.toLowerCase()}`
              : `${disciplineList.length} ${copy.plantelesModule.disciplinesBtn.toLowerCase()} · ${copy.common.unlimited}`}
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-9"
            render={
              <a
                href={`/${club.slug}/planteles`}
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

      <PlantelesManager
        clubId={club.id}
        clubSlug={club.slug}
        isPro={limits.canUseDetailedPlayerProfile}
        featuredCategoryId={club.featured_category_id}
        disciplines={disciplineList}
        categories={categoryList}
        roles={roles ?? []}
        roleGroups={roleGroups ?? []}
        members={members}
        memberCategoryIdsMap={memberCategoryIdsMap}
        activeDisciplineId={activeDisciplineId}
        activeCategoryId={activeCategoryId}
        maxDisciplines={limits.disciplines}
        maxCategoriesPerDiscipline={limits.categoriesPerDiscipline}
      />
    </div>
  );
}
