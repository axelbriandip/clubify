import "server-only";
import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  isAppCurrency,
  isAppLocale,
  type AppCurrency,
  type AppLocale,
} from "./types";

export const LOCALE_COOKIE = "clubify_locale";
export const CURRENCY_COOKIE = "clubify_currency";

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
