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
  SQUAD_CATEGORY_COLUMNS,
  SQUAD_MEMBER_COLUMNS,
  type Discipline,
  type DisciplineRole,
  type SquadCategory,
  type SquadMember,
} from "@/lib/clubs";
import { normalizePlantelParams } from "@/lib/planteles";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  groupSquadForPublic,
  resolveSectionBanner,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Planteles",
};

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
  if (!club) notFound();

  const supabase = await createClient();
  const [{ data: disciplines }, { data: categories }, { data: roles }] =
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
    ]);

  const disciplineList = disciplines ?? [];
  const categoryList = categories ?? [];
  const roleList = roles ?? [];

  const { activeDisciplineId, activeCategoryId } = normalizePlantelParams(
    disciplineList,
    categoryList,
    query.discipline,
    query.category
  );

  let membersList: SquadMember[] = [];
  if (activeCategoryId) {
    const { data: members } = await supabase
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
    activeDisciplineId
  );

  const isPro = club.plan_type === "PRO";
  const activeDiscipline = disciplineList.find(
    (d) => d.id === activeDisciplineId
  );
  const activeCategory = categoryList.find((c) => c.id === activeCategoryId);

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow="Deportes"
        title="Planteles"
        subtitle="Consultá los jugadores y el cuerpo técnico de cada disciplina y categoría."
        breadcrumbCurrent="Planteles"
        banner={resolveSectionBanner(club, "planteles")}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
          {disciplineList.length === 0 ? (
            <PublicEmptyState
              icon={Users}
              description="Todavía no hay disciplinas cargadas para este club."
            />
          ) : (
            <>
              <PlantelSelectors
                slug={club.slug}
                disciplines={disciplineList}
                categories={categoryList}
                activeDisciplineId={activeDisciplineId}
                activeCategoryId={activeCategoryId}
              />

              {activeDiscipline && (
                <div className="flex flex-wrap items-baseline gap-2.5 border-b border-slate-200/80 pb-3.5">
                  <h2 className="font-club-display text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
                    {activeDiscipline.name}
                  </h2>
                  {activeCategory && (
                    <span
                      className="rounded-lg px-2.5 py-0.5 text-sm font-bold"
                      style={{
                        backgroundColor: "var(--club-primary-soft)",
                        color: "var(--club-accent-ink)",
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
                  description="Esta disciplina todavía no tiene categorías cargadas."
                />
              ) : playerGroups.length === 0 && staff.length === 0 ? (
                <PublicEmptyState
                  icon={Users}
                  description="Todavía no hay integrantes cargados en esta categoría."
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
                            <h3 className="font-club-display text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                              {group.label}
                            </h3>
                            <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-bold text-slate-600 tabular-nums">
                              {group.members.length}
                            </span>
                          </div>

                          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {group.members.map((member) => (
                              <SquadMemberCard
                                key={member.id}
                                member={member}
                                slug={club.slug}
                                disciplineId={activeDisciplineId}
                                categoryId={activeCategoryId}
                                isPro={isPro}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Cuerpo Técnico */}
                  {staff.length > 0 && (
                    <div className="space-y-4 border-t border-slate-200/80 pt-10">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="inline-block h-4 w-1 rounded-full"
                          style={{ backgroundColor: "var(--club-primary)" }}
                          aria-hidden="true"
                        />
                        <h3 className="font-club-display text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                          Cuerpo Técnico
                        </h3>
                        <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-bold text-slate-600 tabular-nums">
                          {staff.length}
                        </span>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {staff.map((member) => (
                          <SquadMemberCard
                            key={member.id}
                            member={member}
                            slug={club.slug}
                            disciplineId={activeDisciplineId}
                            categoryId={activeCategoryId}
                            isPro={isPro}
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
