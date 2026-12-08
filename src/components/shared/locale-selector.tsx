"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import {
  APP_LOCALES,
  LOCALE_META,
  type AppLocale,
} from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const ADMIN_LOCALE_COOKIE = "clubify_admin_locale";

function getPublicClubLocaleCookieName(slug: string): string {
  const sanitized = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `clubify_club_locale_${sanitized || "default"}`;
}

function setLocaleCookie(name: string, value: AppLocale) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

export function PublicClubLocaleSelector({
  slug,
  locale,
  ariaLabel,
  className,
}: {
  slug: string;
  locale: AppLocale;
  ariaLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSelect(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    setLocaleCookie(getPublicClubLocaleCookieName(slug), nextLocale);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-[var(--club-border)] bg-[var(--club-surface-alt)] p-0.5",
        pending && "opacity-70",
        className
      )}
      role="group"
      aria-label={ariaLabel}
    >
      <Globe
        className="mx-1 h-3.5 w-3.5 shrink-0 text-[var(--club-fg-subtle)]"
        aria-hidden="true"
      />
      {APP_LOCALES.map((loc) => {
        const active = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => handleSelect(loc)}
            title={LOCALE_META[loc].label}
            aria-pressed={active}
            className={cn(
              "rounded-md px-1.5 py-1 text-[11px] font-bold tracking-wide transition-colors",
              active
                ? "shadow-xs"
                : "text-[var(--club-fg-muted)] hover:text-[var(--club-fg)]"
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
            {LOCALE_META[loc].shortLabel}
          </button>
        );
      })}
    </div>
  );
}

export function AdminClubLocaleSelector({
  locale,
  ariaLabel,
  className,
}: {
  locale: AppLocale;
  ariaLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = e.target.value as AppLocale;
    if (nextLocale === locale) return;
    setLocaleCookie(ADMIN_LOCALE_COOKIE, nextLocale);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1 text-xs shadow-2xs",
        pending && "opacity-70",
        className
      )}
    >
      <Globe className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <select
        value={locale}
        onChange={handleChange}
        aria-label={ariaLabel}
        className="cursor-pointer bg-transparent pr-1 text-xs font-medium text-foreground focus:outline-none"
      >
        {APP_LOCALES.map((loc) => (
          <option key={loc} value={loc} className="bg-background text-foreground">
            {LOCALE_META[loc].shortLabel} · {LOCALE_META[loc].label}
          </option>
        ))}
      </select>
    </div>
  );
}
