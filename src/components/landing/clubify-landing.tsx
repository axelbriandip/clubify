import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ExternalLink,
  Mail,
  Megaphone,
  MessageCircle,
  Newspaper,
  Palette,
  Share2,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { CurrencySwitcher } from "@/components/landing/locale-currency-switcher";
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
  formatPlatformPrice,
  type DemoClubPreview,
  type PlatformSettings,
} from "@/lib/platform-settings";
import { getClubTheme } from "@/lib/public-helpers";

const FEATURE_ICONS = [
  Palette,
  Calendar,
  UsersRound,
  Share2,
  Users,
  Megaphone,
  Smartphone,
];

function PlanContactButton({
  planLabel,
  ctaLabel,
  waMessage,
  whatsapp,
  email,
  highlighted,
}: {
  planLabel: string;
  ctaLabel: string;
  waMessage: string;
  whatsapp: string | null;
  email: string | null;
  highlighted?: boolean;
}) {
  const waHref = buildPlatformWhatsAppUrl(whatsapp, waMessage);
  const mailHref = buildPlatformMailtoUrl(
    email,
    `${planLabel} — Grex Club`,
    waMessage
  );
  const href = waHref ?? mailHref;

  const baseClass = highlighted
    ? "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#34D399] px-5 text-sm font-semibold text-[#052E16] shadow-sm transition-colors hover:bg-[#10B981]"
    : "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--plat-fg)] px-5 text-sm font-semibold text-[var(--plat-bg)] shadow-xs transition-opacity hover:opacity-90";

  if (!href) {
    return (
      <span className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-5 text-sm font-medium text-[var(--plat-fg-subtle)]">
        {ctaLabel}
      </span>
    );
  }

  return (
    <a
      href={href}
      target={waHref ? "_blank" : undefined}
      rel={waHref ? "noopener noreferrer" : undefined}
      className={baseClass}
    >
      <MessageCircle className="size-4" />
      {ctaLabel}
    </a>
  );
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

  const basicAmount =
    currency === "USD" ? settings.basic_price_usd : settings.basic_price_ars;
  const proAmount =
    currency === "USD" ? settings.pro_price_usd : settings.pro_price_ars;

  const showBasicPrice = settings.show_prices && basicAmount !== null;
  const showProPrice = settings.show_prices && proAmount !== null;
  const hasTrialBadge =
    settings.trial_days !== null && settings.trial_days > 0;

  const periodLabel =
    locale === "es-AR" && settings.billing_period_label
      ? settings.billing_period_label
      : copy.pricing.periodLabels[locale];

  const demoTheme = demoClub
    ? getClubTheme(demoClub.primary_color, demoClub.secondary_color)
    : null;
  const demoLogo = demoClub
    ? (demoClub.logo_original_url ?? demoClub.logo_white_url ?? null)
    : null;

  return (
    <PlatformThemeProvider
      className={`${fontClassName} landing-root font-landing-sans min-h-screen overflow-x-clip bg-[var(--plat-bg)] text-[var(--plat-fg)]`}
    >
      <LandingNavbar
        panelHref={panelHref}
        demoCtaHref={demoCtaHref}
        demoCtaExternal={demoCtaExternal}
        locale={locale}
      />

      {/* 1. HERO */}
      <section className="relative overflow-hidden border-b border-zinc-800 bg-zinc-950 text-zinc-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(16, 185, 129, 0.20), transparent 46%), radial-gradient(circle at 85% 25%, rgba(255, 255, 255, 0.06), transparent 42%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
              <Sparkles className="size-3.5 text-emerald-400" />
              {copy.hero.badge}
            </div>

            <h1 className="font-landing-display text-4xl leading-[0.98] font-extrabold tracking-tight uppercase sm:text-5xl lg:text-6xl">
              {copy.hero.titleStart}
              <span className="text-emerald-400">{copy.hero.titleAccent}</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {copy.hero.subtitle}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <TrackedCtaLink
                href={demoCtaHref}
                target={demoCtaExternal ? "_blank" : undefined}
                rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                eventName="landing_demo_cta_click"
                eventParams={{ location: "hero", locale }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#34D399] px-6 text-sm font-bold text-[#052E16] shadow-lg shadow-emerald-500/20 transition-colors hover:bg-[#10B981]"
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
                  eventParams={{ location: "hero", club_slug: demoClub.slug, locale }}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                >
                  {copy.hero.ctaDemo}
                  <ExternalLink className="size-4 text-emerald-400" />
                </TrackedCtaLink>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-zinc-400">
              {copy.hero.trustItems.map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-emerald-400" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Composición ilustrativa HTML/CSS */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-4 shadow-2xl sm:p-5">
              {/* Barra superior simulada */}
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#34D399] text-xs font-bold text-[#052E16]">
                    CA
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {copy.hero.mockupHeadline}
                    </p>
                    <p className="text-[10px] text-zinc-400">
                      {copy.hero.mockupSubheadline}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  {copy.hero.mockupLive}
                </span>
              </div>

              {/* Bloque partido */}
              <div className="mb-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                  <span>{copy.hero.mockupNextMatch}</span>
                  <span className="text-emerald-400">{copy.hero.mockupDay}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold">
                      LOC
                    </span>
                    <span className="text-sm font-semibold">Club Central</span>
                  </div>
                  <div className="font-landing-display rounded-lg bg-white/10 px-3 py-1 text-xl font-bold tracking-wider">
                    2 - 0
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-300">
                      Rival FC
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-zinc-300">
                      VIS
                    </span>
                  </div>
                </div>
              </div>

              {/* Placa de noticia + vista móvil */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300 uppercase">
                    <Newspaper className="size-3 text-emerald-400" />
                    {copy.hero.mockupNews}
                  </div>
                  <p className="text-xs font-semibold leading-snug text-white">
                    1200×630 & 1080×1080
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300 uppercase">
                    <Trophy className="size-3 text-emerald-400" />
                    {copy.hero.mockupSponsors}
                  </div>
                  <p className="text-xs font-semibold leading-snug text-white">
                    {copy.demo.stats.squads}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CÓMO FUNCIONA */}
      <section
        id="como-funciona"
        className="border-b border-[var(--plat-border)] bg-[var(--plat-surface)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.howItWorks.eyebrow}
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-[var(--plat-fg)] uppercase sm:text-4xl">
              {copy.howItWorks.title}
            </h2>
            <p className="mt-3 text-sm text-[var(--plat-fg-muted)] sm:text-base">
              {copy.howItWorks.subtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {copy.howItWorks.steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-6 transition-colors hover:border-[var(--plat-accent-border)]"
              >
                <span className="font-landing-display text-3xl font-extrabold text-[var(--plat-accent-ink)]">
                  {step.number}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[var(--plat-fg)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FUNCIONALIDADES */}
      <section id="funciones" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.features.eyebrow}
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-[var(--plat-fg)] uppercase sm:text-4xl">
              {copy.features.title}
            </h2>
            <p className="mt-3 text-sm text-[var(--plat-fg-muted)] sm:text-base">
              {copy.features.subtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {copy.features.items.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 shadow-2xs transition-shadow hover:shadow-md"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl border border-[var(--plat-border)] bg-zinc-900 text-emerald-400">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--plat-fg)]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CLUB DEMO EN VIVO (condicional) */}
      {demoClub && demoTheme && (
        <section className="border-y border-[var(--plat-border)] bg-[var(--plat-surface)] py-14 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 text-zinc-50 shadow-xl">
              <div
                className="h-2 w-full"
                style={{ backgroundColor: demoTheme.primary }}
              />
              <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  {demoLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={demoLogo}
                      alt={demoClub.name}
                      className="size-16 shrink-0 rounded-2xl border border-white/15 bg-white object-contain p-1.5"
                    />
                  ) : (
                    <div
                      className="flex size-16 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold"
                      style={{
                        backgroundColor: demoTheme.primary,
                        color: demoTheme.primaryFg,
                      }}
                    >
                      {(demoClub.short_name || demoClub.name)
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-emerald-400/15 px-3 py-0.5 text-[11px] font-semibold text-emerald-300 uppercase">
                      {copy.demo.badge}
                    </span>
                    <h2 className="font-landing-display text-2xl font-extrabold uppercase sm:text-3xl">
                      {demoClub.name}
                    </h2>
                    <p className="max-w-xl text-sm text-zinc-300">
                      {copy.demo.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
                  <TrackedCtaLink
                    href={`/${demoClub.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="landing_demo_club_click"
                    eventParams={{ location: "demo_card", club_slug: demoClub.slug, locale }}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#34D399] px-5 text-sm font-bold text-[#052E16] transition-colors hover:bg-[#10B981]"
                  >
                    {copy.demo.viewLive}
                    <ExternalLink className="size-4" />
                  </TrackedCtaLink>
                  <div className="flex flex-wrap gap-2 text-xs text-zinc-300">
                    <span className="rounded-lg border border-white/15 px-2.5 py-1">
                      {copy.demo.stats.fixtures}
                    </span>
                    <span className="rounded-lg border border-white/15 px-2.5 py-1">
                      {copy.demo.stats.squads}
                    </span>
                    <span className="rounded-lg border border-white/15 px-2.5 py-1">
                      {copy.demo.stats.news}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. PLANES Y PRECIOS */}
      <section id="planes" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.pricing.eyebrow}
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-[var(--plat-fg)] uppercase sm:text-4xl">
              {copy.pricing.title}
            </h2>
            <p className="mt-3 text-sm text-[var(--plat-fg-muted)] sm:text-base">
              {copy.pricing.subtitle}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {hasTrialBadge && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--plat-fg)]">
                  <Sparkles className="size-3.5 text-[var(--plat-accent-ink)]" />
                  {copy.pricing.trialPrefix} {settings.trial_days}{" "}
                  {copy.pricing.trialSuffix}
                </div>
              )}
              <div className="inline-flex items-center gap-2">
                <span className="text-xs font-medium text-[var(--plat-fg-subtle)]">
                  {copy.pricing.currencyLabel}
                </span>
                <CurrencySwitcher currency={currency} />
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Plan Club (Básico) */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 shadow-xs sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--plat-bg)] px-3 py-1 text-xs font-bold text-[var(--plat-fg)] ring-1 ring-[var(--plat-border)] uppercase">
                    {copy.pricing.basic.name}
                  </span>
                  <span className="text-xs font-semibold text-[var(--plat-fg-subtle)] uppercase">
                    {copy.pricing.basic.badge}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-baseline gap-2">
                  <span className="font-landing-display text-4xl font-extrabold text-[var(--plat-fg)] sm:text-5xl">
                    {showBasicPrice
                      ? formatPlatformPrice(basicAmount!, currency, locale)
                      : copy.pricing.consultPrice}
                  </span>
                  {showBasicPrice && (
                    <span className="text-sm text-[var(--plat-fg-muted)]">
                      {periodLabel}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-[var(--plat-fg-muted)]">
                  {copy.pricing.basic.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-[var(--plat-border)] pt-6 text-sm">
                  {copy.pricing.rows.map((row) => (
                    <li
                      key={row.feature}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-[var(--plat-fg-muted)]">{row.feature}</span>
                      {typeof row.basic === "boolean" ? (
                        row.basic ? (
                          <Check className="size-4 shrink-0 text-[var(--plat-accent-ink)]" />
                        ) : (
                          <X className="size-4 shrink-0 text-[var(--plat-fg-subtle)]/50" />
                        )
                      ) : (
                        <span className="shrink-0 font-semibold text-[var(--plat-fg)]">
                          {row.basic}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <PlanContactButton
                  planLabel={copy.pricing.basic.name}
                  ctaLabel={copy.pricing.basic.cta}
                  waMessage={copy.whatsappMessages.planBasic}
                  whatsapp={settings.sales_whatsapp}
                  email={settings.sales_email}
                />
              </div>
            </div>

            {/* Plan Pro */}
            <div className="relative flex flex-col justify-between rounded-3xl border-2 border-emerald-500 bg-zinc-950 p-6 text-zinc-50 shadow-xl sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-300 uppercase">
                    {copy.pricing.pro.name}
                  </span>
                  <span className="rounded-full bg-[#34D399] px-3 py-1 text-xs font-bold text-[#052E16] uppercase">
                    {copy.pricing.pro.badge}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-baseline gap-2">
                  <span className="font-landing-display text-4xl font-extrabold text-white sm:text-5xl">
                    {showProPrice
                      ? formatPlatformPrice(proAmount!, currency, locale)
                      : copy.pricing.consultPrice}
                  </span>
                  {showProPrice && (
                    <span className="text-sm text-zinc-400">
                      {periodLabel}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-zinc-300">
                  {copy.pricing.pro.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/15 pt-6 text-sm">
                  {copy.pricing.rows.map((row) => (
                    <li
                      key={row.feature}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-zinc-300">{row.feature}</span>
                      {typeof row.pro === "boolean" ? (
                        row.pro ? (
                          <Check className="size-4 shrink-0 text-emerald-400" />
                        ) : (
                          <X className="size-4 shrink-0 text-zinc-600" />
                        )
                      ) : (
                        <span className="shrink-0 font-semibold text-emerald-300">
                          {row.pro}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <PlanContactButton
                  planLabel={copy.pricing.pro.name}
                  ctaLabel={copy.pricing.pro.cta}
                  waMessage={copy.whatsappMessages.planPro}
                  whatsapp={settings.sales_whatsapp}
                  email={settings.sales_email}
                  highlighted
                />
              </div>
            </div>
          </div>

          {locale === "es-AR" && settings.pricing_note && (
            <p className="mt-6 text-center text-xs text-[var(--plat-fg-muted)] sm:text-sm">
              {settings.pricing_note}
            </p>
          )}
        </div>
      </section>

      {/* 6. PREGUNTAS FRECUENTES */}
      <section
        id="faq"
        className="border-t border-[var(--plat-border)] bg-[var(--plat-surface)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold tracking-widest text-[var(--plat-accent-ink)] uppercase">
              {copy.faq.eyebrow}
            </p>
            <h2 className="font-landing-display mt-2 text-3xl font-extrabold tracking-tight text-[var(--plat-fg)] uppercase sm:text-4xl">
              {copy.faq.title}
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {copy.faq.items.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-bg)] px-5 py-4 open:bg-[var(--plat-surface)] open:shadow-xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[var(--plat-fg)] sm:text-base">
                  <span>{item.q}</span>
                  <ChevronDown className="size-4 shrink-0 text-[var(--plat-accent-ink)] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA FINAL + FOOTER */}
      <section className="border-t border-zinc-800 bg-zinc-950 py-14 text-zinc-50">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-landing-display text-3xl font-extrabold uppercase sm:text-4xl">
            {copy.finalCta.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-300 sm:text-base">
            {copy.finalCta.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <TrackedCtaLink
              href={demoCtaHref}
              target={demoCtaExternal ? "_blank" : undefined}
              rel={demoCtaExternal ? "noopener noreferrer" : undefined}
              eventName="landing_demo_cta_click"
              eventParams={{ location: "final_cta", locale }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#34D399] px-6 text-sm font-bold text-[#052E16] transition-colors hover:bg-[#10B981]"
            >
              <MessageCircle className="size-4" />
              {copy.finalCta.whatsappBtn}
            </TrackedCtaLink>
            <Link
              href={panelHref ?? "/login"}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/8 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              {panelHref ? copy.nav.panel : copy.finalCta.loginLink}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-800 bg-black py-8 text-zinc-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo variant="white" layout="full" className="h-7 w-auto" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {primaryWaHref && (
              <a
                href={primaryWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <MessageCircle className="size-3.5 text-emerald-400" />
                WhatsApp
              </a>
            )}
            {settings.sales_email && (
              <a
                href={`mailto:${settings.sales_email}`}
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Mail className="size-3.5 text-emerald-400" />
                {settings.sales_email}
              </a>
            )}
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Camera className="size-3.5 text-emerald-400" />
                Instagram
              </a>
            )}
            <Link href="/terminos" className="hover:text-white">
              {legalUi.termsLink}
            </Link>
            <Link href="/privacidad" className="hover:text-white">
              {legalUi.privacyLink}
            </Link>
            <Link href="/login" className="hover:text-white">
              {copy.footer.panelAccess}
            </Link>
          </div>
        </div>
      </footer>
    </PlatformThemeProvider>
  );
}
