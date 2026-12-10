"use client";

import { useState } from "react";
import { Check, ChevronDown, MessageCircle, X } from "lucide-react";
import { CurrencySwitcher } from "@/components/landing/locale-currency-switcher";
import { TrackedCtaLink } from "@/components/platform/tracked-cta-link";
import type { LandingCopy } from "@/lib/i18n/landing";
import type { AppCurrency, AppLocale } from "@/lib/i18n/types";
import {
  buildPlatformMailtoUrl,
  buildPlatformWhatsAppUrl,
  formatPlatformPrice,
  type PlatformSettings,
} from "@/lib/platform-settings-shared";
import { cn } from "@/lib/utils";

type BillingMode = "monthly" | "annual";

function PlanCtaButton({
  planKey,
  planLabel,
  billingMode,
  ctaLabel,
  waMessage,
  whatsapp,
  email,
  locale,
  highlighted,
}: {
  planKey: "BASICO" | "CLUB" | "PRO";
  planLabel: string;
  billingMode: BillingMode;
  ctaLabel: string;
  waMessage: string;
  whatsapp: string | null;
  email: string | null;
  locale: AppLocale;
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
    ? "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--plat-accent)] px-5 text-sm font-semibold text-[var(--plat-accent-fg)] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[var(--plat-accent-hover)]"
    : "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-5 text-sm font-semibold text-[var(--plat-fg)] transition-colors hover:bg-[var(--plat-fg)] hover:text-[var(--plat-bg)]";

  if (!href) {
    return (
      <span className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-5 text-sm font-medium text-[var(--plat-fg-subtle)]">
        {ctaLabel}
      </span>
    );
  }

  return (
    <TrackedCtaLink
      href={href}
      target={waHref ? "_blank" : undefined}
      rel={waHref ? "noopener noreferrer" : undefined}
      eventName="landing_plan_cta_click"
      eventParams={{ plan: planKey, billing: billingMode, locale }}
      className={baseClass}
    >
      <MessageCircle className="size-4" />
      {ctaLabel}
    </TrackedCtaLink>
  );
}

function PlanPriceDisplay({
  monthlyAmount,
  showPrices,
  billingMode,
  currency,
  locale,
  monthlyPeriodLabel,
  annualPeriodLabel,
  consultPriceLabel,
  savingsPrefix,
  savingsSuffix,
}: {
  monthlyAmount: number | null;
  showPrices: boolean;
  billingMode: BillingMode;
  currency: AppCurrency;
  locale: AppLocale;
  monthlyPeriodLabel: string;
  annualPeriodLabel: string;
  consultPriceLabel: string;
  savingsPrefix: string;
  savingsSuffix: string;
}) {
  if (!showPrices || monthlyAmount === null) {
    return (
      <div className="mt-5 lg:min-h-[68px]">
        <span className="text-3xl font-extrabold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
          {consultPriceLabel}
        </span>
      </div>
    );
  }

  if (billingMode === "annual") {
    const annualTotal = monthlyAmount * 10;
    const annualSavings = monthlyAmount * 2;
    const formattedAnnual = formatPlatformPrice(annualTotal, currency, locale);
    const isLongAnnual = formattedAnnual.length >= 10;
    return (
      <div className="mt-5 space-y-1.5 lg:min-h-[68px]">
        <div className="flex flex-nowrap items-baseline gap-1.5">
          <span
            className={cn(
              "font-extrabold tracking-tight whitespace-nowrap text-[var(--plat-fg)] tabular-nums",
              isLongAnnual
                ? "text-[26px] sm:text-3xl xl:text-[32px]"
                : "text-3xl xl:text-[34px]"
            )}
          >
            {formattedAnnual}
          </span>
          <span className="shrink-0 text-xs whitespace-nowrap text-[var(--plat-fg-muted)] sm:text-sm">
            {annualPeriodLabel}
          </span>
        </div>
        <p className="text-xs font-semibold text-[var(--plat-accent-ink)]">
          {savingsPrefix} {formatPlatformPrice(annualSavings, currency, locale)}{" "}
          {savingsSuffix}
        </p>
      </div>
    );
  }

  const formattedMonthly = formatPlatformPrice(monthlyAmount, currency, locale);
  const isLongMonthly = formattedMonthly.length >= 10;
  return (
    <div className="mt-5 flex flex-nowrap items-baseline gap-1.5 lg:min-h-[68px]">
      <span
        className={cn(
          "font-extrabold tracking-tight whitespace-nowrap text-[var(--plat-fg)] tabular-nums",
          isLongMonthly
            ? "text-[26px] sm:text-3xl xl:text-[32px]"
            : "text-3xl xl:text-[34px]"
        )}
      >
        {formattedMonthly}
      </span>
      <span className="shrink-0 text-xs whitespace-nowrap text-[var(--plat-fg-muted)] sm:text-sm">
        {monthlyPeriodLabel}
      </span>
    </div>
  );
}

function DetailCellValue({ value }: { value: string | boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="size-4 text-[var(--plat-accent-ink)]" aria-hidden="true" />
    ) : (
      <X className="size-4 text-[var(--plat-fg-subtle)]/45" aria-hidden="true" />
    );
  }
  return <span>{value}</span>;
}

