import { ADMIN_CLUB_COPY, type AdminClubCopy } from "./admin-club";
import { LANDING_COPY, type LandingCopy } from "./landing";
import { LOGIN_COPY, type LoginCopy } from "./login";
import { PUBLIC_CLUB_COPY, type PublicClubCopy } from "./public-club";
import { normalizeLocale, type AppLocale } from "./types";

export * from "./types";
export type { LandingCopy } from "./landing";
export type { LoginCopy } from "./login";
export type { PublicClubCopy } from "./public-club";
export type { AdminClubCopy } from "./admin-club";

export function getLandingCopy(locale: unknown): LandingCopy {
  return LANDING_COPY[normalizeLocale(locale)];
}

export function getLoginCopy(locale: unknown): LoginCopy {
  return LOGIN_COPY[normalizeLocale(locale)];
}

export function getPublicClubCopy(locale: unknown): PublicClubCopy {
  return PUBLIC_CLUB_COPY[normalizeLocale(locale)];
}

export function getAdminClubCopy(locale: unknown): AdminClubCopy {
  return ADMIN_CLUB_COPY[normalizeLocale(locale)];
}

export function getLocaleFromSearchParam(
  raw: string | string[] | undefined
): AppLocale | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "es-AR" || value === "es-ES" || value === "en") return value;
  return null;
}
