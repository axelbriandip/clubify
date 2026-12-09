import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Check,
  CheckCheck,
  ChevronDown,
  ExternalLink,
  Landmark,
  Mail,
  MessageCircle,
  Palette,
  Share2,
  ShieldCheck,
  Smartphone,
  UsersRound,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HeroIdentityShowcase } from "@/components/landing/hero-identity-showcase";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { PricingSection } from "@/components/landing/pricing-section";
import { PlatformThemeProvider } from "@/components/platform/platform-theme";
import { TrackedCtaLink } from "@/components/platform/tracked-cta-link";
import {
  getLandingCopy,
  type AppCurrency,
  type AppLocale,
} from "@/lib/i18n";
import { LEGAL_UI_COPY } from "@/lib/i18n/legal";
import {
  buildPlatformMailtoUrl,
  buildPlatformWhatsAppUrl,
  type DemoClubPreview,
  type PlatformSettings,
} from "@/lib/platform-settings";

function StepIcon({ index }: { index: number }) {
  if (index === 0) return <Palette className="size-4" aria-hidden="true" />;
  if (index === 1) return <Smartphone className="size-4" aria-hidden="true" />;
  return <Share2 className="size-4" aria-hidden="true" />;
}

function FoundationIcon({ id }: { id: "history" | "members" | "fast" }) {
  if (id === "history") {
    return <Landmark className="size-5" aria-hidden="true" />;
  }
  if (id === "members") {
    return <UsersRound className="size-5" aria-hidden="true" />;
  }
  return <ShieldCheck className="size-5" aria-hidden="true" />;
}

function MiniSportCover({ className = "h-20" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-800 to-zinc-900 ${className}`}
    >
      <svg
        viewBox="0 0 240 100"
        className="absolute inset-0 h-full w-full opacity-30"
        fill="none"
        aria-hidden="true"
      >
        <rect x="8" y="8" width="224" height="84" rx="4" stroke="white" strokeWidth="1.5" />
        <line x1="120" y1="8" x2="120" y2="92" stroke="white" strokeWidth="1.5" />
        <circle cx="120" cy="50" r="18" stroke="white" strokeWidth="1.5" />
        <rect x="8" y="28" width="24" height="44" stroke="white" strokeWidth="1.5" />
        <rect x="208" y="28" width="24" height="44" stroke="white" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function MiniCrest({
  initials,
  accent,
}: {
  initials: string;
  accent: "emerald" | "zinc";
}) {
  const fill = accent === "emerald" ? "#059669" : "#52525b";
  return (
    <svg
      viewBox="0 0 32 36"
      className="size-7 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 2L29 6.5V16.5C29 24.5 23.4 30.8 16 34C8.6 30.8 3 24.5 3 16.5V6.5L16 2Z"
        fill={fill}
        stroke="white"
        strokeWidth="1.5"
      />
      <text
        x="16"
        y="21"
        textAnchor="middle"
        fill="white"
        fontSize="10"
        fontWeight="800"
        fontFamily="sans-serif"
      >
        {initials}
      </text>
    </svg>
  );
}

function PlayerPortrait({
  index,
  isPro,
}: {
  index: number;
  isPro?: boolean;
}) {
  const isKeeper = index === 0;
  const bgClass = isKeeper
    ? "bg-amber-500/15 ring-1 ring-amber-500/25"
    : isPro
      ? "bg-emerald-500/15 ring-1 ring-emerald-500/30"
      : "bg-zinc-500/10 ring-1 ring-zinc-500/20";
  const jerseyFill = isKeeper
    ? "#D97706"
    : isPro
      ? "#059669"
      : "#3F3F46";
  const stripeFill = isKeeper
    ? "#FEF3C7"
    : isPro
      ? "#A7F3D0"
      : "#10B981";

  return (
    <div
      className={`flex size-11 shrink-0 items-end justify-center overflow-hidden rounded-full ${bgClass}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="size-10"
        fill="none"
        aria-hidden="true"
      >
        {/* Cabello / cabeza estilizada */}
        <circle cx="20" cy="14" r="5.5" fill="#71717A" />
        <path
          d="M14.5 13c.5-3.2 2.7-4.8 5.5-4.8s5 1.6 5.5 4.8c-1.4-1.2-3.2-1.8-5.5-1.8s-4.1.6-5.5 1.8z"
          fill="#27272A"
        />
        {/* Camiseta deportiva */}
        <path
          d="M7 39c1-7.5 5.2-11.5 13-11.5S32 31.5 33 39H7z"
          fill={jerseyFill}
        />
        {/* Cuello en V y detalles de camiseta */}
        <path d="M16.2 27.6L20 32l3.8-4.4" stroke={stripeFill} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13 30.5v8.5M27 30.5v8.5" stroke={stripeFill} strokeWidth="1.4" strokeOpacity="0.6" />
      </svg>
    </div>
  );
}

