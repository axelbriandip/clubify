import type { AppCurrency, AppLocale } from "@/lib/i18n/types";

export type PlanFeatureValue = boolean | string;

export type PlanTaglinesConfig = {
  basico?: string;
  club?: string;
  pro?: string;
};

export type PlanFeatureConfigItem = {
  id: string;
  label: string;
  basico: PlanFeatureValue;
  club: PlanFeatureValue;
  pro: PlanFeatureValue;
};

export type LandingFaqConfigItem = {
  id: string;
  question: string;
  answer: string;
  is_active: boolean;
};

export type PlatformSettings = {
  id: number;
  sales_whatsapp: string | null;
  sales_email: string | null;
  instagram_url: string | null;
  show_prices: boolean;
  basic_price_ars: number | null;
  club_price_ars: number | null;
  pro_price_ars: number | null;
  basic_price_usd: number | null;
  club_price_usd: number | null;
  pro_price_usd: number | null;
  billing_period_label: string;
  trial_days: number | null;
  pricing_note: string | null;
  demo_club_slug: string | null;
  plan_taglines: PlanTaglinesConfig | null;
  plan_features: PlanFeatureConfigItem[] | null;
  landing_faqs: LandingFaqConfigItem[] | null;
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
  club_price_ars: null,
  pro_price_ars: null,
  basic_price_usd: null,
  club_price_usd: null,
  pro_price_usd: null,
  billing_period_label: "por mes",
  trial_days: 14,
  pricing_note: "Sin costos de instalación · Pago por transferencia",
  demo_club_slug: "santa-casaca-fc",
  plan_taglines: null,
  plan_features: null,
  landing_faqs: null,
  updated_at: "",
};

function sanitizeCellValue(raw: unknown): PlanFeatureValue | null {
  if (typeof raw === "boolean") return raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    return trimmed;
  }
  return null;
}

export function normalizePlanTaglines(
  raw: unknown
): PlanTaglinesConfig | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const next: PlanTaglinesConfig = {};
  for (const key of ["basico", "club", "pro"] as const) {
    if (typeof obj[key] === "string") {
      const clean = obj[key].trim();
      if (clean) next[key] = clean;
    }
  }
  return Object.keys(next).length > 0 ? next : null;
}

export function normalizePlanFeatures(
  raw: unknown
): PlanFeatureConfigItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const items: PlanFeatureConfigItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const obj = entry as Record<string, unknown>;
    const label = typeof obj.label === "string" ? obj.label.trim() : "";
    const basico = sanitizeCellValue(obj.basico);
    const club = sanitizeCellValue(obj.club);
    const pro = sanitizeCellValue(obj.pro);
    if (!label || basico === null || club === null || pro === null) continue;
    const id =
      typeof obj.id === "string" && obj.id.trim()
        ? obj.id.trim()
        : `feature-${i + 1}`;
    items.push({ id, label, basico, club, pro });
  }
  return items.length > 0 ? items : null;
}

export function normalizeLandingFaqs(
  raw: unknown
): LandingFaqConfigItem[] | null {
  if (!Array.isArray(raw)) return null;
  const items: LandingFaqConfigItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const obj = entry as Record<string, unknown>;
    const question =
      typeof obj.question === "string" ? obj.question.trim() : "";
    const answer = typeof obj.answer === "string" ? obj.answer.trim() : "";
    if (!question || !answer) continue;
    const id =
      typeof obj.id === "string" && obj.id.trim()
        ? obj.id.trim()
        : `faq-${i + 1}`;
    items.push({
      id,
      question,
      answer,
      is_active: obj.is_active !== false,
    });
  }
  return items.length > 0 ? items : null;
}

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
