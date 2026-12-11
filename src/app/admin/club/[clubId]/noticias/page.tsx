import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NewsManager } from "@/components/admin-club/news-manager";
import { requireClubAccess } from "@/lib/auth-guard";
import { getAdminClubCopy } from "@/lib/i18n";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";
import {
  NEWS_CATEGORY_COLUMNS,
  NEWS_COLUMNS,
  type NewsCategory,
  type NewsItem,
} from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";

export default async function ClubNoticiasPage({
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

  const [{ data: categories }, { data: news }] = await Promise.all([
    supabase
      .from("news_categories")
      .select(NEWS_CATEGORY_COLUMNS)
      .eq("club_id", clubId)
      .order("name", { ascending: true })
      .returns<NewsCategory[]>(),
    supabase
      .from("news")
      .select(NEWS_COLUMNS)
      .eq("club_id", clubId)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .returns<NewsItem[]>(),
  ]);

  const limits = PLAN_LIMITS[club.plan_type];
  const adminLocale = await resolveAdminClubLocale(club.locale);
  const copy = getAdminClubCopy(adminLocale);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={copy.noticiasModule.title}
        description={`${copy.noticiasModule.description} ${club.short_name || club.name}.`}
      />

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{copy.common.suspendedBanner}</span>
        </div>
      )}

      <NewsManager
        clubId={club.id}
        clubName={club.short_name || club.name}
        clubSlug={club.slug}
        clubLocale={adminLocale}
        clubTimezone={club.timezone}
        clubPrimaryColor={club.primary_color}
        clubSecondaryColor={club.secondary_color}
        clubLogoUrl={club.logo_white_url || club.logo_original_url}
        defaultNewsImageMode={club.default_news_image_mode ?? "AUTO"}
        defaultNewsImageUrl={club.default_news_image_url ?? null}
        categories={categories ?? []}
        news={news ?? []}
        maxCategories={limits.newsCategories}
        maxNews={limits.activeNews}
        maxPhotosPerNews={limits.newsPhotosPerNews}
        canFeatureNews={limits.canFeatureNews}
        canScheduleNews={limits.canScheduleNews}
        canUseCategoriesAndTags={limits.canUseNewsCategoriesAndTags}
      />
    </div>
  );
}