function MinimalSponsorMark({ index }: { index: number }) {
  switch (index % 4) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" className="size-5 text-[var(--plat-fg)]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M8 12h8M12 8v8" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" className="size-5 text-[var(--plat-fg)]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" className="size-5 text-[var(--plat-fg)]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 17l6-10 4 6 3-4 3 8H4z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="size-5 text-[var(--plat-fg)]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polygon points="12 3 21 9 17 20 7 20 3 9 12 3" />
        </svg>
      );
  }
}

export function ClubifyLanding({
  settings,
  demoClub,
  panelHref,
  locale,
  currency,
  fontClassName,
}: {
  settings: PlatformSettings;
  demoClub: DemoClubPreview | null;
  panelHref: string | null;
  locale: AppLocale;
  currency: AppCurrency;
  fontClassName: string;
}) {
  const copy = getLandingCopy(locale);
  const legalUi = LEGAL_UI_COPY[locale];

  const primaryWaHref = buildPlatformWhatsAppUrl(
    settings.sales_whatsapp,
    copy.whatsappMessages.heroDemo
  );
  const primaryMailHref = buildPlatformMailtoUrl(
    settings.sales_email,
    copy.whatsappMessages.emailSubject,
    copy.whatsappMessages.emailBody
  );
  const demoCtaHref = primaryWaHref ?? primaryMailHref ?? "#planes";
  const demoCtaExternal = Boolean(primaryWaHref);

  const trialTrustItem =
    settings.trial_days === 0
      ? copy.hero.whatsappSupportFallback
      : `${settings.trial_days ?? 15} ${copy.hero.trialDaysSuffix}`;
  const heroTrustItems = [...copy.hero.trustItems, trialTrustItem];

  return (
    <PlatformThemeProvider
      className={`${fontClassName} landing-root font-sans min-h-screen overflow-x-clip bg-[var(--plat-bg)] text-[var(--plat-fg)]`}
    >
      {/* 1. NAVBAR */}
      <LandingNavbar
        panelHref={panelHref}
        demoCtaHref={demoCtaHref}
        demoCtaExternal={demoCtaExternal}
        locale={locale}
      />

      {/* 2. HERO SECTION (12 cols asimétrica) */}
      <section className="py-12 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
          {/* Izquierda: 6 cols */}
          <div className="space-y-6 lg:col-span-6">
            <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.hero.eyebrow}
            </p>

            <h1 className="text-4xl leading-[1.06] font-extrabold tracking-tight text-[var(--plat-fg)] sm:text-5xl lg:text-6xl">
              {copy.hero.titleStart}
              <span className="text-[var(--plat-accent-ink)]">
                {copy.hero.titleAccent}
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[var(--plat-fg-muted)] sm:text-lg">
              {copy.hero.subtitle}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <TrackedCtaLink
                href={demoCtaHref}
                target={demoCtaExternal ? "_blank" : undefined}
                rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                eventName="landing_demo_cta_click"
                eventParams={{ location: "hero", locale }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--plat-accent)] px-6 text-sm font-semibold text-[var(--plat-accent-fg)] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[var(--plat-accent-hover)]"
              >
                {primaryWaHref ? (
                  <MessageCircle className="size-4" />
                ) : primaryMailHref ? (
                  <Mail className="size-4" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                {copy.hero.ctaPrimary}
              </TrackedCtaLink>

              {demoClub && (
                <TrackedCtaLink
                  href={`/${demoClub.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="landing_demo_club_click"
                  eventParams={{
                    location: "hero",
                    club_slug: demoClub.slug,
                    locale,
                  }}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface)] px-5 text-sm font-semibold text-[var(--plat-fg)] transition-colors hover:bg-[var(--plat-surface-alt)]"
                >
                  {copy.hero.ctaDemo}
                  <ExternalLink className="size-4 text-[var(--plat-accent-ink)]" />
                </TrackedCtaLink>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--plat-fg-muted)]">
              {heroTrustItems.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check
                    className="size-3.5 shrink-0 text-[var(--plat-accent-ink)]"
                    aria-hidden="true"
                  />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Derecha: 6 cols Showcase Interactivo */}
          <div className="lg:col-span-6">
            <HeroIdentityShowcase
              hero={copy.hero}
              players={copy.benefits.squads.players}
            />
          </div>
        </div>
      </section>

      {/* 3. ANTES VS. AHORA */}
      <section className="border-y border-[var(--plat-border)] bg-[var(--plat-surface-alt)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.beforeAfter.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
              {copy.beforeAfter.title}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
              {copy.beforeAfter.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
            {/* Hoy */}
            <div className="flex flex-col rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)]/70 p-6 sm:p-8">
              <span className="inline-block w-fit rounded-full border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-3 py-1 text-[11px] font-semibold tracking-wide text-[var(--plat-fg-muted)] uppercase">
                {copy.beforeAfter.beforeBadge}
              </span>
              <ul className="mt-6 space-y-4 text-sm text-[var(--plat-fg-muted)]">
                {copy.beforeAfter.beforePoints.map((point) => (
                  <li key={point.lead} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-zinc-200/80 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                      <X className="size-3.5" />
                    </span>
                    <span className="leading-relaxed">
                      <strong className="font-semibold text-[var(--plat-fg)]">
                        {point.lead}
                      </strong>{" "}
                      {point.body}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Con Grex Club */}
            <div className="flex flex-col rounded-2xl border border-[var(--plat-accent-border)] border-t-2 border-t-emerald-500 bg-[var(--plat-surface)] p-6 shadow-sm sm:p-8">
              <span className="inline-block w-fit rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-[11px] font-semibold tracking-wide text-[var(--plat-accent-ink)] uppercase">
                {copy.beforeAfter.afterBadge}
              </span>
              <ul className="mt-6 space-y-4 text-sm text-[var(--plat-fg)]">
                {copy.beforeAfter.afterPoints.map((point) => (
                  <li key={point.lead} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--plat-accent-soft)] text-[var(--plat-accent-ink)]">
                      <Check className="size-3.5" />
                    </span>
                    <span className="leading-relaxed">
                      <strong className="font-semibold">{point.lead}</strong>{" "}
                      {point.body}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CÓMO FUNCIONA (Stepper conectado + Flujo Celular -> WhatsApp) */}
      <section id="como-funciona" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.howItWorks.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
              {copy.howItWorks.title}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
              {copy.howItWorks.subtitle}
            </p>
          </div>

          {/* Stepper conectado con íconos */}
          <div className="relative mt-12 grid gap-6 md:grid-cols-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-11 right-20 left-20 hidden h-0.5 bg-gradient-to-r from-emerald-500/30 via-[var(--plat-border)] to-emerald-500/30 md:block"
            />
            {copy.howItWorks.steps.map((step, idx) => (
              <div
                key={step.number}
                className="relative rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 shadow-2xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] text-[var(--plat-accent-ink)]">
                    <StepIcon index={idx} />
                  </span>
                  <span className="rounded-md bg-[var(--plat-surface-alt)] px-2 py-0.5 text-[11px] font-extrabold tracking-wider text-[var(--plat-fg-muted)] tabular-nums">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[var(--plat-fg)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Flujo demostrativo: Celular -> Burbuja WhatsApp */}
          <div className="mt-10 grid items-center gap-5 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] p-5 sm:p-8 lg:grid-cols-11">
            {/* Izquierda: Subís la noticia desde el celu (formulario simple) */}
            <div className="flex flex-col items-center lg:col-span-5">
              <p className="mb-3 text-[11px] font-semibold tracking-wider text-[var(--plat-fg-subtle)] uppercase">
                {copy.howItWorks.dual.panelLabel}
              </p>
              <div className="w-full max-w-[300px] rounded-[1.75rem] border-[3px] border-zinc-800 bg-[var(--plat-surface)] p-3.5 shadow-md dark:border-zinc-700">
                <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <div className="rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-3">
                  <div className="flex items-center justify-between border-b border-[var(--plat-border)] pb-2">
                    <span className="text-xs font-bold text-[var(--plat-fg)]">
                      {copy.howItWorks.dual.panelHeaderTitle}
                    </span>
                    <span className="size-2 rounded-full bg-emerald-500" />
                  </div>

                  <div className="mt-2.5 space-y-2.5">
                    <div>
                      <p className="text-[10px] font-semibold text-[var(--plat-fg-subtle)]">
                        {copy.howItWorks.dual.panelCategoryLabel}
                      </p>
                      <div className="mt-1 flex items-center justify-between rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--plat-fg)]">
                        <span>{copy.howItWorks.dual.panelCategory}</span>
                        <ChevronDown className="size-3.5 text-[var(--plat-fg-subtle)]" aria-hidden="true" />
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold text-[var(--plat-fg-subtle)]">
                        {copy.howItWorks.dual.panelTitleLabel}
                      </p>
                      <div className="mt-1 rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-2.5 py-1.5 text-[11px] leading-snug font-semibold text-[var(--plat-fg)]">
                        {copy.howItWorks.dual.panelTitleValue}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold text-[var(--plat-fg-subtle)]">
                        {copy.howItWorks.dual.panelPhotoLabel}
                      </p>
                      <div className="mt-1 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5">
                        <MiniSportCover className="h-6 w-9 shrink-0 rounded" />
                        <span className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          <Check className="size-3 shrink-0" aria-hidden="true" />
                          {copy.howItWorks.dual.panelPhotoStatus}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1">
                      <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--plat-accent)] px-3 py-2 text-[11px] font-bold text-[var(--plat-accent-fg)] shadow-2xs">
                        <Check className="size-3.5" aria-hidden="true" />
                        {copy.howItWorks.dual.panelPublishBtn}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Conector central */}
            <div className="flex items-center justify-center lg:col-span-1">
              <span className="flex size-10 items-center justify-center rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-surface)] text-[var(--plat-accent-ink)] shadow-sm">
                <ArrowRight className="hidden size-4 lg:block" aria-hidden="true" />
                <ArrowDown className="size-4 lg:hidden" aria-hidden="true" />
              </span>
            </div>

            {/* Derecha: Así llega a los grupos de WhatsApp */}
            <div className="flex flex-col items-center lg:col-span-5">
              <p className="mb-3 text-[11px] font-semibold tracking-wider text-[var(--plat-fg-subtle)] uppercase">
                {copy.howItWorks.dual.webLabel}
              </p>
              <div className="w-full max-w-[330px] rounded-2xl border border-emerald-500/25 bg-[#E7F8EE] p-3.5 shadow-sm dark:border-emerald-500/30 dark:bg-[#0D2B1F]">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold text-emerald-900/75 dark:text-emerald-200/80">
                  <span>{copy.howItWorks.dual.chatGroupTitle}</span>
                  <span>WhatsApp</span>
                </div>
                <div className="overflow-hidden rounded-xl border border-emerald-600/15 bg-white shadow-2xs dark:border-white/10 dark:bg-zinc-900">
                  <div className="relative">
                    <MiniSportCover className="h-24" />
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 backdrop-blur-xs">
                      <MiniCrest initials="CAC" accent="emerald" />
                      <span className="text-[10px] font-bold text-white">
                        {copy.howItWorks.dual.chatDomain}
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-xs leading-snug font-bold text-zinc-900 dark:text-zinc-50">
                      {copy.howItWorks.dual.chatLinkTitle}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                      {copy.howItWorks.dual.chatLinkSubtitle}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex items-end justify-between gap-2 px-1">
                  <p className="text-xs font-medium text-emerald-950 dark:text-emerald-50">
                    {copy.howItWorks.dual.chatMessage}
                  </p>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-emerald-800/80 dark:text-emerald-300/80">
                    {copy.howItWorks.dual.chatTime}
                    <CheckCheck className="size-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BENEFICIOS EN BENTO GRID */}
      <section
        id="beneficios"
        className="border-y border-[var(--plat-border)] bg-[var(--plat-surface-alt)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.benefits.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
              {copy.benefits.title}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
              {copy.benefits.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Tarjeta 1 (col-span-2) — El lugar que se merecen tus jugadores */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 md:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-lg space-y-1.5">
                  <h3 className="text-lg font-bold text-[var(--plat-fg)]">
                    {copy.benefits.squads.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                    {copy.benefits.squads.description}
                  </p>
                </div>
                <span className="rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--plat-accent-ink)]">
                  {copy.benefits.squads.proBadge}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {copy.benefits.squads.tabs.map((tab, idx) => (
                  <span
                    key={tab}
                    className={
                      idx === 0
                        ? "rounded-lg bg-[var(--plat-fg)] px-3 py-1 text-xs font-semibold text-[var(--plat-bg)]"
                        : "rounded-lg border border-[var(--plat-border)] bg-[var(--plat-bg)] px-3 py-1 text-xs font-medium text-[var(--plat-fg-muted)]"
                    }
                  >
                    {tab}
                  </span>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {copy.benefits.squads.players.map((player, idx) => (
                  <div
                    key={player.number}
                    className={
                      player.hasProProfile
                        ? "relative overflow-hidden rounded-xl border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)]/50 p-3.5"
                        : "relative overflow-hidden rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-3.5"
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 -bottom-2 text-5xl leading-none font-black tracking-tighter text-[var(--plat-fg)]/[0.06] tabular-nums select-none"
                    >
                      {player.number}
                    </span>
                    <div className="relative z-10 flex items-center gap-2.5">
                      <PlayerPortrait index={idx} isPro={player.hasProProfile} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[var(--plat-fg)]">
                          {player.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--plat-fg-subtle)]">
                          {player.position}
                        </p>
                      </div>
                    </div>
                    {player.hasProProfile && (
                      <span className="relative z-10 mt-2.5 inline-block rounded-md border border-[var(--plat-accent-border)] bg-[var(--plat-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--plat-accent-ink)]">
                        {copy.benefits.squads.proFeatureNote}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tarjeta 2 (col-span-1) — Noticias al instante y listas para WhatsApp */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 md:col-span-1">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[var(--plat-fg)]">
                  {copy.benefits.whatsapp.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {copy.benefits.whatsapp.description}
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)]">
                <div className="relative">
                  <MiniSportCover className="h-20" />
                  <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                    {copy.benefits.whatsapp.cardBadge}
                  </span>
                </div>
                <div className="space-y-2 p-3">
                  <p className="text-[10px] font-medium text-[var(--plat-fg-subtle)]">
                    {copy.benefits.whatsapp.cardDomain}
                  </p>
                  <p className="text-xs leading-snug font-bold text-[var(--plat-fg)]">
                    {copy.benefits.whatsapp.cardTitle}
                  </p>
                  <div className="pt-1">
                    <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-[11px] font-semibold text-white">
                      <MessageCircle className="size-3.5" aria-hidden="true" />
                      {copy.benefits.whatsapp.shareBtn}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tarjeta 3 (col-span-1) — Partidos y resultados en portada */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 md:col-span-1">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[var(--plat-fg)]">
                  {copy.benefits.matches.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {copy.benefits.matches.description}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-3.5">
                <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--plat-fg-subtle)] uppercase">
                  <span>{copy.benefits.matches.category}</span>
                  <span className="rounded bg-zinc-200 px-1.5 py-0.5 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {copy.benefits.matches.finalBadge}
                  </span>
                </div>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <MiniCrest initials="CAC" accent="emerald" />
                    <span className="truncate text-xs font-bold text-[var(--plat-fg)]">
                      {copy.benefits.matches.homeTeam}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-2.5 py-1 text-sm font-extrabold text-[var(--plat-fg)] tabular-nums">
                    2 - 0
                  </span>
                  <div className="flex min-w-0 items-center justify-end gap-2">
                    <span className="truncate text-xs font-bold text-[var(--plat-fg-muted)]">
                      {copy.benefits.matches.awayTeam}
                    </span>
                    <MiniCrest initials="DN" accent="zinc" />
                  </div>
                </div>
                <p className="mt-3.5 border-t border-[var(--plat-border)] pt-2 text-[11px] font-medium text-[var(--plat-accent-ink)]">
                  {copy.benefits.matches.nextFixture}
                </p>
              </div>
            </div>

            {/* Tarjeta 4 (col-span-2) — Financiá la web con tus sponsors (Carrusel infinito) */}
            <div className="flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 md:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-lg space-y-1.5">
                  <h3 className="text-lg font-bold text-[var(--plat-fg)]">
                    {copy.benefits.sponsors.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                    {copy.benefits.sponsors.description}
                  </p>
                </div>
                <span className="rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--plat-accent-ink)]">
                  {copy.benefits.sponsors.badge}
                </span>
              </div>

              <div className="sponsor-marquee-container relative overflow-hidden py-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[var(--plat-surface)] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--plat-surface)] to-transparent"
                />
                <div
                  className="sponsor-marquee-track gap-3"
                  style={{ "--marquee-duration": "24s" } as React.CSSProperties}
                >
                  {copy.benefits.sponsors.items.map((name, idx) => (
                    <div
                      key={`a-${name}`}
                      className="flex min-w-[148px] shrink-0 items-center gap-2.5 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] px-3.5 py-3"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--plat-surface)] ring-1 ring-[var(--plat-border)]">
                        <MinimalSponsorMark index={idx} />
                      </span>
                      <span className="text-xs font-semibold whitespace-nowrap text-[var(--plat-fg)]">
                        {name}
                      </span>
                    </div>
                  ))}
                  {copy.benefits.sponsors.items.map((name, idx) => (
                    <div
                      key={`b-${name}`}
                      aria-hidden="true"
                      className="sponsor-marquee-duplicate flex min-w-[148px] shrink-0 items-center gap-2.5 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] px-3.5 py-3"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--plat-surface)] ring-1 ring-[var(--plat-border)]">
                        <MinimalSponsorMark index={idx} />
                      </span>
                      <span className="text-xs font-semibold whitespace-nowrap text-[var(--plat-fg)]">
                        {name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Franja inferior: 3 tarjetas independientes */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {copy.benefits.foundation.cards.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] text-[var(--plat-accent-ink)]">
                    <FoundationIcon id={card.id} />
                  </span>
                  <h3 className="text-base font-bold text-[var(--plat-fg)]">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                    {card.body}
                  </p>
                </div>

                {card.ctaLabel && (
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--plat-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--plat-accent-fg)]">
                      <MessageCircle className="size-3.5" aria-hidden="true" />
                      {card.ctaLabel}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. COMPARATIVA DE PLANES */}
      <PricingSection
        copy={copy.pricing}
        whatsappMessages={copy.whatsappMessages}
        settings={settings}
        locale={locale}
        currency={currency}
      />

      {/* 7. PREGUNTAS FRECUENTES */}
      <section
        id="preguntas"
        className="border-y border-[var(--plat-border)] bg-[var(--plat-surface-alt)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.faq.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
              {copy.faq.title}
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[var(--plat-border)] rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] px-5 sm:px-7">
            {copy.faq.items.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-semibold text-[var(--plat-fg)] sm:text-base">
                  <span>{item.q}</span>
                  <ChevronDown className="size-4 shrink-0 text-[var(--plat-accent-ink)] transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BANNER DE CIERRE */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-white to-zinc-50 px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16 dark:border-emerald-500/20 dark:from-emerald-950/25 dark:via-zinc-900 dark:to-zinc-900">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -bottom-10 opacity-[0.06]"
            >
              <BrandLogo variant="color" layout="isotype" className="h-56 w-auto dark:hidden" />
              <BrandLogo variant="white" layout="isotype" className="hidden h-56 w-auto dark:block" />
            </div>

            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                {copy.finalCta.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                {copy.finalCta.subtitle}
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <TrackedCtaLink
                  href={demoCtaHref}
                  target={demoCtaExternal ? "_blank" : undefined}
                  rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                  eventName="landing_demo_cta_click"
                  eventParams={{ location: "final_cta", locale }}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-700 sm:w-auto"
                >
                  <MessageCircle className="size-4" />
                  {copy.finalCta.whatsappBtn}
                </TrackedCtaLink>

                {demoClub && (
                  <TrackedCtaLink
                    href={`/${demoClub.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="landing_demo_club_click"
                    eventParams={{
                      location: "final_cta",
                      club_slug: demoClub.slug,
                      locale,
                    }}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 sm:w-auto dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {copy.finalCta.demoBtn}
                    <ExternalLink className="size-4 text-emerald-600 dark:text-emerald-400" />
                  </TrackedCtaLink>
                )}
              </div>

              <p className="mt-5 text-xs text-zinc-600 dark:text-zinc-400">
                {copy.finalCta.loginPrefix}{" "}
                <Link
                  href={panelHref ?? "/login"}
                  className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  {panelHref ? copy.nav.panel : copy.finalCta.loginLink}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER INSTITUCIONAL */}
      <footer className="border-t border-zinc-800 bg-zinc-950 py-12 text-zinc-400">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 text-xs sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo variant="white" layout="full" className="h-7 w-auto" />
            <p className="font-semibold text-zinc-200">{copy.footer.tagline}</p>
            <p className="leading-relaxed text-zinc-400">
              {copy.footer.description}
            </p>
          </div>

          <div>
            <p className="font-semibold tracking-wider text-zinc-200 uppercase">
              {copy.footer.navTitle}
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <a href="#como-funciona" className="hover:text-white">
                  {copy.nav.howItWorks}
                </a>
              </li>
              <li>
                <a href="#beneficios" className="hover:text-white">
                  {copy.nav.benefits}
                </a>
              </li>
              <li>
                <a href="#planes" className="hover:text-white">
                  {copy.nav.plans}
                </a>
              </li>
              <li>
                <a href="#preguntas" className="hover:text-white">
                  {copy.nav.faq}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold tracking-wider text-zinc-200 uppercase">
              {copy.footer.legalTitle}
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/terminos" className="hover:text-white">
                  {legalUi.termsLink}
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="hover:text-white">
                  {legalUi.privacyLink}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  {copy.footer.panelAccess}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold tracking-wider text-zinc-200 uppercase">
              {copy.footer.contactTitle}
            </p>
            <ul className="mt-3 space-y-2">
              {primaryWaHref && (
                <li>
                  <a
                    href={primaryWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <MessageCircle className="size-3.5 text-emerald-400" />
                    WhatsApp
                  </a>
                </li>
              )}
              {settings.sales_email && (
                <li>
                  <a
                    href={`mailto:${settings.sales_email}`}
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <Mail className="size-3.5 text-emerald-400" />
                    {settings.sales_email}
                  </a>
                </li>
              )}
              {settings.instagram_url && (
                <li>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <Camera className="size-3.5 text-emerald-400" />
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-zinc-800/80 px-4 pt-6 text-[11px] text-zinc-500 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} Grex Club. {copy.footer.rights}
          </p>
          <p>{copy.footer.tagline}</p>
        </div>
      </footer>
    </PlatformThemeProvider>
  );
}
