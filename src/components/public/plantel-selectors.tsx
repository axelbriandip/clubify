"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { NativeSelect } from "@/components/ui/native-select";
import type { Discipline, SquadCategory } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type PlantelSelectorsProps = {
  slug: string;
  disciplines: Discipline[];
  categories: SquadCategory[];
  activeDisciplineId: string | null;
  activeCategoryId: string | null;
  locale?: AppLocale;
};

export function PlantelSelectors({
  slug,
  disciplines,
  categories,
  activeDisciplineId,
  activeCategoryId,
  locale = DEFAULT_LOCALE,
}: PlantelSelectorsProps) {
  const router = useRouter();
  const copy = getPublicClubCopy(locale).squads;

  const categoriesForActive = activeDisciplineId
    ? categories.filter((c) => c.discipline_id === activeDisciplineId)
    : [];

  function buildUrl(disciplineId: string, categoryId?: string | null) {
    const params = new URLSearchParams();
    params.set("discipline", disciplineId);
    if (categoryId) params.set("category", categoryId);
    return `/${slug}/planteles?${params.toString()}`;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] shadow-sm">
      {/* Móvil: NativeSelect dentro del mismo contenedor estilizado */}
      <div className="grid gap-3 p-4 sm:hidden">
        <div>
          <label
            htmlFor="mobile-discipline-select"
            className="mb-1.5 block text-[11px] font-bold tracking-wider text-[var(--club-fg-muted)] uppercase"
          >
            {copy.disciplineLabel}
          </label>
          <NativeSelect
            id="mobile-discipline-select"
            value={activeDisciplineId ?? ""}
            className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/60 text-[var(--club-fg)]"
            onChange={(e) => {
              const nextDisc = e.target.value;
              const firstCat =
                categories.find((c) => c.discipline_id === nextDisc)?.id ?? null;
              router.push(buildUrl(nextDisc, firstCat));
            }}
          >
            {disciplines.map((d) => (
              <option key={d.id} value={d.id} className="bg-[var(--club-surface)] text-[var(--club-fg)]">
                {d.name}
              </option>
            ))}
          </NativeSelect>
        </div>

        {categoriesForActive.length > 0 && (
          <div>
            <label
              htmlFor="mobile-category-select"
              className="mb-1.5 block text-[11px] font-bold tracking-wider text-[var(--club-fg-muted)] uppercase"
            >
              {copy.categoryLabel}
            </label>
            <NativeSelect
              id="mobile-category-select"
              value={activeCategoryId ?? ""}
              className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/60 text-[var(--club-fg)]"
              onChange={(e) => {
                if (!activeDisciplineId) return;
                router.push(buildUrl(activeDisciplineId, e.target.value));
              }}
            >
              {categoriesForActive.map((c) => (
                <option key={c.id} value={c.id} className="bg-[var(--club-surface)] text-[var(--club-fg)]">
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
      </div>

      {/* Desktop: Barra de navegación deportiva oficial en dos bandas integradas */}
      <div className="hidden sm:block">
        {/* Banda superior: Disciplinas */}
        <div className="flex flex-wrap items-center gap-1 border-b border-[var(--club-border)] px-4">
          {disciplines.map((d) => {
            const active = d.id === activeDisciplineId;
            const catList = categories.filter((c) => c.discipline_id === d.id);
            const firstCat = catList[0]?.id ?? null;

            return (
              <Link
                key={d.id}
                href={buildUrl(d.id, firstCat)}
                className={cn(
                  "relative inline-flex items-center gap-2 px-4 py-3.5 text-lg font-extrabold tracking-tight uppercase transition-colors",
                  "font-club-display",
                  active
                    ? "text-[var(--club-fg)]"
                    : "text-[var(--club-fg-muted)] hover:text-[var(--club-fg)]"
                )}
              >
                <span>{d.name}</span>
                {catList.length > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-sans text-[11px] font-bold tabular-nums transition-colors",
                      !active && "bg-[var(--club-surface-alt)] text-[var(--club-fg-muted)]"
                    )}
                    style={
                      active
                        ? {
                            backgroundColor: "var(--club-soft-active)",
                            color: "var(--club-accent)",
                          }
                        : undefined
                    }
                  >
                    {catList.length}
                  </span>
                )}
                {active && (
                  <span
                    className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full"
                    style={{ backgroundColor: "var(--club-primary)" }}
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Banda inferior: Categorías con tinte suave */}
        {categoriesForActive.length > 0 && activeDisciplineId && (
          <div
            className="flex flex-wrap items-center gap-2 px-5 py-3"
            style={{ backgroundColor: "var(--club-soft-active)" }}
          >
            <span
              className="mr-1 text-[11px] font-bold tracking-[0.14em] uppercase"
              style={{ color: "var(--club-accent)" }}
            >
              {copy.categoryLabel}:
            </span>
            {categoriesForActive.map((c) => {
              const active = c.id === activeCategoryId;
              return (
                <Link
                  key={c.id}
                  href={buildUrl(activeDisciplineId, c.id)}
                  className={cn(
                    "rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200",
                    active
                      ? "shadow-xs"
                      : "border border-[var(--club-border)] bg-[var(--club-surface)] text-[var(--club-fg-muted)] hover:text-[var(--club-fg)]"
                  )}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--club-primary)",
                          color: "var(--club-primary-fg)",
                        }
                      : undefined
                  }
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
