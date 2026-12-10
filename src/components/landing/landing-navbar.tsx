"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import { LocaleSwitcher } from "@/components/landing/locale-currency-switcher";
import {
  PlatformLogo,
  PlatformThemeToggle,
} from "@/components/platform/platform-theme";
import { TrackedCtaLink } from "@/components/platform/tracked-cta-link";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getLandingCopy, type AppLocale } from "@/lib/i18n";

export function LandingNavbar({
  panelHref,
  demoCtaHref,
  demoCtaExternal,
  locale,
}: {
  panelHref: string | null;
  demoCtaHref: string;
  demoCtaExternal: boolean;
  locale: AppLocale;
}) {
  const [open, setOpen] = useState(false);
  const copy = getLandingCopy(locale);

  const navLinks = [
    { href: "#como-funciona", label: copy.nav.howItWorks },
    { href: "#beneficios", label: copy.nav.benefits },
    { href: "#planes", label: copy.nav.plans },
    { href: "#preguntas", label: copy.nav.faq },
  ];

  const authHref = panelHref ?? "/login";
  const authLabel = panelHref ? copy.nav.panel : copy.nav.access;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--plat-border)] bg-[var(--plat-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center transition-opacity hover:opacity-90"
          aria-label="Grex Club"
        >
          <PlatformLogo layout="isotype" className="h-5 w-auto sm:hidden" />
          <PlatformLogo layout="full" className="hidden h-[22px] w-auto sm:block" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--plat-fg-muted)] transition-colors hover:text-[var(--plat-fg)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitcher locale={locale} compact />
          <PlatformThemeToggle
            lightLabel={copy.nav.switchToLight}
            darkLabel={copy.nav.switchToDark}
          />

          <Link
            href={authHref}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-3.5 text-sm font-medium text-[var(--plat-fg)] transition-colors hover:bg-[var(--plat-surface-alt)]"
          >
            {authLabel}
          </Link>

          <TrackedCtaLink
            href={demoCtaHref}
            target={demoCtaExternal ? "_blank" : undefined}
            rel={demoCtaExternal ? "noopener noreferrer" : undefined}
            eventName="landing_demo_cta_click"
            eventParams={{ location: "navbar", locale }}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[var(--plat-accent)] px-4 text-sm font-semibold text-[var(--plat-accent-fg)] shadow-xs transition-colors hover:bg-[var(--plat-accent-hover)]"
          >
            {copy.nav.requestDemo}
            <ArrowRight className="size-3.5" />
          </TrackedCtaLink>
        </div>

        {/* Menú móvil */}
        <div className="flex items-center gap-1.5 md:hidden">
          <TrackedCtaLink
            href={demoCtaHref}
            target={demoCtaExternal ? "_blank" : undefined}
            rel={demoCtaExternal ? "noopener noreferrer" : undefined}
            eventName="landing_demo_cta_click"
            eventParams={{ location: "navbar_mobile", locale }}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--plat-accent)] px-2.5 text-xs font-semibold text-[var(--plat-accent-fg)] shadow-xs transition-colors hover:bg-[var(--plat-accent-hover)]"
          >
            {copy.nav.requestDemo}
          </TrackedCtaLink>
          <PlatformThemeToggle
            lightLabel={copy.nav.switchToLight}
            darkLabel={copy.nav.switchToDark}
          />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-9 border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg)] hover:bg-[var(--plat-surface-alt)]"
                  aria-label={copy.nav.openMenu}
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-72 border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg)]"
            >
              <SheetHeader>
                <SheetTitle className="flex items-center text-left">
                  <PlatformLogo layout="full" className="h-5 w-auto" />
                </SheetTitle>
                <SheetDescription className="text-left text-[var(--plat-fg-muted)]">
                  {copy.hero.eyebrow}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex items-center justify-between border-b border-[var(--plat-border)] pb-4">
                <span className="text-xs font-medium text-[var(--plat-fg-muted)]">
                  {copy.nav.localeLabel}
                </span>
                <LocaleSwitcher locale={locale} compact />
              </div>

              <nav className="mt-4 flex flex-col gap-1">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[var(--plat-fg-muted)] hover:bg-[var(--plat-surface-alt)] hover:text-[var(--plat-fg)]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--plat-border)] pt-5">
                <Link
                  href={authHref}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-4 text-sm font-medium text-[var(--plat-fg)] hover:bg-[var(--plat-surface-alt)]"
                >
                  {authLabel}
                </Link>
                <TrackedCtaLink
                  href={demoCtaHref}
                  target={demoCtaExternal ? "_blank" : undefined}
                  rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                  eventName="landing_demo_cta_click"
                  eventParams={{ location: "navbar_sheet", locale }}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[var(--plat-accent)] px-4 text-sm font-semibold text-[var(--plat-accent-fg)] transition-colors hover:bg-[var(--plat-accent-hover)]"
                >
                  {copy.nav.requestDemo}
                  <ArrowRight className="size-4" />
                </TrackedCtaLink>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
