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
import { ClubifyLogo } from "@/components/ClubifyLogo";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { CurrencySwitcher } from "@/components/landing/locale-currency-switcher";
import { PlatformThemeProvider } from "@/components/platform/platform-theme";
import {
  getLandingCopy,
  type AppCurrency,
  type AppLocale,
} from "@/lib/i18n";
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
    `${planLabel} — Clubify`,
    waMessage
  );
  const href = waHref ?? mailHref;

  const baseClass = highlighted
    ? "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F4811F] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D96E12]"
    : "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1B33] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#13294B]";

  if (!href) {
    return (
      <span className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 text-sm font-medium text-[#1E293B]/60">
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
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-[#0B1B33] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(244, 129, 31, 0.20), transparent 46%), radial-gradient(circle at 85% 25%, rgba(255, 255, 255, 0.08), transparent 42%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F4811F]/40 bg-[#F4811F]/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#FDBA74] uppercase">
              <Sparkles className="size-3.5 text-[#F4811F]" />
              {copy.hero.badge}
            </div>

            <h1 className="font-landing-display text-4xl leading-[0.98] font-extrabold tracking-tight uppercase sm:text-5xl lg:text-6xl">
              {copy.hero.titleStart}
              <span className="text-[#F4811F]">{copy.hero.titleAccent}</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {copy.hero.subtitle}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={demoCtaHref}
                target={demoCtaExternal ? "_blank" : undefined}
                rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F4811F] px-6 text-sm font-bold text-white shadow-lg shadow-[#F4811F]/25 transition-colors hover:bg-[#D96E12]"
              >
                {primaryWaHref ? (
                  <MessageCircle className="size-4" />
                ) : primaryMailHref ? (
                  <Mail className="size-4" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                {copy.hero.ctaPrimary}
              </a>

              {demoClub && (
                <a
                  href={`/${demoClub.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/8 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                >
                  {copy.hero.ctaDemo}
                  <ExternalLink className="size-4 text-[#F4811F]" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-300">
              {copy.hero.trustItems.map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-[#F4811F]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Composición ilustrativa HTML/CSS */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg rounded-2xl border border-white/15 bg-[#081529] p-4 shadow-2xl sm:p-5">
              {/* Barra superior simulada */}
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#F4811F] text-xs font-bold text-white">
                    CA
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {copy.hero.mockupHeadline}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {copy.hero.mockupSubheadline}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F4811F]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#FDBA74]">
                  {copy.hero.mockupLive}
                </span>
              </div>

              {/* Bloque partido */}
              <div className="mb-3 rounded-xl border border-white/10 bg-[#0B1B33] p-3.5">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                  <span>{copy.hero.mockupNextMatch}</span>
                  <span className="text-[#F4811F]">{copy.hero.mockupDay}</span>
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
                    <span className="text-sm font-medium text-slate-200">
                      Rival FC
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-slate-200">
                      VIS
                    </span>
                  </div>
                </div>
              </div>

              {/* Placa de noticia + vista móvil */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-[#FDBA74] uppercase">
                    <Newspaper className="size-3 text-[#F4811F]" />
                    {copy.hero.mockupNews}
                  </div>
                  <p className="text-xs font-semibold leading-snug text-white">
                    1200×630 & 1080×1080
                  </p>
                </div>

                <div className="rounded-xl border border-[#F4811F]/30 bg-[#F4811F]/12 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-[#FDBA74] uppercase">
                    <Trophy className="size-3 text-[#F4811F]" />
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
            <p className="text-xs font-bold tracking-widest text-[#F4811F] uppercase">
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
                className="rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-6 transition-colors hover:border-[#F4811F]/50"
              >
                <span className="font-landing-display text-3xl font-extrabold text-[#F4811F]">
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
            <p className="text-xs font-bold tracking-widest text-[#F4811F] uppercase">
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
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#0B1B33] text-[#F4811F]">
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
            <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#0B1B33] text-white shadow-xl">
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
                    <span className="inline-block rounded-full bg-[#F4811F]/20 px-3 py-0.5 text-[11px] font-semibold text-[#FDBA74] uppercase">
                      {copy.demo.badge}
                    </span>
                    <h2 className="font-landing-display text-2xl font-extrabold uppercase sm:text-3xl">
                      {demoClub.name}
                    </h2>
                    <p className="max-w-xl text-sm text-slate-200">
                      {copy.demo.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
                  <a
                    href={`/${demoClub.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#F4811F] px-5 text-sm font-bold text-white transition-colors hover:bg-[#D96E12]"
                  >
                    {copy.demo.viewLive}
                    <ExternalLink className="size-4" />
                  </a>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-200">
                    <span className="rounded-lg border border-white/20 px-2.5 py-1">
                      {copy.demo.stats.fixtures}
                    </span>
                    <span className="rounded-lg border border-white/20 px-2.5 py-1">
                      {copy.demo.stats.squads}
                    </span>
                    <span className="rounded-lg border border-white/20 px-2.5 py-1">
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
            <p className="text-xs font-bold tracking-widest text-[#F4811F] uppercase">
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
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F4811F]/35 bg-[#F4811F]/10 px-3.5 py-1 text-xs font-semibold text-[var(--plat-fg)]">
                  <Sparkles className="size-3.5 text-[#F4811F]" />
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
                          <Check className="size-4 shrink-0 text-[#F4811F]" />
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
            <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#F4811F] bg-[#0B1B33] p-6 text-white shadow-xl sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FDBA74] uppercase">
                    {copy.pricing.pro.name}
                  </span>
                  <span className="rounded-full bg-[#F4811F] px-3 py-1 text-xs font-bold text-white uppercase">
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
                    <span className="text-sm text-slate-300">
                      {periodLabel}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-slate-200">
                  {copy.pricing.pro.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/15 pt-6 text-sm">
                  {copy.pricing.rows.map((row) => (
                    <li
                      key={row.feature}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-slate-200">{row.feature}</span>
                      {typeof row.pro === "boolean" ? (
                        row.pro ? (
                          <Check className="size-4 shrink-0 text-[#F4811F]" />
                        ) : (
                          <X className="size-4 shrink-0 text-slate-600" />
                        )
                      ) : (
                        <span className="shrink-0 font-semibold text-[#FDBA74]">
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
            <p className="text-xs font-bold tracking-widest text-[#F4811F] uppercase">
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
                  <ChevronDown className="size-4 shrink-0 text-[#F4811F] transition-transform group-open:rotate-180" />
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
      <section className="border-t border-[#E2E8F0] bg-[#0B1B33] py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-landing-display text-3xl font-extrabold uppercase sm:text-4xl">
            {copy.finalCta.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-200 sm:text-base">
            {copy.finalCta.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={demoCtaHref}
              target={demoCtaExternal ? "_blank" : undefined}
              rel={demoCtaExternal ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#F4811F] px-6 text-sm font-bold text-white transition-colors hover:bg-[#D96E12]"
            >
              <MessageCircle className="size-4" />
              {copy.finalCta.whatsappBtn}
            </a>
            <Link
              href={panelHref ?? "/login"}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 bg-white/8 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              {panelHref ? copy.nav.panel : copy.finalCta.loginLink}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#071224] py-8 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <ClubifyLogo variant="white" layout="full" className="h-7 w-auto" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {primaryWaHref && (
              <a
                href={primaryWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <MessageCircle className="size-3.5 text-[#F4811F]" />
                WhatsApp
              </a>
            )}
            {settings.sales_email && (
              <a
                href={`mailto:${settings.sales_email}`}
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Mail className="size-3.5 text-[#F4811F]" />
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
                <Camera className="size-3.5 text-[#F4811F]" />
                Instagram
              </a>
            )}
            <Link href="/login" className="hover:text-white">
              {copy.footer.panelAccess}
            </Link>
          </div>
        </div>
      </footer>
    </PlatformThemeProvider>
  );
}
