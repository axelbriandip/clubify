import { redirect } from "next/navigation";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FeaturedCategoryForm } from "@/components/admin-club/featured-category-form";
import { HeroSlidesManager } from "@/components/admin-club/hero-slides-manager";
import { MatchesManager } from "@/components/admin-club/matches-manager";
import { Button } from "@/components/ui/button";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { requireClubAccess } from "@/lib/auth-guard";
import { getAdminClubCopy } from "@/lib/i18n";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";
import {
  CLUB_RIVAL_COLUMNS,
  DISCIPLINE_COLUMNS,
  HERO_SLIDE_COLUMNS,
  MATCH_CATEGORY_COLUMNS,
  MATCH_COLUMNS,
  SQUAD_CATEGORY_COLUMNS,
  type ClubRival,
  type Discipline,
  type HeroSlide,
  type MatchCategory,
  type MatchSlot,
  type SquadCategory,
} from "@/lib/clubs";

export default async function ClubInicioPage({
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
    { data: slides },
    { data: matches },
    { data: rivals },
    { data: categories },
    { data: disciplines },
    { data: squadCategories },
  ] = await Promise.all([
    supabase
      .from("hero_slides")
      .select(HERO_SLIDE_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<HeroSlide[]>(),
    supabase
      .from("matches")
      .select(MATCH_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .returns<MatchSlot[]>(),
    supabase
      .from("club_rivals")
      .select(CLUB_RIVAL_COLUMNS)
      .eq("club_id", clubId)
      .order("name", { ascending: true })
      .returns<ClubRival[]>(),
    supabase
      .from("match_categories")
      .select(MATCH_CATEGORY_COLUMNS)
      .eq("club_id", clubId)
      .order("name", { ascending: true })
      .returns<MatchCategory[]>(),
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
  ]);

  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={copy.inicio.title}
        description={`${copy.inicio.description} ${club.short_name || club.name}.`}
        actions={
          <Button
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-9"
            render={
              <a
                href={`/${club.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            {copy.inicio.viewHomeBtn}
            <ExternalLink className="size-3.5" />
          </Button>
        }
      />

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      <HeroSlidesManager clubId={club.id} slides={slides ?? []} />
      <MatchesManager
        club={club}
        matches={matches ?? []}
        rivals={rivals ?? []}
        categories={categories ?? []}
      />
      <FeaturedCategoryForm
        clubId={club.id}
        currentCategoryId={club.featured_category_id}
        disciplines={disciplines ?? []}
        categories={squadCategories ?? []}
        canFeatureSquad={
          PLAN_LIMITS[club.plan_type].canShowFeaturedSquadOnHome
        }
      />
    </div>
  );
}
