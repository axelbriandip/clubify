export const CLUB_THEMES = ["light", "dark"] as const;
export type ClubThemeMode = (typeof CLUB_THEMES)[number];

export const LOGO_ON_LIGHT_MODES = ["auto", "original", "black", "white"] as const;
export type LogoOnLightMode = (typeof LOGO_ON_LIGHT_MODES)[number];

export const LOGO_ON_DARK_MODES = ["auto", "original", "white", "black"] as const;
export type LogoOnDarkMode = (typeof LOGO_ON_DARK_MODES)[number];

export type ClubLogoInput = {
  logo_original_url?: string | null;
  logo_white_url?: string | null;
  logo_black_url?: string | null;
  logo_on_light?: LogoOnLightMode | string | null;
  logo_on_dark?: LogoOnDarkMode | string | null;
};

function cleanUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Resuelve la URL del escudo del club según el tono de superficie (`light` o `dark`)
 * y las preferencias manuales/automáticas (`logo_on_light` / `logo_on_dark`).
 */
export function resolveClubLogo(
  club: ClubLogoInput,
  surfaceTone: "light" | "dark"
): string | null {
  const original = cleanUrl(club.logo_original_url);
  const white = cleanUrl(club.logo_white_url);
  const black = cleanUrl(club.logo_black_url);

  const preference =
    surfaceTone === "dark"
      ? (club.logo_on_dark ?? "auto")
      : (club.logo_on_light ?? "auto");

  if (preference === "original") {
    return original ?? (surfaceTone === "dark" ? white ?? black : black ?? white);
  }
  if (preference === "white") {
    return white ?? original ?? black;
  }
  if (preference === "black") {
    return black ?? original ?? white;
  }

  // Modo automático ('auto')
  if (surfaceTone === "dark") {
    return white ?? original ?? black;
  }
  return original ?? black ?? white;
}
