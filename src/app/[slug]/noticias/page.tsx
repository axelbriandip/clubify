import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";
import { NewsCard } from "@/components/public/news-card";
import { NewsFilters } from "@/components/public/news-filters";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { NEWS_CATEGORY_COLUMNS, type NewsCategory } from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import {
  fetchPublishedNewsForClub,
  getPublicClubBySlug,
} from "@/lib/public-club";
import { isSectionVisible, resolveSectionBanner } from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) return { title: "News" };
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  return {
    title: getPublicClubCopy(effectiveLocale).metadata.newsTitle,
  };
}

const PAGE_SIZE = 9;

export default async function PublicNoticiasPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    q?: string;
    categoria?: string;
    tag?: string;
    page?: string;
  }>;
}) {
  const { slug } = await params;
  const rawSearch = await searchParams;
  const club = await getPublicClubBySlug(slug);
  if (!club || !isSectionVisible(club, "noticias")) notFound();
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale).news;
  const limits = PLAN_LIMITS[club.plan_type];

  const supabase = await createClient();
  const [allNews, { data: categories }] = await Promise.all([
    fetchPublishedNewsForClub(club.id),
    supabase
      .from("news_categories")
      .select(NEWS_CATEGORY_COLUMNS)
      .eq("club_id", club.id)
      .order("name", { ascending: true })
      .returns<NewsCategory[]>(),
  ]);

  const categoryList = limits.canUseNewsCategoriesAndTags
    ? (categories ?? [])
    : [];
  const categoryById = new Map(categoryList.map((c) => [c.id, c]));
  const categoryBySlug = new Map(categoryList.map((c) => [c.slug, c]));

  const q = (rawSearch.q ?? "").trim();
  const activeCategorySlug = limits.canUseNewsCategoriesAndTags
    ? (rawSearch.categoria ?? "").trim()
    : "";
  const activeTag = limits.canUseNewsCategoriesAndTags
    ? (rawSearch.tag ?? "").trim()
    : "";

  const activeCategory = activeCategorySlug
    ? categoryBySlug.get(activeCategorySlug)
    : undefined;

  const qLower = q.toLowerCase();
  const tagLower = activeTag.toLowerCase();

  const filtered = allNews.filter((item) => {
    if (activeCategorySlug) {
      if (!activeCategory || item.category_id !== activeCategory.id) {
        return false;
      }
    }
    if (tagLower) {
      const hasTag = (item.tags ?? []).some(
        (t) => t.toLowerCase() === tagLower
      );
      if (!hasTag) return false;
    }
    if (qLower) {
      const inTitle = item.title.toLowerCase().includes(qLower);
      const inSummary = (item.summary ?? "").toLowerCase().includes(qLower);
      const inTags = (item.tags ?? []).some((t) =>
        t.toLowerCase().includes(qLower)
      );
      if (!inTitle && !inSummary && !inTags) return false;
    }
    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const parsedPage = Number.parseInt(rawSearch.page ?? "1", 10);
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage >= 1
      ? Math.min(parsedPage, totalPages)
      : 1;

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const hasFilters = Boolean(q || activeCategorySlug || activeTag);
  const featuredHeroItem =
    limits.canFeatureNews &&
    currentPage === 1 &&
    !hasFilters &&
    pageItems[0]?.is_featured
      ? pageItems[0]
      : null;
  const gridItems = featuredHeroItem ? pageItems.slice(1) : pageItems;

  function pageHref(targetPage: number): string {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (activeCategorySlug) p.set("categoria", activeCategorySlug);
    if (activeTag) p.set("tag", activeTag);
    if (targetPage > 1) p.set("page", String(targetPage));
    const qs = p.toString();
    return qs ? `/${club!.slug}/noticias?${qs}` : `/${club!.slug}/noticias`;
  }

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow={copy.eyebrow}
        title={copy.pageTitle}
        subtitle={`${copy.pageSubtitlePrefix} ${club.short_name || club.name}.`}
        breadcrumbCurrent={copy.pageTitle}
        banner={resolveSectionBanner(club, "noticias")}
        locale={effectiveLocale}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
          <NewsFilters
            slug={club.slug}
            categories={categoryList}
            q={q}
            activeCategorySlug={activeCategorySlug}
            activeTag={activeTag}
            locale={effectiveLocale}
          />

          {pageItems.length === 0 ? (
            hasFilters ? (
              <PublicEmptyState
                icon={Newspaper}
                locale={effectiveLocale}
                title={copy.emptySearchTitle}
                description={copy.emptySearchBody}
                actionLabel={copy.viewAllNews}
                actionHref={`/${club.slug}/noticias`}
              />
            ) : (
              <PublicEmptyState
                icon={Newspaper}
                locale={effectiveLocale}
                description={copy.emptyBody}
              />
            )
          ) : (
            <div className="space-y-8">
              {featuredHeroItem && (
                <NewsCard
                  slug={club.slug}
                  club={club}
                  item={featuredHeroItem}
                  category={
                    limits.canUseNewsCategoriesAndTags &&
                    featuredHeroItem.category_id
                      ? (categoryById.get(featuredHeroItem.category_id) ?? null)
                      : null
                  }
                  featuredLayout
                  allowFeaturedBadge={limits.canFeatureNews}
                  locale={effectiveLocale}
                  timezone={club.timezone}
                />
              )}

              {gridItems.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gridItems.map((item) => (
                    <NewsCard
                      key={item.id}
                      slug={club.slug}
                      club={club}
                      item={item}
                      category={
                        limits.canUseNewsCategoriesAndTags && item.category_id
                          ? (categoryById.get(item.category_id) ?? null)
                          : null
                      }
                      allowFeaturedBadge={limits.canFeatureNews}
                      locale={effectiveLocale}
                      timezone={club.timezone}
                    />
                  ))}
                </div>
              )}

              {/* Paginación */}
              {totalPages > 1 && (
                <nav
                  aria-label={copy.paginationAria}
                  className="flex items-center justify-center gap-2 pt-4"
                >
                  {currentPage > 1 && (
                    <Link
                      href={pageHref(currentPage - 1)}
                      className="rounded-xl border border-[var(--club-border)] bg-[var(--club-surface)] px-4 py-2 text-sm font-semibold text-[var(--club-fg)] shadow-xs transition-colors hover:bg-[var(--club-surface-alt)]"
                    >
                      {copy.prevPage}
                    </Link>
                  )}

                  <span className="px-3 text-sm text-[var(--club-fg-muted)]">
                    {copy.pageLabel} <strong>{currentPage}</strong>{" "}
                    {copy.pageOfConnector} <strong>{totalPages}</strong>
                  </span>

                  {currentPage < totalPages && (
                    <Link
                      href={pageHref(currentPage + 1)}
                      className="rounded-xl border border-[var(--club-border)] bg-[var(--club-surface)] px-4 py-2 text-sm font-semibold text-[var(--club-fg)] shadow-xs transition-colors hover:bg-[var(--club-surface-alt)]"
                    >
                      {copy.nextPage}
                    </Link>
                  )}
                </nav>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
