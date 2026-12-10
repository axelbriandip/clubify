import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Calendar,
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

function GrexSectionDivider() {
  return (
    <div
      className="relative h-px w-full bg-[var(--plat-border)]"
      aria-hidden="true"
    >
      <div className="absolute top-1/2 left-1/2 h-[2px] w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#192484] via-[#4260E6] to-[#6B85FF]" />
    </div>
  );
}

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
  accent: "blue" | "zinc";
}) {
  const fill = accent === "blue" ? "#192484" : "#52525b";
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

function PlayerCardVisual({
  index,
  isPro,
}: {
  index: number;
  isPro?: boolean;
}) {
  const isKeeper = index === 0;
  const backdrop = isKeeper
    ? "from-[#0D0D0D] via-[#192484]/75 to-[#0D0D0D]"
    : isPro
      ? "from-[#192484] via-[#4260E6]/80 to-[#0D0D0D]"
      : "from-[#192484] via-[#2536B0]/70 to-[#0D0D0D]";
  const jerseyFill = isKeeper ? "#0D0D0D" : isPro ? "#4260E6" : "#192484";
  const stripeFill = isKeeper ? "#4260E6" : isPro ? "#FFFFFF" : "#6B85FF";

  return (
    <div
      className={`flex h-full w-full items-end justify-center bg-gradient-to-br ${backdrop}`}
    >
      <svg
        viewBox="0 0 120 96"
        className="h-[90%] w-auto"
        fill="none"
        aria-hidden="true"
      >
        {/* Cuello corto (~8px visible) y hombros deportivos altos */}
        <rect x="51" y="42" width="18" height="14" rx="5" fill="#9CA3AF" />
        <ellipse cx="60" cy="45" rx="8.5" ry="2.4" fill="#71717A" />
        {/* Cabeza y cabello */}
        <circle cx="60" cy="30" r="14.5" fill="#B4BAC4" />
        <path
          d="M45.5 28.5c1.3-8.6 7-13 14.5-13s13.2 4.4 14.5 13c-3.7-3.1-8.4-4.7-14.5-4.7s-10.8 1.6-14.5 4.7z"
          fill="#18181B"
        />
        {/* Torso / camiseta deportiva pegada justo debajo del mentón */}
        <path
          d="M18 96c2.5-25 13-39 33.5-43.5L60 61l8.5-8.5C89 57 99.5 71 102 96H18z"
          fill={jerseyFill}
        />
        {/* Cuello en V y costuras */}
        <path
          d="M51 52.5L60 62l9-9.5"
          stroke={stripeFill}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M38 61v35M82 61v35"
          stroke={stripeFill}
          strokeWidth="2.2"
          strokeOpacity="0.55"
        />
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
      <section className="py-10 sm:py-16">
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

      <GrexSectionDivider />

      {/* 3. ANTES VS. AHORA */}
      <section className="bg-[var(--plat-band-alt)] py-12 sm:py-16">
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
            <div className="flex flex-col rounded-2xl border border-[var(--plat-accent-border)] border-t-2 border-t-[#4260E6] bg-[var(--plat-surface)] p-6 shadow-sm sm:p-8">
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

      <GrexSectionDivider />

      {/* 4. CÓMO FUNCIONA (Stepper conectado + Flujo Celular -> WhatsApp) */}
      <section id="como-funciona" className="bg-[var(--plat-bg)] py-12 sm:py-16">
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
              className="pointer-events-none absolute top-11 right-20 left-20 hidden h-0.5 bg-gradient-to-r from-[#4260E6]/35 via-[var(--plat-border)] to-[#4260E6]/35 md:block"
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
                    <span className="size-2 rounded-full bg-[#4260E6]" />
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
                      <div className="mt-1 flex items-center gap-2 rounded-lg border border-[#4260E6]/30 bg-[#4260E6]/10 px-2.5 py-1.5">
                        <MiniSportCover className="h-6 w-9 shrink-0 rounded" />
                        <span className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-medium text-[#192484] dark:text-[#6B85FF]">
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
                      <MiniCrest initials="CAC" accent="blue" />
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

      <GrexSectionDivider />

      {/* 5. BENEFICIOS EN BENTO GRID */}
      <section
        id="beneficios"
        className="bg-[var(--plat-band-alt)] py-12 sm:py-16"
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
                        ? "rounded-lg bg-[var(--plat-accent)] px-3 py-1 text-xs font-semibold text-[var(--plat-accent-fg)]"
                        : "rounded-lg border border-[var(--plat-border)] bg-[var(--plat-bg)] px-3 py-1 text-xs font-medium text-[var(--plat-fg-muted)]"
                    }
                  >
                    {tab}
                  </span>
                ))}
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                {copy.benefits.squads.players.map((player, idx) => (
                  <article
                    key={player.number}
                    className={
                      player.hasProProfile
                        ? "flex flex-col overflow-hidden rounded-2xl border border-[#4260E6]/40 bg-[var(--plat-bg)] shadow-xs"
                        : "flex flex-col overflow-hidden rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-bg)] shadow-2xs"
                    }
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <PlayerCardVisual index={idx} isPro={player.hasProProfile} />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 bottom-0.5 text-4xl leading-none font-black text-white/20 tabular-nums select-none"
                      >
                        {player.number}
                      </span>
                      <span className="absolute top-2.5 left-2.5 flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#192484] px-1.5 text-xs leading-none font-extrabold text-white shadow-sm tabular-nums">
                        {player.number}
                      </span>
                      {player.hasProProfile && (
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-[#4260E6] px-2 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase shadow-xs">
                          PRO
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-3.5">
                      <div>
                        <p className="truncate text-[11px] font-medium text-[var(--plat-fg-muted)]">
                          {player.firstName}
                        </p>
                        <p className="truncate text-base leading-tight font-extrabold tracking-tight text-[var(--plat-fg)] uppercase">
                          {player.lastName}
                        </p>
                        <span className="mt-1.5 inline-block rounded-md bg-[var(--plat-accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--plat-accent-ink)]">
                          {player.position}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[var(--plat-border)] pt-2 text-[11px] text-[var(--plat-fg-muted)]">
                        <span>
                          {player.age} {copy.benefits.squads.ageSuffix}
                        </span>
                        <span
                          className={
                            player.hasProProfile
                              ? "inline-flex items-center gap-0.5 font-semibold text-[var(--plat-accent-ink)]"
                              : "inline-flex items-center gap-0.5 text-[var(--plat-fg-subtle)]"
                          }
                        >
                          {player.hasProProfile
                            ? `${copy.benefits.squads.viewProfile} →`
                            : copy.benefits.squads.proFeatureNote}
                        </span>
                      </div>
                    </div>
                  </article>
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

            {/* Tarjeta 3 (col-span-1) — Partidos y resultados en portada (estilo MatchCard real) */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 md:col-span-1">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[var(--plat-fg)]">
                  {copy.benefits.matches.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {copy.benefits.matches.description}
                </p>
              </div>

              <div className="space-y-3">
                {/* MatchCard 1: FINALIZADO */}
                <div className="overflow-hidden rounded-xl border border-[var(--plat-border)] border-t-4 border-t-[#192484] bg-[var(--plat-bg)] shadow-2xs dark:border-t-[#4260E6]">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-3 py-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--plat-fg)] uppercase">
                      <span className="size-1.5 rounded-full bg-[var(--plat-fg)]" aria-hidden="true" />
                      {copy.benefits.matches.finishedBadge}
                    </span>
                    <span className="truncate rounded bg-[var(--plat-accent-soft)] px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[var(--plat-accent-ink)] uppercase">
                      {copy.benefits.matches.category}
                    </span>
                  </div>

                  <div className="p-3">
                    <p className="mb-2.5 truncate text-center text-[10px] font-medium text-[var(--plat-fg-muted)]">
                      {copy.benefits.matches.competition}
                    </p>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-1 flex-col items-center gap-1 text-center">
                        <div className="flex size-10 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 p-1">
                          <MiniCrest initials="CAC" accent="blue" />
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--plat-fg)]">
                          {copy.benefits.matches.homeTeam}
                        </span>
                      </div>

                      <div className="flex h-10 shrink-0 items-center justify-center">
                        <div className="flex items-center gap-1.5 rounded-lg bg-[var(--plat-accent)] px-2.5 py-1 text-base leading-none font-extrabold text-[var(--plat-accent-fg)] tabular-nums">
                          <span>2</span>
                          <span className="text-xs font-medium text-white/70">-</span>
                          <span>0</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col items-center gap-1 text-center">
                        <div className="flex size-10 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 p-1">
                          <MiniCrest initials="DN" accent="zinc" />
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--plat-fg-muted)]">
                          {copy.benefits.matches.awayTeam}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--plat-border)] px-3 py-1.5 text-[10px] text-[var(--plat-fg-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3 text-[var(--plat-fg-subtle)]" aria-hidden="true" />
                      {copy.benefits.matches.finishedDate}
                    </span>
                    <span className="font-medium text-[var(--plat-fg-subtle)]">
                      {copy.benefits.matches.season}
                    </span>
                  </div>
                </div>

                {/* MatchCard 2: PRÓXIMO */}
                <div className="overflow-hidden rounded-xl border border-[var(--plat-border)] border-t-2 border-t-emerald-500 bg-[var(--plat-bg)] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="inline-flex items-center gap-1.5 font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                      <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                      {copy.benefits.matches.upcomingBadge}
                    </span>
                    <span className="text-[var(--plat-fg-muted)]">
                      {copy.benefits.matches.upcomingDate}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold text-[var(--plat-fg)]">
                      {copy.benefits.matches.upcomingHome}
                    </span>
                    <span className="shrink-0 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-extrabold text-zinc-900 tabular-nums">
                      {copy.benefits.matches.upcomingTime}
                    </span>
                    <span className="truncate text-[11px] font-semibold text-[var(--plat-fg-muted)]">
                      {copy.benefits.matches.upcomingAway}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tarjeta 4 (col-span-2) — Financiá la web con tus sponsors (niveles + marquee) */}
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

              <div className="space-y-4">
                {/* Nivel 1: MAIN SPONSOR */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-[var(--plat-border)]" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--plat-fg-muted)] uppercase">
                      {copy.benefits.sponsors.mainLabel}
                    </span>
                    <div className="h-px flex-1 bg-[var(--plat-border)]" aria-hidden="true" />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {copy.benefits.sponsors.mainSponsors.map((ms, idx) => (
                      <div
                        key={ms.name}
                        className="flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2 text-zinc-900 shadow-2xs"
                      >
                        <span
                          className={
                            idx === 0
                              ? "flex size-6 shrink-0 items-center justify-center rounded-md bg-[#192484] text-[10px] font-black tracking-tight text-white"
                              : idx === 1
                                ? "flex size-6 shrink-0 items-center justify-center rounded-md bg-[#4260E6] text-[10px] font-black tracking-tight text-white"
                                : "flex size-6 shrink-0 items-center justify-center rounded-md bg-[#0D0D0D] text-[10px] font-black tracking-tight text-white"
                          }
                        >
                          {ms.initials}
                        </span>
                        <span className="text-[11px] font-extrabold tracking-tight whitespace-nowrap uppercase">
                          {ms.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nivel 2: SPONSORS OFICIALES (Carrusel infinito) */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-[var(--plat-border)]" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--plat-fg-muted)] uppercase">
                      {copy.benefits.sponsors.officialLabel}
                    </span>
                    <div className="h-px flex-1 bg-[var(--plat-border)]" aria-hidden="true" />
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
                          className="flex h-14 min-w-[152px] shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-3.5 text-zinc-900 shadow-2xs"
                        >
                          <MinimalSponsorMark index={idx} />
                          <span className="text-[11px] font-bold tracking-tight whitespace-nowrap text-zinc-800">
                            {name}
                          </span>
                        </div>
                      ))}
                      {copy.benefits.sponsors.items.map((name, idx) => (
                        <div
                          key={`b-${name}`}
                          aria-hidden="true"
                          className="sponsor-marquee-duplicate flex h-14 min-w-[152px] shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-3.5 text-zinc-900 shadow-2xs"
                        >
                          <MinimalSponsorMark index={idx} />
                          <span className="text-[11px] font-bold tracking-tight whitespace-nowrap text-zinc-800">
                            {name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Nivel 3: COLABORADORES */}
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-[var(--plat-border)]" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--plat-fg-subtle)] uppercase">
                      {copy.benefits.sponsors.supportersLabel}
                    </span>
                    <div className="h-px flex-1 bg-[var(--plat-border)]" aria-hidden="true" />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {copy.benefits.sponsors.supporters.map((supporter) => (
                      <span
                        key={supporter}
                        className="rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1.5 text-[10px] font-semibold tracking-tight whitespace-nowrap text-zinc-700 shadow-2xs"
                      >
                        {supporter}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Franja inferior: 3 tarjetas simétricas */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {copy.benefits.foundation.cards.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6"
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

                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--plat-border)] pt-3.5">
                  {card.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--plat-surface-alt)] px-2 py-1 text-[11px] font-medium text-[var(--plat-fg-muted)]"
                    >
                      <Check className="size-3 text-[var(--plat-accent-ink)]" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GrexSectionDivider />

      {/* 6. COMPARATIVA DE PLANES */}
      <PricingSection
        copy={copy.pricing}
        whatsappMessages={copy.whatsappMessages}
        settings={settings}
        locale={locale}
        currency={currency}
      />

      <GrexSectionDivider />

      {/* 7. PREGUNTAS FRECUENTES */}
      {(() => {
        const useSpanishCustomFaqs =
          locale !== "en" &&
          Boolean(settings.landing_faqs && settings.landing_faqs.length > 0);
        const visibleFaqs = useSpanishCustomFaqs
          ? settings
              .landing_faqs!.filter((f) => f.is_active)
              .map((f) => ({ id: f.id, q: f.question, a: f.answer }))
          : copy.faq.items.map((item, idx) => ({
              id: `default-faq-${idx}`,
              q: item.q,
              a: item.a,
            }));

        if (visibleFaqs.length === 0) return null;

        const faqMid = Math.ceil(visibleFaqs.length / 2);
        const faqColumns = [
          visibleFaqs.slice(0, faqMid),
          visibleFaqs.slice(faqMid),
        ].filter((col) => col.length > 0);

        return (
          <>
            <section
              id="preguntas"
              className="bg-[var(--plat-band-alt)] py-12 sm:py-16"
            >
              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                  <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
                    {copy.faq.eyebrow}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
                    {copy.faq.title}
                  </h2>
                </div>

                <div
                  className={
                    faqColumns.length > 1
                      ? "mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start"
                      : "mx-auto mt-10 max-w-3xl"
                  }
                >
                  {faqColumns.map((columnItems, colIdx) => (
                    <div
                      key={colIdx}
                      className="divide-y divide-[var(--plat-border)] overflow-hidden rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)]"
                    >
                      {columnItems.map((item) => (
                        <details
                          key={item.id}
                          className="group border-l-[3px] border-l-transparent px-5 transition-colors duration-200 open:border-l-[#192484] open:bg-[#192484]/[0.045] dark:open:border-l-[#4260E6] dark:open:bg-[#4260E6]/[0.11] sm:px-6"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-[var(--plat-fg)] transition-colors group-open:text-[#192484] dark:group-open:text-[#7C96FF] [&::-webkit-details-marker]:hidden">
                            <span>{item.q}</span>
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] text-[var(--plat-accent-ink)] transition-all duration-200 group-open:rotate-180 group-open:border-[#192484] group-open:bg-[#192484] group-open:text-white dark:group-open:border-[#4260E6] dark:group-open:bg-[#4260E6]">
                              <ChevronDown className="size-4" aria-hidden="true" />
                            </span>
                          </summary>
                          <p className="pb-4 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                            {item.a}
                          </p>
                        </details>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <GrexSectionDivider />
          </>
        );
      })()}

      {/* 8. SECCIÓN FINAL DE CIERRE (CTA SÓLIDA EN PALETA AZUL GREX) */}
      <section className="bg-[var(--plat-bg)] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl border border-[var(--plat-cta-border)] bg-[var(--plat-cta-bg)] p-6 sm:p-8 md:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Columna izquierda */}
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.18em] text-[var(--plat-cta-eyebrow)] uppercase">
                  {copy.closingCta.eyebrow}
                </p>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--plat-fg)] sm:text-3xl lg:text-4xl">
                  {copy.closingCta.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
                  {copy.closingCta.subtitle}
                </p>

                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {copy.closingCta.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-[var(--plat-cta-inner-border)] bg-[var(--plat-cta-inner-bg)] p-4"
                    >
                      <p className="text-xl font-bold text-[var(--plat-cta-metric)] tabular-nums sm:text-2xl">
                        {metric.value}
                      </p>
                      <p
                        className={
                          metric.accent
                            ? "mt-0.5 text-xs font-medium text-[var(--plat-cta-eyebrow)]"
                            : "mt-0.5 text-xs text-[var(--plat-fg-muted)]"
                        }
                      >
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Columna derecha */}
              <div className="lg:col-span-5">
                <div className="flex flex-col gap-3 rounded-2xl border border-[var(--plat-cta-inner-border)] bg-[var(--plat-cta-inner-bg)] p-6">
                  <TrackedCtaLink
                    href={demoCtaHref}
                    target={demoCtaExternal ? "_blank" : undefined}
                    rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                    eventName="landing_demo_cta_click"
                    eventParams={{ location: "final_cta", locale }}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--plat-accent)] px-5 text-sm font-semibold text-[var(--plat-accent-fg)] transition-colors hover:bg-[var(--plat-accent-hover)]"
                  >
                    <MessageCircle className="size-4 shrink-0" />
                    {copy.closingCta.whatsappBtn}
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
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--plat-cta-sec-border)] bg-transparent px-5 text-sm font-medium text-[var(--plat-cta-sec-fg)] transition-colors hover:bg-[var(--plat-cta-sec-hover)]"
                    >
                      {copy.closingCta.demoBtn}
                      <ExternalLink className="size-4 shrink-0 text-[var(--plat-cta-eyebrow)]" />
                    </TrackedCtaLink>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-2 text-xs text-[var(--plat-fg-muted)]">
                    {settings.trial_days !== 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="size-3.5 shrink-0 text-[var(--plat-cta-eyebrow)]" aria-hidden="true" />
                        {settings.trial_days ?? 15} {copy.closingCta.trialSuffix}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="size-3.5 shrink-0 text-[var(--plat-cta-eyebrow)]" aria-hidden="true" />
                      {copy.closingCta.directSupport}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER INSTITUCIONAL EN BOLD BLUE */}
      <footer className="border-t border-[#4260E6]/40 bg-[#192484] py-12 text-white/80">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 text-xs sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo variant="white" layout="full" className="h-6 w-auto" />
            <p className="font-semibold text-white">{copy.footer.tagline}</p>
            <p className="leading-relaxed text-white/80">
              {copy.footer.description}
            </p>
          </div>

          <div>
            <p className="font-semibold tracking-wider text-white uppercase">
              {copy.footer.navTitle}
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <a href="#como-funciona" className="text-white/80 transition-colors hover:text-white">
                  {copy.nav.howItWorks}
                </a>
              </li>
              <li>
                <a href="#beneficios" className="text-white/80 transition-colors hover:text-white">
                  {copy.nav.benefits}
                </a>
              </li>
              <li>
                <a href="#planes" className="text-white/80 transition-colors hover:text-white">
                  {copy.nav.plans}
                </a>
              </li>
              <li>
                <a href="#preguntas" className="text-white/80 transition-colors hover:text-white">
                  {copy.nav.faq}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold tracking-wider text-white uppercase">
              {copy.footer.legalTitle}
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/terminos" className="text-white/80 transition-colors hover:text-white">
                  {legalUi.termsLink}
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="text-white/80 transition-colors hover:text-white">
                  {legalUi.privacyLink}
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-white/80 transition-colors hover:text-white">
                  {copy.footer.panelAccess}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold tracking-wider text-white uppercase">
              {copy.footer.contactTitle}
            </p>
            <ul className="mt-3 space-y-2">
              {primaryWaHref && (
                <li>
                  <a
                    href={primaryWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-white"
                  >
                    <MessageCircle className="size-3.5 text-[#9DB0FF]" />
                    WhatsApp
                  </a>
                </li>
              )}
              {settings.sales_email && (
                <li>
                  <a
                    href={`mailto:${settings.sales_email}`}
                    className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-white"
                  >
                    <Mail className="size-3.5 text-[#9DB0FF]" />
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
                    className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-white"
                  >
                    <Camera className="size-3.5 text-[#9DB0FF]" />
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/15 px-4 pt-6 text-[11px] text-white/70 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} Grex Club. {copy.footer.rights}
          </p>
          <p>{copy.footer.tagline}</p>
        </div>
      </footer>
    </PlatformThemeProvider>
  );
}
