import Link from "next/link";
import { ArrowRight, Calendar, Newspaper, Star } from "lucide-react";
import { NewsFallbackCover } from "@/components/public/news-fallback-cover";
import type { NewsCategory, NewsItem } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import {
  formatLongDate,
  resolveNewsCover,
  type PublicClub,
} from "@/lib/public-helpers";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";

type NewsCardProps = {
  slug: string;
  club?: Pick<
    PublicClub,
    | "name"
    | "short_name"
    | "primary_color"
    | "secondary_color"
    | "logo_original_url"
    | "logo_white_url"
    | "logo_black_url"
    | "logo_on_light"
    | "logo_on_dark"
    | "default_news_image_mode"
    | "default_news_image_url"
  >;
  item: NewsItem;
  category?: NewsCategory | null;
  featuredLayout?: boolean;
  allowFeaturedBadge?: boolean;
  locale?: AppLocale;
  timezone?: string;
};

export function NewsCard({
  slug,
  club,
  item,
  category,
  featuredLayout = false,
  allowFeaturedBadge = true,
  locale = DEFAULT_LOCALE,
  timezone = DEFAULT_TIME_ZONE,
}: NewsCardProps) {
  const copy = getPublicClubCopy(locale).news;
  const href = `/${slug}/noticias/${item.slug}`;
  const dateLabel = formatLongDate(
    item.published_at ?? item.created_at,
    locale,
    timezone
  );
  const cover = club
    ? resolveNewsCover(club, item)
    : item.image_url
      ? ({ kind: "photo", url: item.image_url } as const)
      : ({ kind: "auto_default", url: null } as const);

  if (featuredLayout) {
    return (
      <Link
        href={href}
        className="group club-card-hover grid overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md md:grid-cols-2"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--club-surface-alt)] md:aspect-auto md:h-full md:min-h-[280px]">
          {cover.url ? (
            <img
              src={cover.url}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : club ? (
            <NewsFallbackCover
              club={club}
              categoryName={category?.name}
              locale={locale}
            />
          ) : (
            <div className="flex h-full min-h-56 w-full items-center justify-center bg-[var(--club-surface-alt)] text-[var(--club-fg-subtle)]">
              <Newspaper className="h-12 w-12" />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <span
                  className="rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                  style={{
                    backgroundColor: "var(--club-soft-active)",
                    color: "var(--club-accent)",
                  }}
                >
                  {category.name}
                </span>
              )}
              {allowFeaturedBadge && item.is_featured && (
                <span
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                  style={{
                    backgroundColor: "var(--club-primary)",
                    color: "var(--club-primary-fg)",
                  }}
                >
                  <Star className="h-3 w-3 fill-current" />
                  {copy.featured}
                </span>
              )}
            </div>
            <h3 className="font-club-display text-2xl leading-[1.05] font-extrabold tracking-tight text-[var(--club-fg)] uppercase decoration-2 underline-offset-4 group-hover:underline sm:text-3xl">
              {item.title}
            </h3>
            {item.summary && (
              <p className="line-clamp-3 text-sm leading-relaxed text-[var(--club-fg-muted)] sm:text-base">
                {item.summary}
              </p>
            )}
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-[var(--club-border-subtle)] pt-4 text-xs text-[var(--club-fg-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
            </span>
            <span
              className="inline-flex items-center gap-1 font-semibold"
              style={{ color: "var(--club-accent)" }}
            >
              <span>{copy.readMore}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="group club-card-hover flex flex-col overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--club-surface-alt)]">
        {cover.url ? (
          <img
            src={cover.url}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : club ? (
          <NewsFallbackCover
            club={club}
            categoryName={category?.name}
            locale={locale}
            compact
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--club-fg-subtle)]">
            <Newspaper className="h-10 w-10" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {category && (
              <span
                className="rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                style={{
                  backgroundColor: "var(--club-soft-active)",
                  color: "var(--club-accent)",
                }}
              >
                {category.name}
              </span>
            )}
            {item.is_featured && (
              <span
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                style={{
                  backgroundColor: "var(--club-primary)",
                  color: "var(--club-primary-fg)",
                }}
              >
                <Star className="h-2.5 w-2.5 fill-current" />
                {copy.featured}
              </span>
            )}
          </div>

          <h3 className="font-club-display line-clamp-2 text-xl leading-[1.1] font-extrabold tracking-tight text-[var(--club-fg)] uppercase decoration-2 underline-offset-4 group-hover:underline">
            {item.title}
          </h3>

          {item.summary && (
            <p className="line-clamp-3 text-sm leading-relaxed text-[var(--club-fg-muted)]">
              {item.summary}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--club-border-subtle)] pt-3 text-xs text-[var(--club-fg-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{dateLabel}</span>
          </span>
          <span
            className="inline-flex items-center gap-1 font-semibold opacity-85 transition-opacity group-hover:opacity-100"
            style={{ color: "var(--club-accent)" }}
          >
            <span>{copy.readMore}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