export function PricingSection({
  copy,
  whatsappMessages,
  settings,
  locale,
  currency,
}: {
  copy: LandingCopy["pricing"];
  whatsappMessages: LandingCopy["whatsappMessages"];
  settings: PlatformSettings;
  locale: AppLocale;
  currency: AppCurrency;
}) {
  const [billingMode, setBillingMode] = useState<BillingMode>("monthly");
  const [detailsOpen, setDetailsOpen] = useState(false);

  const useSpanishCustom = locale !== "en";
  const basicForWho =
    (useSpanishCustom ? settings.plan_taglines?.basico : null) ||
    copy.basic.forWho;
  const clubForWho =
    (useSpanishCustom ? settings.plan_taglines?.club : null) ||
    copy.club.forWho;
  const proForWho =
    (useSpanishCustom ? settings.plan_taglines?.pro : null) ||
    copy.pro.forWho;

  const cardRows =
    useSpanishCustom &&
    settings.plan_features &&
    settings.plan_features.length > 0
      ? settings.plan_features.map((item) => ({
          key: item.id,
          feature: item.label,
          basic: item.basico,
          club: item.club,
          pro: item.pro,
        }))
      : copy.rows.map((row) => ({
          key: row.feature,
          feature: row.feature,
          basic: row.basic,
          club: row.club,
          pro: row.pro,
        }));

  const delegatedHref =
    buildPlatformWhatsAppUrl(
      settings.sales_whatsapp,
      copy.delegatedService.whatsappMessage
    ) ??
    buildPlatformMailtoUrl(
      settings.sales_email,
      "Gestión Delegada — Grex Club",
      copy.delegatedService.whatsappMessage
    );

  const basicAmount =
    currency === "USD" ? settings.basic_price_usd : settings.basic_price_ars;
  const clubAmount =
    currency === "USD" ? settings.club_price_usd : settings.club_price_ars;
  const proAmount =
    currency === "USD" ? settings.pro_price_usd : settings.pro_price_ars;

  const monthlyPeriodLabel =
    locale === "es-AR" && settings.billing_period_label
      ? settings.billing_period_label
      : copy.periodLabels[locale];
  const annualPeriodLabel = copy.annualPeriodLabels[locale];

  const effectiveTrialDays =
    settings.trial_days !== null && settings.trial_days > 0
      ? settings.trial_days
      : 15;
  const guaranteeItems = [
    copy.guarantees.setup,
    `${effectiveTrialDays} ${copy.guarantees.trialSuffix}`,
    copy.guarantees.support,
    copy.guarantees.billing,
  ];

  return (
    <section id="planes" className="bg-[var(--plat-bg)] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-widest text-[var(--plat-accent-ink)] uppercase">
            {copy.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--plat-fg)] sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--plat-fg-muted)] sm:text-base">
            {copy.subtitle}
          </p>

          {/* Controles de Modalidad de Pago + Moneda */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div
              className="inline-flex items-center rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-1"
              role="group"
              aria-label={copy.billingToggle.monthly}
            >
              <button
                type="button"
                onClick={() => setBillingMode("monthly")}
                aria-pressed={billingMode === "monthly"}
                className={cn(
                  "min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors",
                  billingMode === "monthly"
                    ? "bg-[var(--plat-accent)] text-[var(--plat-accent-fg)] shadow-2xs"
                    : "text-[var(--plat-fg-muted)] hover:text-[var(--plat-fg)]"
                )}
              >
                {copy.billingToggle.monthly}
              </button>
              <button
                type="button"
                onClick={() => setBillingMode("annual")}
                aria-pressed={billingMode === "annual"}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors",
                  billingMode === "annual"
                    ? "bg-[var(--plat-accent)] text-[var(--plat-accent-fg)] shadow-2xs"
                    : "text-[var(--plat-fg-muted)] hover:text-[var(--plat-fg)]"
                )}
              >
                <span>{copy.billingToggle.annual}</span>
                <span
                  className="rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors"
                  style={
                    billingMode === "annual"
                      ? {
                          backgroundColor: "var(--plat-badge-active-bg)",
                          borderColor: "var(--plat-badge-active-border)",
                          color: "var(--plat-badge-active-fg)",
                        }
                      : {
                          backgroundColor: "var(--plat-badge-bg)",
                          borderColor: "var(--plat-badge-border)",
                          color: "var(--plat-badge-fg)",
                        }
                  }
                >
                  {copy.billingToggle.annualBadge}
                </span>
              </button>
            </div>

            <div className="inline-flex items-center gap-2">
              <span className="text-xs font-medium text-[var(--plat-fg-subtle)]">
                {copy.currencyLabel}
              </span>
              <CurrencySwitcher currency={currency} />
            </div>
          </div>

          {!settings.show_prices && (
            <p className="mt-3 text-xs font-medium text-[var(--plat-fg-muted)]">
              {copy.hiddenPricePaymentNote}
            </p>
          )}
        </div>

        {/* 3 Tarjetas */}
        <div className="mx-auto mt-10 grid max-w-6xl gap-6 lg:grid-cols-3 lg:items-stretch">
          {/* 1. Plan Base */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 sm:p-7">
            <div>
              <div className="flex min-h-7 items-center justify-between gap-2">
                <span className="rounded-full border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-3 py-1 text-xs font-bold text-[var(--plat-fg)] uppercase">
                  {copy.basic.name}
                </span>
                <span className="text-xs font-semibold text-[var(--plat-fg-subtle)] uppercase">
                  {copy.basic.badge}
                </span>
              </div>

              <PlanPriceDisplay
                monthlyAmount={basicAmount}
                showPrices={settings.show_prices}
                billingMode={billingMode}
                currency={currency}
                locale={locale}
                monthlyPeriodLabel={monthlyPeriodLabel}
                annualPeriodLabel={annualPeriodLabel}
                consultPriceLabel={copy.consultPrice}
                savingsPrefix={copy.savingsPrefix}
                savingsSuffix={copy.savingsSuffix}
              />

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--plat-fg-muted)] lg:min-h-[68px]">
                {basicForWho}
              </p>

              <ul className="mt-6 divide-y divide-[var(--plat-border)] border-t border-[var(--plat-border)] pt-3 text-sm">
                {cardRows.map((row) => (
                  <li
                    key={row.key}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="leading-snug text-[var(--plat-fg-muted)]">
                      {row.feature}
                    </span>
                    {typeof row.basic === "boolean" ? (
                      row.basic ? (
                        <Check className="size-4 shrink-0 text-[var(--plat-accent-ink)]" aria-hidden="true" />
                      ) : (
                        <X className="size-4 shrink-0 text-[var(--plat-fg-subtle)]/45" aria-hidden="true" />
                      )
                    ) : (
                      <span className="shrink-0 rounded-full border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[var(--plat-fg)]">
                        {row.basic}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <PlanCtaButton
                planKey="BASICO"
                planLabel={copy.basic.name}
                billingMode={billingMode}
                ctaLabel={copy.basic.cta}
                waMessage={
                  billingMode === "annual"
                    ? whatsappMessages.planBasicAnnual
                    : whatsappMessages.planBasicMonthly
                }
                whatsapp={settings.sales_whatsapp}
                email={settings.sales_email}
                locale={locale}
              />
            </div>
          </div>

          {/* 2. Plan Club (Destacado central) */}
          <div className="relative flex flex-col justify-between rounded-2xl bg-[var(--plat-surface)] p-6 shadow-md ring-2 ring-[#192484] sm:p-7 dark:ring-[#4260E6]">
            <div>
              <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--plat-accent-ink)] uppercase">
                  {copy.club.name}
                </span>
                <span className="rounded-full bg-[var(--plat-accent)] px-3 py-1 text-xs font-bold text-[var(--plat-accent-fg)] uppercase">
                  {copy.club.badge}
                </span>
              </div>

              <PlanPriceDisplay
                monthlyAmount={clubAmount}
                showPrices={settings.show_prices}
                billingMode={billingMode}
                currency={currency}
                locale={locale}
                monthlyPeriodLabel={monthlyPeriodLabel}
                annualPeriodLabel={annualPeriodLabel}
                consultPriceLabel={copy.consultPrice}
                savingsPrefix={copy.savingsPrefix}
                savingsSuffix={copy.savingsSuffix}
              />

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--plat-fg-muted)] lg:min-h-[68px]">
                {clubForWho}
              </p>

              <ul className="mt-6 divide-y divide-[var(--plat-border)] border-t border-[var(--plat-border)] pt-3 text-sm">
                {cardRows.map((row) => (
                  <li
                    key={row.key}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="leading-snug text-[var(--plat-fg-muted)]">
                      {row.feature}
                    </span>
                    {typeof row.club === "boolean" ? (
                      row.club ? (
                        <Check className="size-4 shrink-0 text-[var(--plat-accent-ink)]" aria-hidden="true" />
                      ) : (
                        <X className="size-4 shrink-0 text-[var(--plat-fg-subtle)]/45" aria-hidden="true" />
                      )
                    ) : (
                      <span className="shrink-0 rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[var(--plat-accent-ink)]">
                        {row.club}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <PlanCtaButton
                planKey="CLUB"
                planLabel={copy.club.name}
                billingMode={billingMode}
                ctaLabel={copy.club.cta}
                waMessage={
                  billingMode === "annual"
                    ? whatsappMessages.planClubAnnual
                    : whatsappMessages.planClubMonthly
                }
                whatsapp={settings.sales_whatsapp}
                email={settings.sales_email}
                locale={locale}
                highlighted
              />
            </div>
          </div>

          {/* 3. Plan Pro */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-6 sm:p-7">
            <div>
              <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-3 py-1 text-xs font-bold text-[var(--plat-fg)] uppercase">
                  {copy.pro.name}
                </span>
                <span className="text-xs font-semibold text-[var(--plat-fg-subtle)] uppercase">
                  {copy.pro.badge}
                </span>
              </div>

              <PlanPriceDisplay
                monthlyAmount={proAmount}
                showPrices={settings.show_prices}
                billingMode={billingMode}
                currency={currency}
                locale={locale}
                monthlyPeriodLabel={monthlyPeriodLabel}
                annualPeriodLabel={annualPeriodLabel}
                consultPriceLabel={copy.consultPrice}
                savingsPrefix={copy.savingsPrefix}
                savingsSuffix={copy.savingsSuffix}
              />

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--plat-fg-muted)] lg:min-h-[68px]">
                {proForWho}
              </p>

              <ul className="mt-6 divide-y divide-[var(--plat-border)] border-t border-[var(--plat-border)] pt-3 text-sm">
                {cardRows.map((row) => (
                  <li
                    key={row.key}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="leading-snug text-[var(--plat-fg-muted)]">
                      {row.feature}
                    </span>
                    {typeof row.pro === "boolean" ? (
                      row.pro ? (
                        <Check className="size-4 shrink-0 text-[var(--plat-accent-ink)]" aria-hidden="true" />
                      ) : (
                        <X className="size-4 shrink-0 text-[var(--plat-fg-subtle)]/45" aria-hidden="true" />
                      )
                    ) : (
                      <span className="shrink-0 rounded-full border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[var(--plat-fg)]">
                        {row.pro}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <PlanCtaButton
                planKey="PRO"
                planLabel={copy.pro.name}
                billingMode={billingMode}
                ctaLabel={copy.pro.cta}
                waMessage={
                  billingMode === "annual"
                    ? whatsappMessages.planProAnnual
                    : whatsappMessages.planProMonthly
                }
                whatsapp={settings.sales_whatsapp}
                email={settings.sales_email}
                locale={locale}
              />
            </div>
          </div>
        </div>

        {/* Bloque opcional: Gestión Delegada por Grex */}
        <div className="mx-auto mt-6 max-w-6xl rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <span className="inline-flex items-center rounded-full border border-[var(--plat-accent-border)] bg-[var(--plat-accent-soft)] px-3 py-1 text-[11px] font-bold tracking-wide text-[var(--plat-accent-ink)] uppercase">
                {copy.delegatedService.badge}
              </span>
              <h3 className="pt-1 text-base font-bold text-[var(--plat-fg)] sm:text-lg">
                {copy.delegatedService.title}
              </h3>
              <p className="max-w-3xl text-sm leading-relaxed text-[var(--plat-fg-muted)]">
                {copy.delegatedService.description}
              </p>
            </div>

            <div className="shrink-0">
              {delegatedHref ? (
                <TrackedCtaLink
                  href={delegatedHref}
                  target={
                    delegatedHref.startsWith("http") ? "_blank" : undefined
                  }
                  rel={
                    delegatedHref.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  eventName="landing_plan_cta_click"
                  eventParams={{ plan: "DELEGATED_SERVICE", locale }}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-5 text-sm font-semibold whitespace-nowrap text-[var(--plat-fg)] transition-colors hover:border-[#192484] hover:bg-[#192484] hover:text-white lg:w-auto dark:hover:border-[#4260E6] dark:hover:bg-[#4260E6]"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {copy.delegatedService.cta}
                </TrackedCtaLink>
              ) : (
                <span className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-5 text-sm font-medium text-[var(--plat-fg-subtle)] lg:w-auto">
                  {copy.delegatedService.cta}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Desplegable discreto de detalle completo (cerrado por defecto) */}
        <div className="mx-auto mt-6 max-w-6xl">
          <div className="rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)]">
            <button
              type="button"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-[var(--plat-fg)] transition-colors hover:text-[var(--plat-accent-ink)]"
            >
              <span>{copy.detailsToggleLabel}</span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-[var(--plat-accent-ink)] transition-transform duration-200",
                  detailsOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            {detailsOpen && (
              <div className="overflow-x-auto border-t border-[var(--plat-border)] px-5 py-4">
                <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[var(--plat-border)] text-[var(--plat-fg-subtle)]">
                      <th className="pb-2.5 font-semibold">{copy.detailsColFeature}</th>
                      <th className="pb-2.5 font-semibold">{copy.basic.name}</th>
                      <th className="pb-2.5 font-semibold text-[var(--plat-accent-ink)]">
                        {copy.club.name}
                      </th>
                      <th className="pb-2.5 font-semibold">{copy.pro.name}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--plat-border)]">
                    {copy.detailsRows.map((row) => (
                      <tr key={row.feature}>
                        <td className="py-2.5 pr-4 font-medium text-[var(--plat-fg)]">
                          {row.feature}
                        </td>
                        <td className="py-2.5 pr-4 text-[var(--plat-fg-muted)]">
                          <DetailCellValue value={row.basic} />
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-[var(--plat-fg)]">
                          <DetailCellValue value={row.club} />
                        </td>
                        <td className="py-2.5 font-medium text-[var(--plat-fg)]">
                          <DetailCellValue value={row.pro} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Franja de garantías minimalista */}
        <div className="mx-auto mt-6 flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5 rounded-xl border border-[var(--plat-border)] bg-[var(--plat-surface)] px-4 py-3.5 text-xs font-medium text-[var(--plat-fg-muted)]">
          {guaranteeItems.map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              <Check className="size-3.5 shrink-0 text-[var(--plat-accent-ink)]" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>

        {locale === "es-AR" && settings.pricing_note && (
          <p className="mt-4 text-center text-xs text-[var(--plat-fg-muted)]">
            {settings.pricing_note}
          </p>
        )}
      </div>
    </section>
  );
}
