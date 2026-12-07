import Link from "next/link";
import { ArrowRight, Calendar, Newspaper, Star } from "lucide-react";
import type { NewsCategory, NewsItem } from "@/lib/clubs";
import { formatArgLongDate } from "@/lib/public-helpers";

type NewsCardProps = {
  slug: string;
  item: NewsItem;
  category?: NewsCategory | null;
  featuredLayout?: boolean;
};

export function NewsCard({
  slug,
  item,
  category,
  featuredLayout = false,
}: NewsCardProps) {
  const href = `/${slug}/noticias/${item.slug}`;
  const dateLabel = formatArgLongDate(item.published_at ?? item.created_at);

  if (featuredLayout) {
    return (
      <Link
        href={href}
        className="group club-card-hover grid overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md md:grid-cols-2"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100 md:aspect-auto md:h-full md:min-h-[280px]">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full min-h-56 w-full items-center justify-center bg-slate-100 text-slate-300">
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
                    backgroundColor: "var(--club-primary-soft)",
                    color: "var(--club-accent-ink)",
                  }}
                >
                  {category.name}
                </span>
              )}
              {item.is_featured && (
                <span
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                  style={{
                    backgroundColor: "var(--club-primary)",
                    color: "var(--club-primary-fg)",
                  }}
                >
                  <Star className="h-3 w-3 fill-current" />
                  Destacada
                </span>
              )}
            </div>
            <h3 className="font-club-display text-2xl leading-[1.05] font-extrabold tracking-tight text-slate-900 uppercase decoration-2 underline-offset-4 group-hover:underline sm:text-3xl">
              {item.title}
            </h3>
            {item.summary && (
              <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {item.summary}
              </p>
            )}
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
            </span>
            <span
              className="inline-flex items-center gap-1 font-semibold"
              style={{ color: "var(--club-accent-ink)" }}
            >
              <span>Leer nota</span>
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
      className="group club-card-hover flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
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
                  backgroundColor: "var(--club-primary-soft)",
                  color: "var(--club-accent-ink)",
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
                Destacada
              </span>
            )}
          </div>

          <h3 className="font-club-display line-clamp-2 text-xl leading-[1.1] font-extrabold tracking-tight text-slate-900 uppercase decoration-2 underline-offset-4 group-hover:underline">
            {item.title}
          </h3>

          {item.summary && (
            <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
              {item.summary}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{dateLabel}</span>
          </span>
          <span
            className="inline-flex items-center gap-1 font-semibold opacity-85 transition-opacity group-hover:opacity-100"
            style={{ color: "var(--club-accent-ink)" }}
          >
            <span>Leer</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
