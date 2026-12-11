import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Star } from "lucide-react";
import { NewsCard } from "@/components/public/news-card";
import { NewsPhotoProvider } from "@/components/public/news-detail-interactive";
import { NewsGalleryCarousel } from "@/components/public/news-gallery-carousel";
import { PublicSectionHeader } from "@/components/public/public-section-header";
import { SafeParagraphs } from "@/components/public/safe-paragraphs";
import { ShareNewsButtons } from "@/components/public/share-news-buttons";
import {
  NEWS_CATEGORY_COLUMNS,
  NEWS_COLUMNS,
  type NewsCategory,
  type NewsItem,
} from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import {
  fetchPublishedNewsForClub,
  getPublicClubBySlug,
} from "@/lib/public-club";
import {
  buildNewsExcerpt,
  formatLongDate,
  getSiteBaseUrlFromEnv,
  isSectionVisible,
  resolveNewsCover,
  resolveNewsPhotos,
  sanitizeExternalHttpUrl,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

async function resolveRequestOrigin(): Promise<string> {
  const fromEnv = getSiteBaseUrlFromEnv();
  if (fromEnv) return fromEnv;

  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  if (!host) return "http://localhost:3000";
  const proto =
    hdrs.get("x-forwarded-proto") ||
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");
  return `${proto}://${host}`;
}

async function findPublishedNewsBySlug(
  clubId: string,
  newsSlug: string
): Promise<NewsItem | null> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const { data } = await supabase
    .from("news")
    .select(NEWS_COLUMNS)
    .eq("club_id", clubId)
    .eq("slug", newsSlug)
    .eq("is_published", true)
    .or(`published_at.is.null,published_at.lte.${nowIso}`)
    .maybeSingle<NewsItem>();

  return data ?? null;
}

function resolveDirectOgImage(
  rawUrl: string | null | undefined
): { url: string; type: "image/jpeg" | "image/png" } | null {
  const safe = sanitizeExternalHttpUrl(rawUrl);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    const lowerPath = parsed.pathname.toLowerCase();
    if (lowerPath.endsWith(".png")) {
      return { url: safe, type: "image/png" };
    }
    if (
      lowerPath.endsWith(".jpg") ||
      lowerPath.endsWith(".jpeg") ||
      parsed.hostname === "images.unsplash.com"
    ) {
      return { url: safe, type: "image/jpeg" };
    }
    return null;
  } catch {
    return null;
  }
}

