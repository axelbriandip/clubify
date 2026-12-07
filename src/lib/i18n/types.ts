export const APP_LOCALES = ["es-AR", "es-ES", "en"] as const;
export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "es-AR";

export const APP_CURRENCIES = ["ARS", "USD"] as const;
export type AppCurrency = (typeof APP_CURRENCIES)[number];

export const DEFAULT_CURRENCY: AppCurrency = "ARS";

export const LOCALE_META: Record<
  AppLocale,
  {
    code: AppLocale;
    shortLabel: string;
    label: string;
    htmlLang: string;
    intlLocale: string;
    defaultCurrency: AppCurrency;
  }
> = {
  "es-AR": {
    code: "es-AR",
    shortLabel: "AR",
    label: "Español (Argentina / LATAM)",
    htmlLang: "es-AR",
    intlLocale: "es-AR",
    defaultCurrency: "ARS",
  },
  "es-ES": {
    code: "es-ES",
    shortLabel: "ES",
    label: "Español (España)",
    htmlLang: "es-ES",
    intlLocale: "es-ES",
    defaultCurrency: "USD",
  },
  en: {
    code: "en",
    shortLabel: "EN",
    label: "English",
    htmlLang: "en",
    intlLocale: "en-US",
    defaultCurrency: "USD",
  },
};

export function isAppLocale(value: unknown): value is AppLocale {
  return (
    typeof value === "string" &&
    (APP_LOCALES as readonly string[]).includes(value)
  );
}

export function normalizeLocale(value: unknown): AppLocale {
  return isAppLocale(value) ? value : DEFAULT_LOCALE;
}

export function isAppCurrency(value: unknown): value is AppCurrency {
  return (
    typeof value === "string" &&
    (APP_CURRENCIES as readonly string[]).includes(value)
  );
}

export function normalizeCurrency(value: unknown): AppCurrency {
  return isAppCurrency(value) ? value : DEFAULT_CURRENCY;
}
