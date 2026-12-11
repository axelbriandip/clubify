"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { NewsCategory } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";

type NewsFiltersProps = {
  slug: string;
  categories: NewsCategory[];
  q: string;
  activeCategorySlug: string;
  activeTag: string;
  locale?: AppLocale;
};

export function NewsFilters({
  slug,
  categories,
  q,
  activeCategorySlug,
  activeTag,
  locale = DEFAULT_LOCALE,
}: NewsFiltersProps) {
  const copy = getPublicClubCopy(locale).news;
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(q);

  const hasFilters = Boolean(q || activeCategorySlug || activeTag);

  function pushFilters(next: {
    q?: string;
    categoria?: string;
    tag?: string;
  }) {
    const params = new URLSearchParams();
    if (next.q && next.q.trim()) params.set("q", next.q.trim());
    if (next.categoria) params.set("categoria", next.categoria);
    if (next.tag) params.set("tag", next.tag);
    const qs = params.toString();
    router.push(qs ? `/${slug}/noticias?${qs}` : `/${slug}/noticias`);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    pushFilters({
      q: searchValue,
      categoria: activeCategorySlug,
      tag: activeTag,
    });
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--club-fg-subtle)]" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/60 pl-9 text-[var(--club-fg)] placeholder:text-[var(--club-fg-subtle)]"
              aria-label={copy.searchAria}
            />
          </div>
          <Button
            type="submit"
            style={{
              backgroundColor: "var(--club-primary)",
              color: "var(--club-primary-fg)",
            }}
          >
            {copy.searchButton}
          </Button>
        </form>

        {categories.length > 0 && (
          <div className="sm:w-60">
            <NativeSelect
              aria-label={copy.filterCategoryAria}
              value={activeCategorySlug}
              className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/60 text-[var(--club-fg)]"
              onChange={(e) =>
                pushFilters({
                  q: searchValue,
                  categoria: e.target.value,
                  tag: activeTag,
                })
              }
            >
              <option value="" className="bg-[var(--club-surface)] text-[var(--club-fg)]">
                {copy.allCategories}
              </option>
              {categories.map((cat) => (
                <option
                  key={cat.id}
                  value={cat.slug}
                  className="bg-[var(--club-surface)] text-[var(--club-fg)]"
                >
                  {cat.name}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--club-border-subtle)] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {q && (
              <span
                className="rounded-md px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: "var(--club-soft-active)",
                  color: "var(--club-accent)",
                }}
              >
                {copy.searchTagPrefix} <strong>{q}</strong>
              </span>
            )}
            {activeCategorySlug && (
              <span
                className="rounded-md px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: "var(--club-soft-active)",
                  color: "var(--club-accent)",
                }}
              >
                {copy.categoryTagPrefix}{" "}
                <strong>
                  {categories.find((c) => c.slug === activeCategorySlug)?.name ??
                    activeCategorySlug}
                </strong>
              </span>
            )}
            {activeTag && (
              <span
                className="rounded-md px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: "var(--club-soft-active)",
                  color: "var(--club-accent)",
                }}
              >
                {copy.tagPrefix} <strong>#{activeTag}</strong>
              </span>
            )}
          </div>

          <Link
            href={`/${slug}/noticias`}
            onClick={() => setSearchValue("")}
            className="inline-flex items-center gap-1 font-semibold text-[var(--club-fg-muted)] hover:text-[var(--club-fg)]"
          >
            <X className="h-3.5 w-3.5" />
            {copy.clearFilters}
          </Link>
        </div>
      )}
    </div>
  );
}