function parsePhotoIndex(raw: string | undefined, max: number): number {
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > max) return 1;
  return n;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; newsSlug: string }>;
  searchParams: Promise<{ foto?: string }>;
}): Promise<Metadata> {
  const [{ slug, newsSlug }, query] = await Promise.all([params, searchParams]);
  const club = await getPublicClubBySlug(slug);
  if (!club) return { title: "Noticia" };

  const item = await findPublishedNewsBySlug(club.id, newsSlug);
  if (!item) return { title: "Noticia no encontrada" };

  const origin = await resolveRequestOrigin();
  const photos = resolveNewsPhotos(item);
  const photoIdx = parsePhotoIndex(query.foto, photos.length);
  const canonicalUrl =
    photoIdx > 1
      ? `${origin}/${club.slug}/noticias/${item.slug}?foto=${photoIdx}`
      : `${origin}/${club.slug}/noticias/${item.slug}`;
  const description =
    buildNewsExcerpt(item.summary, item.subtitle, item.content, 160) ??
    undefined;

  const publishedTime = item.published_at ?? item.created_at;
  const activePhotoUrl = photos[photoIdx - 1] ?? null;
  const fallbackCover = resolveNewsCover(club, item);
  const candidateImage =
    activePhotoUrl ??
    (fallbackCover.kind === "custom_default" ? fallbackCover.url : null);
  const directCover = resolveDirectOgImage(candidateImage);
  const ogImageUrl =
    directCover?.url ?? `${origin}/${club.slug}/noticias/${item.slug}/opengraph-image`;
  const ogImageType = directCover?.type ?? "image/png";

  return {
    metadataBase: new URL(origin),
    title: item.title,
    description,
    openGraph: {
      title: item.title,
      description,
      url: canonicalUrl,
      locale: "es_AR",
      type: "article",
      publishedTime,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: item.title,
          type: ogImageType,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function PublicNewsDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; newsSlug: string }>;
  searchParams: Promise<{ foto?: string }>;
}) {
  const [{ slug, newsSlug }, query] = await Promise.all([params, searchParams]);
  const club = await getPublicClubBySlug(slug);
  if (!club || !isSectionVisible(club, "noticias")) notFound();

  const item = await findPublishedNewsBySlug(club.id, newsSlug);
  if (!item) notFound();

  const supabase = await createClient();
  const [{ data: categories }, allPublished, origin] = await Promise.all([
    supabase
      .from("news_categories")
      .select(NEWS_CATEGORY_COLUMNS)
      .eq("club_id", club.id)
      .returns<NewsCategory[]>(),
    fetchPublishedNewsForClub(club.id, { limit: 12 }),
    resolveRequestOrigin(),
  ]);

  const categoryList = categories ?? [];
  const categoryMap = new Map(categoryList.map((c) => [c.id, c]));
  const currentCategory = item.category_id
    ? (categoryMap.get(item.category_id) ?? null)
    : null;

  const candidates = allPublished.filter((n) => n.id !== item.id);
  const sameCategory = item.category_id
    ? candidates.filter((n) => n.category_id === item.category_id)
    : [];
  const others = item.category_id
    ? candidates.filter((n) => n.category_id !== item.category_id)
    : candidates;
  const related = [...sameCategory, ...others].slice(0, 3);

  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const limits = PLAN_LIMITS[club.plan_type];
  const dateLabel = formatLongDate(
    item.published_at ?? item.created_at,
    effectiveLocale,
    club.timezone
  );
  const copy = getPublicClubCopy(effectiveLocale);
  const shareUrl = `${origin}/${club.slug}/noticias/${item.slug}`;
  const shareExcerpt = buildNewsExcerpt(
    item.summary,
    item.subtitle,
    item.content,
    140
  );
  const photos = resolveNewsPhotos(item);
  const initialPhotoIndex = parsePhotoIndex(query.foto, photos.length);
  const fallbackCover = resolveNewsCover(club, item);

  return (
    <div className="py-10 sm:py-12">
      <NewsPhotoProvider initialPhoto={initialPhotoIndex}>
      <article className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6">
        <Link
          href={`/${club.slug}/noticias`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--club-fg-muted)] transition-colors hover:text-[var(--club-fg)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.news.backToNews}
        </Link>

        {/* Encabezado de la nota */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {limits.canUseNewsCategoriesAndTags && currentCategory && (
              <Link
                href={`/${club.slug}/noticias?categoria=${encodeURIComponent(currentCategory.slug)}`}
                className="rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: "var(--club-soft-active)",
                  color: "var(--club-accent)",
                }}
              >
                {currentCategory.name}
              </Link>
            )}
            {limits.canFeatureNews && item.is_featured && (
              <span
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: "var(--club-primary)",
                  color: "var(--club-primary-fg)",
                }}
              >
                <Star className="h-3 w-3 fill-current" />
                {copy.news.featured}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--club-fg-muted)]">
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
            </span>
          </div>

          <h1 className="font-club-display text-4xl leading-[1.02] font-extrabold tracking-tight text-[var(--club-fg)] uppercase sm:text-5xl">
            {item.title}
          </h1>

          {item.subtitle && (
            <p className="text-lg leading-relaxed font-medium text-[var(--club-fg-muted)] sm:text-xl">
              {item.subtitle}
            </p>
          )}
        </header>

        {/* Galería / Portada 16:9 */}
        <NewsGalleryCarousel
          club={club}
          title={item.title}
          photos={photos}
          fallbackCover={fallbackCover}
          categoryName={
            limits.canUseNewsCategoriesAndTags
              ? (currentCategory?.name ?? null)
              : null
          }
          locale={effectiveLocale}
        />

        {/* Copete / Resumen */}
        {item.summary && (
          <p
            className="border-l-4 pl-4 text-base leading-relaxed font-semibold text-[var(--club-fg)] sm:text-lg"
            style={{ borderLeftColor: "var(--club-primary)" }}
          >
            {item.summary}
          </p>
        )}

        {/* Cuerpo completo en párrafos escapados */}
        <SafeParagraphs
          text={item.content}
          className="space-y-5"
          paragraphClassName="text-base leading-[1.75] text-[var(--club-fg-muted)] sm:text-[17px]"
        />

        {/* Etiquetas y compartir */}
        <div className="flex flex-col gap-5 border-t border-[var(--club-border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          {limits.canUseNewsCategoriesAndTags &&
          item.tags &&
          item.tags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {item.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/${club.slug}/noticias?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-[var(--club-border)] bg-[var(--club-surface)] px-3 py-1 text-xs font-semibold text-[var(--club-fg-muted)] transition-colors hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          ) : (
            <div />
          )}

          <ShareNewsButtons
            slug={club.slug}
            newsSlug={item.slug}
            clubName={club.name}
            title={item.title}
            excerpt={shareExcerpt}
            categoryName={
              limits.canUseNewsCategoriesAndTags
                ? (currentCategory?.name ?? null)
                : null
            }
            shareUrl={shareUrl}
            locale={effectiveLocale}
          />
        </div>
      </article>
      </NewsPhotoProvider>

      {/* Noticias relacionadas */}
      {related.length > 0 && (
        <section
          className="mt-14 border-t border-[var(--club-border)] bg-[var(--club-surface)] py-12"
          aria-labelledby="related-news-heading"
        >
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
            <PublicSectionHeader
              eyebrow={copy.news.relatedEyebrow}
              title={copy.news.relatedTitle}
              headingId="related-news-heading"
              actionLabel={copy.news.viewAll}
              actionHref={`/${club.slug}/noticias`}
            />

            <div className="grid gap-6 md:grid-cols-3">
              {related.map((rel) => (
                <NewsCard
                  key={rel.id}
                  slug={club.slug}
                  club={club}
                  item={rel}
                  category={
                    limits.canUseNewsCategoriesAndTags && rel.category_id
                      ? (categoryMap.get(rel.category_id) ?? null)
                      : null
                  }
                  allowFeaturedBadge={limits.canFeatureNews}
                  locale={effectiveLocale}
                  timezone={club.timezone}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
