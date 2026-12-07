import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";
import { NewsCard } from "@/components/public/news-card";
import { NewsFilters } from "@/components/public/news-filters";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { NEWS_CATEGORY_COLUMNS, type NewsCategory } from "@/lib/clubs";
import {
  fetchPublishedNewsForClub,
  getPublicClubBySlug,
} from "@/lib/public-club";
import { resolveSectionBanner } from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Noticias",
};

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
  if (!club) notFound();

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

  const categoryList = categories ?? [];
  const categoryById = new Map(categoryList.map((c) => [c.id, c]));
  const categoryBySlug = new Map(categoryList.map((c) => [c.slug, c]));

  const q = (rawSearch.q ?? "").trim();
  const activeCategorySlug = (rawSearch.categoria ?? "").trim();
  const activeTag = (rawSearch.tag ?? "").trim();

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
    currentPage === 1 && !hasFilters && pageItems[0]?.is_featured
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
        eyebrow="Actualidad"
        title="Noticias"
        subtitle={`Todas las novedades, comunicados y cobertura deportiva de ${club.short_name || club.name}.`}
        breadcrumbCurrent="Noticias"
        banner={resolveSectionBanner(club, "noticias")}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
          <NewsFilters
            slug={club.slug}
            categories={categoryList}
            q={q}
            activeCategorySlug={activeCategorySlug}
            activeTag={activeTag}
          />

          {pageItems.length === 0 ? (
            hasFilters ? (
              <PublicEmptyState
                icon={Newspaper}
                title="Sin resultados"
                description="No encontramos noticias que coincidan con tu búsqueda o filtros aplicados."
                actionLabel="Ver todas las noticias"
                actionHref={`/${club.slug}/noticias`}
              />
            ) : (
              <PublicEmptyState
                icon={Newspaper}
                description="Todavía no hay noticias publicadas."
              />
            )
          ) : (
            <div className="space-y-8">
              {featuredHeroItem && (
                <NewsCard
                  slug={club.slug}
                  item={featuredHeroItem}
                  category={
                    featuredHeroItem.category_id
                      ? (categoryById.get(featuredHeroItem.category_id) ?? null)
                      : null
                  }
                  featuredLayout
                />
              )}

              {gridItems.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gridItems.map((item) => (
                    <NewsCard
                      key={item.id}
                      slug={club.slug}
                      item={item}
                      category={
                        item.category_id
                          ? (categoryById.get(item.category_id) ?? null)
                          : null
                      }
                    />
                  ))}
                </div>
              )}

              {/* Paginación */}
              {totalPages > 1 && (
                <nav
                  aria-label="Paginación de noticias"
                  className="flex items-center justify-center gap-2 pt-4"
                >
                  {currentPage > 1 && (
                    <Link
                      href={pageHref(currentPage - 1)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
                    >
                      Anterior
                    </Link>
                  )}

                  <span className="px-3 text-sm text-slate-600">
                    Página <strong>{currentPage}</strong> de{" "}
                    <strong>{totalPages}</strong>
                  </span>

                  {currentPage < totalPages && (
                    <Link
                      href={pageHref(currentPage + 1)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
                    >
                      Siguiente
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
