export type ClubTheme = {
  primary: string;
  secondary: string;
  primaryFg: string;
  secondaryFg: string;
  primaryIsDark: boolean;
  secondaryIsDark: boolean;
  primarySoft: string;
  primaryBorder: string;
  primarySoftDark: string;
  primaryBorderDark: string;
  accentInk: string;
  accentOnLight: string;
  accentOnDark: string;
  surfaceDark: string;
  duotoneTint: string;
};

function parseHexRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!m) return null;
  const int = parseInt(m[1], 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function rgbToHex(rgb: [number, number, number]): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  weightB: number
): [number, number, number] {
  const wA = 1 - weightB;
  return [
    a[0] * wA + b[0] * weightB,
    a[1] * wA + b[1] * weightB,
    a[2] * wA + b[2] * weightB,
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(
  a: [number, number, number],
  b: [number, number, number]
): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const CANVAS_LIGHT_RGB: [number, number, number] = [248, 250, 252]; // #f8fafc
const CANVAS_DARK_RGB: [number, number, number] = [15, 23, 42]; // #0f172a
const STADIUM_BASE_RGB: [number, number, number] = [9, 14, 26]; // #090e1a
const LIGHT_TINT_TARGET_RGB: [number, number, number] = [241, 245, 249]; // #f1f5f9

function computeAccentOnLight(rgb: [number, number, number]): string {
  if (contrastRatio(rgb, CANVAS_LIGHT_RGB) >= 4.5) {
    return rgbToHex(rgb);
  }
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(rgb, STADIUM_BASE_RGB, step / 16);
    if (contrastRatio(mixed, CANVAS_LIGHT_RGB) >= 4.8) {
      return rgbToHex(mixed);
    }
  }
  return "#0f172a";
}

function computeAccentOnDark(rgb: [number, number, number]): string {
  if (contrastRatio(rgb, CANVAS_DARK_RGB) >= 4.5) {
    return rgbToHex(rgb);
  }
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(rgb, LIGHT_TINT_TARGET_RGB, step / 16);
    if (contrastRatio(mixed, CANVAS_DARK_RGB) >= 4.8) {
      return rgbToHex(mixed);
    }
  }
  return "#f1f5f9";
}

export function isDarkHexColor(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return true;
  return relativeLuminance(rgb) < 0.36;
}

export function getContrastForeground(hex: string): string {
  return isDarkHexColor(hex) ? "#ffffff" : "#0f172a";
}

export function getClubTheme(
  primaryColor: string,
  secondaryColor: string | null
): ClubTheme {
  const primary = parseHexRgb(primaryColor) ? primaryColor : "#0f172a";
  const primaryRgb = parseHexRgb(primary) ?? [15, 23, 42];
  const primaryIsDark = isDarkHexColor(primary);
  const fallbackSecondary = primaryIsDark ? "#334155" : "#0f172a";
  const secondary =
    secondaryColor && parseHexRgb(secondaryColor)
      ? secondaryColor
      : fallbackSecondary;

  const isVeryLightPrimary = relativeLuminance(primaryRgb) > 0.82;
  const primarySoft = isVeryLightPrimary
    ? "rgba(15, 23, 42, 0.06)"
    : `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, 0.10)`;
  const primaryBorder = isVeryLightPrimary
    ? "rgba(15, 23, 42, 0.16)"
    : `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, 0.24)`;

  const accentOnLight = computeAccentOnLight(primaryRgb);
  const accentOnDark = computeAccentOnDark(primaryRgb);
  const accentDarkRgb = parseHexRgb(accentOnDark) ?? [241, 245, 249];

  const primarySoftDark = `rgba(${accentDarkRgb[0]}, ${accentDarkRgb[1]}, ${accentDarkRgb[2]}, 0.16)`;
  const primaryBorderDark = `rgba(${accentDarkRgb[0]}, ${accentDarkRgb[1]}, ${accentDarkRgb[2]}, 0.32)`;

  const mixWeight = isVeryLightPrimary ? 0.12 : 0.28;
  const surfaceDark = rgbToHex(mixRgb(STADIUM_BASE_RGB, primaryRgb, mixWeight));
  const duotoneTint =
    relativeLuminance(primaryRgb) > 0.55 ? accentOnLight : primary;

  return {
    primary,
    secondary,
    primaryFg: getContrastForeground(primary),
    secondaryFg: getContrastForeground(secondary),
    primaryIsDark,
    secondaryIsDark: isDarkHexColor(secondary),
    primarySoft,
    primaryBorder,
    primarySoftDark,
    primaryBorderDark,
    accentInk: accentOnLight,
    accentOnLight,
    accentOnDark,
    surfaceDark,
    duotoneTint,
  };
}
