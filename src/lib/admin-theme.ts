import type { CSSProperties } from "react";
import { getContrastForeground } from "@/lib/public-helpers";

type Rgb = [number, number, number];

const LIGHT_SURFACE_RGB: Rgb = [255, 255, 255]; // #ffffff
const DARK_SURFACE_RGB: Rgb = [24, 24, 27]; // #18181b (zinc-900)
const DARK_INK_RGB: Rgb = [9, 9, 11]; // #09090b (zinc-950)
const LIGHT_INK_RGB: Rgb = [250, 250, 250]; // #fafafa (zinc-50)

function parseHexRgb(hex: string | null | undefined): Rgb | null {
  if (!hex) return null;
  const m = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!m) return null;
  const int = parseInt(m[1], 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function rgbToHex(rgb: Rgb): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

function mixRgb(a: Rgb, b: Rgb, weightB: number): Rgb {
  const wA = 1 - weightB;
  return [
    a[0] * wA + b[0] * weightB,
    a[1] * wA + b[1] * weightB,
    a[2] * wA + b[2] * weightB,
  ];
}

function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function pickBestFg(bg: Rgb): string {
  const cWhite = contrastRatio(bg, LIGHT_SURFACE_RGB);
  const cDark = contrastRatio(bg, DARK_INK_RGB);
  return cWhite >= cDark ? "#ffffff" : "#09090b";
}

function ensureContrastOnLight(primary: Rgb, secondary: Rgb | null): Rgb {
  if (contrastRatio(primary, LIGHT_SURFACE_RGB) >= 4.5) return primary;
  if (secondary && contrastRatio(secondary, LIGHT_SURFACE_RGB) >= 4.5) {
    return secondary;
  }
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(primary, DARK_INK_RGB, step / 16);
    if (contrastRatio(mixed, LIGHT_SURFACE_RGB) >= 4.8) return mixed;
  }
  return DARK_INK_RGB;
}

function ensureContrastOnDark(primary: Rgb, secondary: Rgb | null): Rgb {
  if (contrastRatio(primary, DARK_SURFACE_RGB) >= 4.5) return primary;
  if (secondary && contrastRatio(secondary, DARK_SURFACE_RGB) >= 4.5) {
    return secondary;
  }
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(primary, LIGHT_INK_RGB, step / 16);
    if (contrastRatio(mixed, DARK_SURFACE_RGB) >= 4.8) return mixed;
  }
  return LIGHT_INK_RGB;
}

function resolveButtonOnLight(
  primary: Rgb,
  secondary: Rgb | null
): { bg: string; hover: string; fg: string } {
  let bg = primary;
  if (contrastRatio(bg, LIGHT_SURFACE_RGB) < 3.0) {
    if (secondary && contrastRatio(secondary, LIGHT_SURFACE_RGB) >= 3.0) {
      bg = secondary;
    } else {
      let resolved: Rgb = DARK_INK_RGB;
      for (let step = 1; step <= 16; step++) {
        const mixed = mixRgb(primary, DARK_INK_RGB, step / 16);
        if (contrastRatio(mixed, LIGHT_SURFACE_RGB) >= 3.2) {
          resolved = mixed;
          break;
        }
      }
      bg = resolved;
    }
  }
  const hover =
    relativeLuminance(bg) < 0.08
      ? mixRgb(bg, LIGHT_INK_RGB, 0.14)
      : mixRgb(bg, DARK_INK_RGB, 0.14);

  return {
    bg: rgbToHex(bg),
    hover: rgbToHex(hover),
    fg: pickBestFg(bg),
  };
}

function resolveButtonOnDark(
  primary: Rgb,
  secondary: Rgb | null
): { bg: string; hover: string; fg: string } {
  let bg = primary;
  if (contrastRatio(bg, DARK_SURFACE_RGB) < 3.0) {
    if (secondary && contrastRatio(secondary, DARK_SURFACE_RGB) >= 3.0) {
      bg = secondary;
    } else {
      let resolved: Rgb = LIGHT_INK_RGB;
      for (let step = 1; step <= 16; step++) {
        const mixed = mixRgb(primary, LIGHT_INK_RGB, step / 16);
        if (contrastRatio(mixed, DARK_SURFACE_RGB) >= 3.2) {
          resolved = mixed;
          break;
        }
      }
      bg = resolved;
    }
  }
  const hover =
    relativeLuminance(bg) > 0.72
      ? mixRgb(bg, DARK_INK_RGB, 0.12)
      : mixRgb(bg, LIGHT_INK_RGB, 0.14);

  return {
    bg: rgbToHex(bg),
    hover: rgbToHex(hover),
    fg: pickBestFg(bg),
  };
}

