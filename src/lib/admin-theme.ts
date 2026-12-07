import type { CSSProperties } from "react";
import { getContrastForeground } from "@/lib/public-helpers";

type Rgb = [number, number, number];

const LIGHT_SURFACE_RGB: Rgb = [255, 255, 255];
const DARK_SURFACE_RGB: Rgb = [24, 24, 27];
const SLATE_INK_RGB: Rgb = [15, 23, 42];
const LIGHT_INK_RGB: Rgb = [241, 245, 249];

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

function ensureContrastOnLight(rgb: Rgb): Rgb {
  if (contrastRatio(rgb, LIGHT_SURFACE_RGB) >= 4.5) return rgb;
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(rgb, SLATE_INK_RGB, step / 16);
    if (contrastRatio(mixed, LIGHT_SURFACE_RGB) >= 4.8) return mixed;
  }
  return SLATE_INK_RGB;
}

function ensureContrastOnDark(rgb: Rgb): Rgb {
  if (contrastRatio(rgb, DARK_SURFACE_RGB) >= 4.5) return rgb;
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(rgb, LIGHT_INK_RGB, step / 16);
    if (contrastRatio(mixed, DARK_SURFACE_RGB) >= 4.8) return mixed;
  }
  return LIGHT_INK_RGB;
}

export type AdminClubTheme = {
  primary: string;
  secondary: string;
  primaryFg: string;
  accentLight: string;
  accentDark: string;
  isVeryDark: boolean;
  isVeryLight: boolean;
};

export function getAdminClubTheme(
  primaryColor: string | null | undefined,
  secondaryColor: string | null | undefined
): AdminClubTheme {
  const primaryRgb = parseHexRgb(primaryColor) ?? SLATE_INK_RGB;
  const primary = rgbToHex(primaryRgb);
  const secondaryRgb = parseHexRgb(secondaryColor) ?? [51, 65, 85];
  const secondary = rgbToHex(secondaryRgb);

  const lum = relativeLuminance(primaryRgb);
  const accentLightRgb = ensureContrastOnLight(primaryRgb);
  const accentDarkRgb = ensureContrastOnDark(primaryRgb);

  return {
    primary,
    secondary,
    primaryFg: getContrastForeground(primary),
    accentLight: rgbToHex(accentLightRgb),
    accentDark: rgbToHex(accentDarkRgb),
    isVeryDark: lum < 0.06,
    isVeryLight: lum > 0.82,
  };
}

export function getAdminClubCssVars(
  primaryColor: string | null | undefined,
  secondaryColor: string | null | undefined
): CSSProperties {
  const t = getAdminClubTheme(primaryColor, secondaryColor);
  const lightRgb = parseHexRgb(t.accentLight) ?? SLATE_INK_RGB;
  const darkRgb = parseHexRgb(t.accentDark) ?? LIGHT_INK_RGB;

  return {
    "--admin-club-primary": t.primary,
    "--admin-club-secondary": t.secondary,
    "--admin-club-primary-fg": t.primaryFg,
    "--admin-club-accent-light": t.accentLight,
    "--admin-club-accent-dark": t.accentDark,
    "--admin-club-soft-light": `rgba(${Math.round(lightRgb[0])}, ${Math.round(lightRgb[1])}, ${Math.round(lightRgb[2])}, 0.10)`,
    "--admin-club-soft-dark": `rgba(${Math.round(darkRgb[0])}, ${Math.round(darkRgb[1])}, ${Math.round(darkRgb[2])}, 0.16)`,
    "--admin-club-border-light": `rgba(${Math.round(lightRgb[0])}, ${Math.round(lightRgb[1])}, ${Math.round(lightRgb[2])}, 0.24)`,
    "--admin-club-border-dark": `rgba(${Math.round(darkRgb[0])}, ${Math.round(darkRgb[1])}, ${Math.round(darkRgb[2])}, 0.30)`,
  } as CSSProperties;
}
