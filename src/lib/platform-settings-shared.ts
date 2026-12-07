import type { AppCurrency, AppLocale } from "@/lib/i18n/types";

export type PlatformSettings = {
  id: number;
  sales_whatsapp: string | null;
  sales_email: string | null;
  instagram_url: string | null;
  show_prices: boolean;
  basic_price_ars: number | null;
  pro_price_ars: number | null;
  basic_price_usd: number | null;
  pro_price_usd: number | null;
  billing_period_label: string;
  trial_days: number | null;
  pricing_note: string | null;
  demo_club_slug: string | null;
  updated_at: string;
};

export type DemoClubPreview = {
  name: string;
  short_name: string | null;
  slug: string;
  logo_original_url: string | null;
  logo_white_url: string | null;
  primary_color: string;
  secondary_color: string | null;
};

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  id: 1,
  sales_whatsapp: null,
  sales_email: null,
  instagram_url: null,
  show_prices: true,
  basic_price_ars: null,
  pro_price_ars: null,
  basic_price_usd: null,
  pro_price_usd: null,
  billing_period_label: "por mes",
  trial_days: 14,
  pricing_note: "Sin costos de instalación · Pago por transferencia",
  demo_club_slug: "santa-casaca-fc",
  updated_at: "",
};

export function cleanWhatsAppDigits(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 6) return null;
  return digits;
}

export function buildPlatformWhatsAppUrl(
  rawPhone: string | null | undefined,
  text?: string
): string | null {
  const digits = cleanWhatsAppDigits(rawPhone);
  if (!digits) return null;
  const base = `https://api.whatsapp.com/send?phone=${digits}`;
  if (text && text.trim()) {
    return `${base}&text=${encodeURIComponent(text.trim())}`;
  }
  return base;
}

export function buildPlatformMailtoUrl(
  rawEmail: string | null | undefined,
  subject?: string,
  body?: string
): string | null {
  const clean = rawEmail?.trim();
  if (!clean) return null;
  const params = new URLSearchParams();
  if (subject?.trim()) params.set("subject", subject.trim());
  if (body?.trim()) params.set("body", body.trim());
  const qs = params.toString();
  return qs ? `mailto:${clean}?${qs}` : `mailto:${clean}`;
}

const arsIntegerFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatPlatformPriceARS(value: number): string {
  return arsIntegerFormatter.format(value);
}

export function formatPlatformPrice(
  value: number,
  currency: AppCurrency,
  locale: AppLocale = "es-AR"
): string {
  if (currency === "ARS") {
    return arsIntegerFormatter.format(value);
  }
  const intlLocale = locale === "en" ? "en-US" : locale;
  const formatted = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(value);
  return `US${formatted}`;
}