export type AdminClubTheme = {
  primary: string;
  secondary: string;
  primaryFg: string;
  accentLight: string;
  accentDark: string;
  btnLight: { bg: string; hover: string; fg: string };
  btnDark: { bg: string; hover: string; fg: string };
  isVeryDark: boolean;
  isVeryLight: boolean;
};

export function getAdminClubTheme(
  primaryColor: string | null | undefined,
  secondaryColor: string | null | undefined
): AdminClubTheme {
  const primaryRgb = parseHexRgb(primaryColor) ?? DARK_INK_RGB;
  const primary = rgbToHex(primaryRgb);
  const parsedSecondary = parseHexRgb(secondaryColor);
  const secondaryRgb = parsedSecondary ?? [63, 63, 70];
  const secondary = rgbToHex(secondaryRgb);

  const lum = relativeLuminance(primaryRgb);
  const accentLightRgb = ensureContrastOnLight(primaryRgb, parsedSecondary);
  const accentDarkRgb = ensureContrastOnDark(primaryRgb, parsedSecondary);

  return {
    primary,
    secondary,
    primaryFg: getContrastForeground(primary),
    accentLight: rgbToHex(accentLightRgb),
    accentDark: rgbToHex(accentDarkRgb),
    btnLight: resolveButtonOnLight(primaryRgb, parsedSecondary),
    btnDark: resolveButtonOnDark(primaryRgb, parsedSecondary),
    isVeryDark: lum < 0.06,
    isVeryLight: lum > 0.82,
  };
}

export function getAdminClubCssVarMap(
  primaryColor: string | null | undefined,
  secondaryColor: string | null | undefined
): Record<string, string> {
  const t = getAdminClubTheme(primaryColor, secondaryColor);
  const lightRgb = parseHexRgb(t.accentLight) ?? DARK_INK_RGB;
  const darkRgb = parseHexRgb(t.accentDark) ?? LIGHT_INK_RGB;

  return {
    "--admin-club-primary": t.primary,
    "--admin-club-secondary": t.secondary,
    "--admin-club-primary-fg": t.primaryFg,
    "--admin-club-btn-bg-light": t.btnLight.bg,
    "--admin-club-btn-bg-hover-light": t.btnLight.hover,
    "--admin-club-btn-fg-light": t.btnLight.fg,
    "--admin-club-btn-bg-dark": t.btnDark.bg,
    "--admin-club-btn-bg-hover-dark": t.btnDark.hover,
    "--admin-club-btn-fg-dark": t.btnDark.fg,
    "--admin-club-accent-light": t.accentLight,
    "--admin-club-accent-dark": t.accentDark,
    "--admin-club-soft-light": `rgba(${Math.round(lightRgb[0])}, ${Math.round(lightRgb[1])}, ${Math.round(lightRgb[2])}, 0.10)`,
    "--admin-club-soft-dark": `rgba(${Math.round(darkRgb[0])}, ${Math.round(darkRgb[1])}, ${Math.round(darkRgb[2])}, 0.16)`,
    "--admin-club-border-light": `rgba(${Math.round(lightRgb[0])}, ${Math.round(lightRgb[1])}, ${Math.round(lightRgb[2])}, 0.24)`,
    "--admin-club-border-dark": `rgba(${Math.round(darkRgb[0])}, ${Math.round(darkRgb[1])}, ${Math.round(darkRgb[2])}, 0.30)`,
  };
}

export function getAdminClubCssVars(
  primaryColor: string | null | undefined,
  secondaryColor: string | null | undefined
): CSSProperties {
  return getAdminClubCssVarMap(primaryColor, secondaryColor) as CSSProperties;
}
