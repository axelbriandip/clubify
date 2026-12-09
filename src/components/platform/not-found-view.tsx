"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LogIn } from "lucide-react";
import {
  PlatformLogo,
  PlatformThemeProvider,
  PlatformThemeToggle,
} from "@/components/platform/platform-theme";
import { LEGAL_UI_COPY } from "@/lib/i18n/legal";
import { DEFAULT_LOCALE, isAppLocale, type AppLocale } from "@/lib/i18n/types";

function readLocaleCookieClient(): AppLocale | null {
  try {
    const match = document.cookie.match(/(?:^|;\s*)grex_locale=([^;]+)/);
    if (!match) return null;
    const decoded = decodeURIComponent(match[1]);
    return isAppLocale(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export function NotFoundView({
  initialLocale = DEFAULT_LOCALE,
}: {
  initialLocale?: AppLocale;
}) {
  const [locale, setLocale] = useState<AppLocale>(initialLocale);

  useEffect(() => {
    const fromCookie = readLocaleCookieClient();
    if (fromCookie) setLocale(fromCookie);
  }, []);

  const ui = LEGAL_UI_COPY[locale];
  const copy = ui.notFound;

  return (
    <PlatformThemeProvider className="flex min-h-screen flex-col bg-[var(--plat-bg)] text-[var(--plat-fg)]">
      <header className="border-b border-[var(--plat-border)] bg-[var(--plat-surface)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="Grex Club">
            <PlatformLogo layout="isotype" className="h-7 w-auto sm:hidden" />
            <PlatformLogo layout="full" className="hidden h-7 w-auto sm:block" />
          </Link>
          <PlatformThemeToggle
            lightLabel={ui.switchToLight}
            darkLabel={ui.switchToDark}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <span className="inline-flex items-center rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-xs font-semibold tracking-wider text-[var(--plat-accent-ink)] uppercase">
          {copy.badge}
        </span>

        <p className="mt-5 text-7xl font-extrabold tracking-tighter text-[var(--plat-fg)] tabular-nums sm:text-8xl">
          4<span className="text-[var(--plat-accent-ink)]">0</span>4
        </p>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-3xl">
          {copy.title}
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
          {copy.description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--plat-accent)] px-5 text-sm font-semibold text-[var(--plat-accent-fg)] shadow-xs transition-colors hover:bg-[var(--plat-accent-hover)]"
          >
            <ArrowLeft className="size-4" />
            {copy.homeCta}
          </Link>

          <Link
            href="/login"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface)] px-5 text-sm font-semibold text-[var(--plat-fg)] transition-colors hover:bg-[var(--plat-surface-alt)]"
          >
            <LogIn className="size-4 text-[var(--plat-accent-ink)]" />
            {copy.loginCta}
          </Link>
        </div>
      </main>
    </PlatformThemeProvider>
  );
}
