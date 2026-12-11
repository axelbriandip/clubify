import { Suspense } from "react";
import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LocaleSwitcher } from "@/components/landing/locale-currency-switcher";
import {
  PlatformLogo,
  PlatformThemeProvider,
  PlatformThemeToggle,
} from "@/components/platform/platform-theme";
import { getLoginCopy, type AppLocale } from "@/lib/i18n";
import { LEGAL_UI_COPY } from "@/lib/i18n/legal";
import { getLandingPreferences } from "@/lib/i18n/server-prefs";
import {
  buildPlatformMailtoUrl,
  buildPlatformWhatsAppUrl,
  getPlatformSettings,
} from "@/lib/platform-settings";
import { LoginForm } from "./login-form";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-landing-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-landing-sans",
});

export const metadata: Metadata = {
  title: "Grex Club — Access",
  description: "Access your sports club dashboard on Grex Club.",
};

async function LoginContent({
  searchParams,
  locale,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
  locale: AppLocale;
}) {
  const { next, error } = await searchParams;
  const copy = getLoginCopy(locale);
  const legalUi = LEGAL_UI_COPY[locale];
  const errorMap: Record<string, string> = {
    disabled: copy.errors.inactive,
    no_profile: copy.errors.noProfile,
    confirm_failed:
      locale === "en"
        ? "The confirmation link expired or was already used. If your account is already confirmed, sign in normally."
        : "El enlace de confirmación venció o ya fue usado. Si ya confirmaste tu cuenta, iniciá sesión normalmente.",
  };
  return (
    <LoginForm
      next={next}
      initialError={error ? errorMap[error] : undefined}
      locale={locale}
    />
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; lang?: string }>;
}) {
  const [params, settings] = await Promise.all([
    searchParams,
    getPlatformSettings(),
  ]);
  const { locale } = await getLandingPreferences(params);
  const copy = getLoginCopy(locale);
  const legalUi = LEGAL_UI_COPY[locale];

  const helpMessage =
    locale === "en"
      ? "Hi! I need help signing in to my club's Grex Club dashboard."
      : "Hola! Necesito ayuda para ingresar al panel de mi club en Grex Club.";
  const waHref = buildPlatformWhatsAppUrl(settings.sales_whatsapp, helpMessage);
  const mailHref = buildPlatformMailtoUrl(
    settings.sales_email,
    "Grex Club — Access Help",
    helpMessage
  );

  return (
    <PlatformThemeProvider
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} font-landing-sans login-root grid min-h-screen bg-[var(--plat-bg)] text-[var(--plat-fg)] lg:grid-cols-2`}
    >
      {/* Panel izquierdo institucional (desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#192484] via-[#151F75] to-[#111960] p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 18%, rgba(66, 96, 230, 0.36), transparent 52%), radial-gradient(circle at 85% 85%, rgba(143, 168, 255, 0.16), transparent 48%)",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <BrandLogo variant="white" layout="stacked" className="h-12 w-auto" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="font-landing-display text-4xl leading-none font-extrabold text-white uppercase xl:text-5xl">
            {copy.heroTitleStart}
            <span className="text-[#93B4FF]">{copy.heroTitleAccent}</span>
          </h1>
          <p className="text-sm leading-relaxed text-blue-100/90">
            {copy.heroSubtitle}
          </p>
          <ul className="space-y-3 text-sm text-white/90">
            {copy.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#93B4FF]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-blue-100/75">
          {copy.trustFooter}
        </p>
      </div>

      {/* Columna derecha: Formulario */}
      <div className="flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-[var(--plat-fg-muted)] transition-colors hover:text-[var(--plat-fg)]"
          >
            <ArrowLeft className="size-4" />
            {copy.backToHome}
          </Link>

          <div className="flex items-center gap-1.5">
            <LocaleSwitcher locale={locale} compact />
            <PlatformThemeToggle
              lightLabel={copy.switchToLight}
              darkLabel={copy.switchToDark}
            />
            <Link href="/" className="lg:hidden" aria-label="Grex Club">
              <PlatformLogo layout="full" className="h-7 w-auto" />
            </Link>
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 shadow-sm sm:p-8">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--plat-fg)]">
                {copy.cardTitle}
              </h2>
              <p className="text-sm text-[var(--plat-fg-muted)]">{copy.cardSubtitle}</p>
            </div>

            <Suspense fallback={null}>
              <LoginContent searchParams={searchParams} locale={locale} />
            </Suspense>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md space-y-2 text-center text-xs text-[var(--plat-fg-muted)]">
          <p>{copy.newClubPrefix}</p>
          {(waHref || mailHref) && (
            <div className="flex flex-wrap items-center justify-center gap-4">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--plat-accent-ink)] hover:underline"
                >
                  <MessageCircle className="size-3.5" />
                  WhatsApp
                </a>
              )}
              {mailHref && (
                <a
                  href={mailHref}
                  className="inline-flex items-center gap-1 font-medium text-[var(--plat-fg)] hover:underline"
                >
                  <Mail className="size-3.5" />
                  {settings.sales_email}
                </a>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-[11px] text-[var(--plat-fg-subtle)]">
            <Link href="/terminos" className="hover:text-[var(--plat-fg)] hover:underline">
              {legalUi.termsLink}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacidad" className="hover:text-[var(--plat-fg)] hover:underline">
              {legalUi.privacyLink}
            </Link>
          </div>
        </div>
      </div>
    </PlatformThemeProvider>
  );
}
