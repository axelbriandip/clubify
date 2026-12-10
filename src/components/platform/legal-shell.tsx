import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LocaleSwitcher } from "@/components/landing/locale-currency-switcher";
import {
  PlatformLogo,
  PlatformThemeProvider,
  PlatformThemeToggle,
} from "@/components/platform/platform-theme";
import { LEGAL_UI_COPY, type LegalDocumentCopy } from "@/lib/i18n/legal";
import type { AppLocale } from "@/lib/i18n/types";
import {
  buildPlatformMailtoUrl,
  buildPlatformWhatsAppUrl,
  type PlatformSettings,
} from "@/lib/platform-settings";

export function LegalPageShell({
  locale,
  doc,
  currentPath,
  settings,
}: {
  locale: AppLocale;
  doc: LegalDocumentCopy;
  currentPath: "/terminos" | "/privacidad";
  settings: PlatformSettings;
}) {
  const ui = LEGAL_UI_COPY[locale];
  const waHref = buildPlatformWhatsAppUrl(settings.sales_whatsapp);
  const mailHref = buildPlatformMailtoUrl(
    settings.sales_email,
    `${doc.title} — Grex Club`
  );
  const otherHref = currentPath === "/terminos" ? "/privacidad" : "/terminos";
  const otherLabel =
    currentPath === "/terminos"
      ? ui.crossLinkLabelPrivacy
      : ui.crossLinkLabelTerms;

  return (
    <PlatformThemeProvider className="flex min-h-screen flex-col bg-[var(--plat-bg)] text-[var(--plat-fg)]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--plat-border)] bg-[var(--plat-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-90"
            aria-label="Grex Club"
          >
            <PlatformLogo layout="isotype" className="h-5 w-auto sm:hidden" />
            <PlatformLogo layout="full" className="hidden h-[22px] w-auto sm:block" />
          </Link>

          <div className="flex items-center gap-2">
            <LocaleSwitcher locale={locale} compact />
            <PlatformThemeToggle
              lightLabel={ui.switchToLight}
              darkLabel={ui.switchToDark}
            />
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-3 text-xs font-semibold text-[var(--plat-fg)] transition-colors hover:bg-[var(--plat-surface-alt)] sm:text-sm"
            >
              <ArrowLeft className="size-3.5 text-[var(--plat-accent-ink)]" />
              <span className="hidden sm:inline">{ui.backToHome}</span>
              <span className="sm:hidden">Inicio</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Contenido legal */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-4 border-b border-[var(--plat-border)] pb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-xs font-semibold tracking-wide text-[var(--plat-accent-ink)] uppercase">
            {doc.eyebrow}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
            {doc.title}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
            {doc.subtitle}
          </p>
          <p className="text-xs font-medium text-[var(--plat-fg-subtle)]">
            {doc.updatedLabel}: {doc.updatedDate}
          </p>
        </div>

        <article className="mt-8 space-y-8">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="text-lg font-bold text-[var(--plat-fg)] sm:text-xl">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p
                  key={p}
                  className="text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-[15px]"
                >
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-[15px]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Contacto oficial dinámico */}
          <section className="rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-5 sm:p-6">
            <h2 className="text-base font-bold text-[var(--plat-fg)] sm:text-lg">
              {doc.contactTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
              {doc.contactBody}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {mailHref && (
                <a
                  href={mailHref}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-3.5 py-2 text-xs font-semibold text-[var(--plat-fg)] transition-colors hover:border-[var(--plat-accent-border)] sm:text-sm"
                >
                  <Mail className="size-4 text-[var(--plat-accent-ink)]" />
                  {settings.sales_email}
                </a>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--plat-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--plat-accent-fg)] transition-colors hover:bg-[var(--plat-accent-hover)] sm:text-sm"
                >
                  <MessageCircle className="size-4" />
                  {ui.whatsappLabel}
                </a>
              )}
              {!mailHref && !waHref && (
                <p className="text-xs text-[var(--plat-fg-subtle)]">
                  {ui.noContactFallback}
                </p>
              )}
            </div>
          </section>
        </article>

        {/* Link cruzado */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--plat-border)] pt-6 text-sm">
          <Link
            href={otherHref}
            className="font-semibold text-[var(--plat-accent-ink)] hover:underline"
          >
            {otherLabel} →
          </Link>
          <Link
            href="/"
            className="text-[var(--plat-fg-muted)] hover:text-[var(--plat-fg)] hover:underline"
          >
            {ui.backToHome}
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-[#0D0D0D] py-7 text-zinc-400">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <Link href="/" aria-label="Grex Club">
            <BrandLogo variant="white" layout="full" className="h-6 w-auto" />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/terminos"
              className={
                currentPath === "/terminos"
                  ? "font-semibold text-[#6B85FF]"
                  : "hover:text-white"
              }
            >
              {ui.termsLink}
            </Link>
            <Link
              href="/privacidad"
              className={
                currentPath === "/privacidad"
                  ? "font-semibold text-[#6B85FF]"
                  : "hover:text-white"
              }
            >
              {ui.privacyLink}
            </Link>
            <Link href="/login" className="hover:text-white">
              {ui.panelAccess}
            </Link>
          </div>
        </div>
      </footer>
    </PlatformThemeProvider>
  );
}
