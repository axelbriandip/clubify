"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import {
  APP_CURRENCIES,
  APP_LOCALES,
  LOCALE_META,
  type AppCurrency,
  type AppLocale,
} from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const LOCALE_COOKIE = "grex_locale";
const CURRENCY_COOKIE = "grex_currency";

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

export function LocaleSwitcher({
  locale,
  compact = false,
  className,
}: {
  locale: AppLocale;
  compact?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSelect(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    setCookie(LOCALE_COOKIE, nextLocale);
    setCookie(CURRENCY_COOKIE, LOCALE_META[nextLocale].defaultCurrency);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-[var(--plat-border,#E4E4E7)] bg-[var(--plat-surface-alt,#F4F4F5)] p-0.5",
        pending && "opacity-70",
        className
      )}
      role="group"
      aria-label="Language"
    >
      {!compact && (
        <Globe className="mx-1.5 size-3.5 shrink-0 text-[var(--plat-fg-subtle,#64748B)]" aria-hidden="true" />
      )}
      {APP_LOCALES.map((loc) => {
        const active = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => handleSelect(loc)}
            className={cn(
              "rounded-md px-2 py-1 text-[11px] font-semibold tracking-wide transition-colors",
              active
                ? "bg-[var(--plat-accent,#059669)] text-[var(--plat-accent-fg,#FFFFFF)] shadow-xs"
                : "text-[var(--plat-fg-muted,#52525B)] hover:text-[var(--plat-fg,#09090B)]"
            )}
            title={LOCALE_META[loc].label}
            aria-pressed={active}
          >
            {LOCALE_META[loc].shortLabel}
          </button>
        );
      })}
    </div>
  );
}

export function CurrencySwitcher({
  currency,
  className,
}: {
  currency: AppCurrency;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSelect(nextCurrency: AppCurrency) {
    if (nextCurrency === currency) return;
    setCookie(CURRENCY_COOKIE, nextCurrency);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-[var(--plat-border,#E4E4E7)] bg-[var(--plat-surface-alt,#F4F4F5)] p-0.5",
        pending && "opacity-70",
        className
      )}
      role="group"
      aria-label="Currency"
    >
      {APP_CURRENCIES.map((curr) => {
        const active = curr === currency;
        return (
          <button
            key={curr}
            type="button"
            onClick={() => handleSelect(curr)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
              active
                ? "bg-[var(--plat-accent,#059669)] text-[var(--plat-accent-fg,#FFFFFF)] shadow-xs"
                : "text-[var(--plat-fg-muted,#52525B)] hover:text-[var(--plat-fg,#09090B)]"
            )}
            aria-pressed={active}
          >
            {curr}
          </button>
        );
      })}
    </div>
  );
}
