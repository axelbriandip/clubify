"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { NewsCategory } from "@/lib/clubs";

type NewsFiltersProps = {
  slug: string;
  categories: NewsCategory[];
  q: string;
  activeCategorySlug: string;
  activeTag: string;
};

export function NewsFilters({
  slug,
  categories,
  q,
  activeCategorySlug,
  activeTag,
}: NewsFiltersProps) {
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
    <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Buscar por título, resumen o etiqueta..."
              className="pl-9"
              aria-label="Buscar noticias"
            />
          </div>
          <Button
            type="submit"
            style={{
              backgroundColor: "var(--club-primary)",
              color: "var(--club-primary-fg)",
            }}
          >
            Buscar
          </Button>
        </form>

        {categories.length > 0 && (
          <div className="sm:w-60">
            <NativeSelect
              aria-label="Filtrar por categoría"
              value={activeCategorySlug}
              onChange={(e) =>
                pushFilters({
                  q: searchValue,
                  categoria: e.target.value,
                  tag: activeTag,
                })
              }
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {q && (
              <span
                className="rounded-md px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: "var(--club-primary-soft)",
                  color: "var(--club-accent-ink)",
                }}
              >
                Búsqueda: <strong>{q}</strong>
              </span>
            )}
            {activeCategorySlug && (
              <span
                className="rounded-md px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: "var(--club-primary-soft)",
                  color: "var(--club-accent-ink)",
                }}
              >
                Categoría:{" "}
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
                  backgroundColor: "var(--club-primary-soft)",
                  color: "var(--club-accent-ink)",
                }}
              >
                Etiqueta: <strong>#{activeTag}</strong>
              </span>
            )}
          </div>

          <Link
            href={`/${slug}/noticias`}
            onClick={() => setSearchValue("")}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950"
          >
            <X className="h-3.5 w-3.5" />
            Limpiar filtros
          </Link>
        </div>
      )}
    </div>
  );
}
