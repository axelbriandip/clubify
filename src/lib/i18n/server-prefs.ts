import "server-only";
import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  isAppCurrency,
  isAppLocale,
  normalizeLocale,
  type AppCurrency,
  type AppLocale,
} from "./types";

export const LOCALE_COOKIE = "clubify_locale";
export const CURRENCY_COOKIE = "clubify_currency";
export const ADMIN_LOCALE_COOKIE = "clubify_admin_locale";

export function getPublicClubLocaleCookieName(slug: string): string {
  const sanitized = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `clubify_club_locale_${sanitized || "default"}`;
}

export async function getLandingPreferences(searchParams?: {
  lang?: string | string[];
  currency?: string | string[];
}): Promise<{ locale: AppLocale; currency: AppCurrency }> {
  const cookieStore = await cookies();

  const paramLang = Array.isArray(searchParams?.lang)
    ? searchParams?.lang[0]
    : searchParams?.lang;
  const cookieLang = cookieStore.get(LOCALE_COOKIE)?.value;

  const locale: AppLocale = isAppLocale(paramLang)
    ? paramLang
    : isAppLocale(cookieLang)
      ? cookieLang
      : DEFAULT_LOCALE;

  const paramCurr = Array.isArray(searchParams?.currency)
    ? searchParams?.currency[0]
    : searchParams?.currency;
  const cookieCurr = cookieStore.get(CURRENCY_COOKIE)?.value;

  const currency: AppCurrency = isAppCurrency(paramCurr)
    ? paramCurr
    : isAppCurrency(cookieCurr)
      ? cookieCurr
      : LOCALE_META[locale].defaultCurrency;

  return { locale, currency };
}

export async function resolvePublicClubLocale(
  slug: string,
  defaultLocale?: unknown
): Promise<AppLocale> {
  const fallback = normalizeLocale(defaultLocale);
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(getPublicClubLocaleCookieName(slug))?.value;
    return isAppLocale(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}

export async function resolveAdminClubLocale(
  clubLocale?: unknown
): Promise<AppLocale> {
  const fallback = normalizeLocale(clubLocale);
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(ADMIN_LOCALE_COOKIE)?.value;
    return isAppLocale(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}
