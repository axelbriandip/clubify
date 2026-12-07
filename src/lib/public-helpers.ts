import type { CSSProperties } from "react";
import {
  SECTION_BANNER_KEYS,
  type ClubStatus,
  type DisciplineRole,
  type PlanType,
  type SectionBannerKey,
  type SectionBannerSlot,
  type SectionBanners,
  type SquadMember,
} from "@/lib/clubs";
import { APP_TIME_ZONE, formatDate } from "@/lib/format";

import { normalizeKnownPublicRoute } from "@/lib/public-routes";

export const PUBLIC_CLUB_COLUMNS =
  "id, name, short_name, slug, plan_type, status, logo_original_url, logo_white_url, logo_black_url, primary_color, secondary_color, featured_category_id, section_banner_url, section_banners";

export type PublicClub = {
  id: string;
  name: string;
  short_name: string | null;
  slug: string;
  plan_type: PlanType;
  status: ClubStatus;
  logo_original_url: string | null;
  logo_white_url: string | null;
  logo_black_url: string | null;
  primary_color: string;
  secondary_color: string | null;
  featured_category_id: string | null;
  section_banner_url: string | null;
  section_banners: SectionBanners | null;
};

export type ClubTheme = {
  primary: string;
  secondary: string;
  primaryFg: string;
  secondaryFg: string;
  primaryIsDark: boolean;
  secondaryIsDark: boolean;
  primarySoft: string;
  primaryBorder: string;
  accentInk: string;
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
const STADIUM_BASE_RGB: [number, number, number] = [9, 14, 26]; // #090e1a

function computeAccentInk(rgb: [number, number, number]): string {
  if (contrastRatio(rgb, CANVAS_LIGHT_RGB) >= 4.5) {
    return rgbToHex(rgb);
  }
  // Oscurece gradualmente preservando el matiz hasta alcanzar >= 4.8:1 sobre #f8fafc
  for (let step = 1; step <= 16; step++) {
    const mixed = mixRgb(rgb, STADIUM_BASE_RGB, step / 16);
    if (contrastRatio(mixed, CANVAS_LIGHT_RGB) >= 4.8) {
      return rgbToHex(mixed);
    }
  }
  return "#0f172a";
}

export function isDarkHexColor(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return true;
  // Umbral WCAG entre blanco (#ffffff) y texto oscuro (#0f172a)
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

  // Mayor presencia del color del club en la superficie oscura, garantizando contraste >= 7:1 con blanco
  const mixWeight = isVeryLightPrimary ? 0.12 : 0.28;
  const surfaceDark = rgbToHex(mixRgb(STADIUM_BASE_RGB, primaryRgb, mixWeight));
  const accentInk = computeAccentInk(primaryRgb);
  // Tinte protegido para duotono con mix-blend-multiply: si el color es muy claro, usa versión oscurecida
  const duotoneTint =
    relativeLuminance(primaryRgb) > 0.55 ? accentInk : primary;

  return {
    primary,
    secondary,
    primaryFg: getContrastForeground(primary),
    secondaryFg: getContrastForeground(secondary),
    primaryIsDark,
    secondaryIsDark: isDarkHexColor(secondary),
    primarySoft,
    primaryBorder,
    accentInk,
    surfaceDark,
    duotoneTint,
  };
}

export function pickClubCrest(
  club: Pick<
    PublicClub,
    "logo_original_url" | "logo_white_url" | "logo_black_url"
  >,
  surface: "dark" | "light"
): string | null {
  if (surface === "dark") {
    return (
      club.logo_white_url ??
      club.logo_original_url ??
      club.logo_black_url ??
      null
    );
  }
  return (
    club.logo_original_url ??
    club.logo_black_url ??
    club.logo_white_url ??
    null
  );
}

export function getClubInitials(
  club: Pick<PublicClub, "name" | "short_name">
): string {
  const source = (club.short_name || club.name || "CL").trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function sanitizeExternalHttpUrl(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol === "http:" || u.protocol === "https:") {
      return u.toString();
    }
  } catch {
    // URL inválida
  }
  return null;
}

export function resolveHeroButtonHref(
  slug: string,
  buttonUrl: string | null | undefined
): { href: string; external: boolean } | null {
  if (!buttonUrl) return null;
  const trimmed = normalizeKnownPublicRoute(buttonUrl.trim());
  if (!trimmed) return null;

  if (trimmed === "#sponsors") {
    return { href: "#sponsors", external: false };
  }
  if (trimmed.startsWith("#") && /^#[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return { href: trimmed, external: false };
  }
  if (trimmed === "/") {
    return { href: `/${slug}`, external: false };
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { href: `/${slug}${trimmed}`, external: false };
  }

  const safeExternal = sanitizeExternalHttpUrl(trimmed);
  if (safeExternal) {
    return { href: safeExternal, external: true };
  }
  return null;
}

export function pickClubIconUrl(
  club: Pick<
    PublicClub,
    "logo_original_url" | "logo_white_url" | "logo_black_url"
  >
): string | null {
  return (
    sanitizeExternalHttpUrl(club.logo_original_url) ??
    sanitizeExternalHttpUrl(club.logo_white_url) ??
    sanitizeExternalHttpUrl(club.logo_black_url) ??
    null
  );
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num * 100) / 100));
}

export function normalizeSectionBannerSlot(
  raw: Partial<SectionBannerSlot> | null | undefined
): SectionBannerSlot | null {
  if (!raw || typeof raw !== "object") return null;
  const safeUrl = sanitizeExternalHttpUrl(raw.url);
  if (!safeUrl) return null;
  return {
    url: safeUrl,
    x: clampNumber(raw.x, 0, 100, 50),
    y: clampNumber(raw.y, 0, 100, 50),
    zoom: clampNumber(raw.zoom, 1, 2, 1),
  };
}

export function normalizeSectionBanners(
  raw: unknown
): SectionBanners {
  const out: SectionBanners = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const record = raw as Record<string, unknown>;
  for (const key of SECTION_BANNER_KEYS) {
    const normalized = normalizeSectionBannerSlot(
      record[key] as Partial<SectionBannerSlot> | undefined
    );
    if (normalized) {
      out[key] = normalized;
    }
  }
  return out;
}

export function resolveSectionBanner(
  club: Pick<PublicClub, "section_banner_url" | "section_banners">,
  slot: SectionBannerKey
): SectionBannerSlot | null {
  const banners = normalizeSectionBanners(club.section_banners);
  const direct = banners[slot];
  if (direct) return direct;

  if (slot === "plantel_detalle" && banners.planteles) {
    return banners.planteles;
  }

  const fallbackUrl = sanitizeExternalHttpUrl(club.section_banner_url);
  if (fallbackUrl) {
    return { url: fallbackUrl, x: 50, y: 50, zoom: 1 };
  }
  return null;
}

export function getBannerImageStyle(banner: SectionBannerSlot): CSSProperties {
  return {
    objectPosition: `${banner.x}% ${banner.y}%`,
    transform: `scale(${banner.zoom})`,
    transformOrigin: `${banner.x}% ${banner.y}%`,
  };
}

export function getSiteBaseUrlFromEnv(): string | null {
  const safe = sanitizeExternalHttpUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (!safe) return null;
  return safe.replace(/\/+$/, "");
}

export function truncateAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen).trimEnd();
  const lastSpace = sliced.lastIndexOf(" ");
  const base = lastSpace > maxLen * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[.,;:!?-]+$/, "")}…`;
}

export function buildNewsExcerpt(
  summary: string | null | undefined,
  subtitle: string | null | undefined,
  content: string | null | undefined,
  maxLen = 140
): string | null {
  const firstParagraph = splitParagraphs(content)[0] ?? "";
  const source =
    (summary && summary.trim()) ||
    (subtitle && subtitle.trim()) ||
    firstParagraph;
  if (!source) return null;
  return truncateAtWordBoundary(source, maxLen);
}

export function buildNewsWhatsAppMessage(params: {
  clubName: string;
  title: string;
  excerpt?: string | null;
  categoryName?: string | null;
  url: string;
}): string {
  const cleanTitle = params.title
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  const cleanUrl = params.url.trim();
  const lines: string[] = [`\u{1F4F0} *${cleanTitle}*`];

  const cleanExcerpt = params.excerpt?.replace(/\*/g, "").trim();
  if (cleanExcerpt) {
    lines.push("", cleanExcerpt);
  }

  lines.push("", `\u2014 ${params.clubName.trim()}`);
  lines.push("", cleanUrl);

  return lines.join("\n");
}

export function buildNewsInstagramCaption(params: {
  clubName: string;
  title: string;
  excerpt?: string | null;
  categoryName?: string | null;
  url: string;
}): string {
  const cleanTitle = params.title
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  const cleanCategory = params.categoryName?.replace(/\*/g, "").trim();
  const cleanExcerpt = params.excerpt?.replace(/\*/g, "").trim();
  const cleanUrl = params.url.trim();

  const lines: string[] = [];
  if (cleanCategory) {
    lines.push(cleanCategory.toUpperCase());
  }
  lines.push(cleanTitle);

  if (cleanExcerpt) {
    lines.push("", cleanExcerpt);
  }

  lines.push("", `\u2014 ${params.clubName.trim()}`);
  lines.push("", cleanUrl);

  return lines.join("\n");
}

export function buildWhatsAppUrl(
  phone: string | null | undefined,
  text?: string
): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 6) return null;
  const base = `https://wa.me/${digits}`;
  if (text && text.trim()) {
    return `${base}?text=${encodeURIComponent(text.trim())}`;
  }
  return base;
}

export function resolveMembershipCta(
  joinUrlOrPhone: string | null | undefined,
  clubName: string
): { kind: "external" | "whatsapp"; href: string } | null {
  if (!joinUrlOrPhone) return null;
  const trimmed = joinUrlOrPhone.trim();
  if (!trimmed) return null;

  const external = sanitizeExternalHttpUrl(trimmed);
  if (external) {
    return { kind: "external", href: external };
  }

  const wa = buildWhatsAppUrl(
    trimmed,
    `Hola, quiero asociarme a ${clubName}`
  );
  if (wa) {
    return { kind: "whatsapp", href: wa };
  }
  return null;
}

export function splitParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const longDateFormatter = new Intl.DateTimeFormat("es-AR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Formatea una fecha ISO (`timestamptz` o `YYYY-MM-DD`) en español argentino. */
export function formatArgLongDate(iso: string | null | undefined): string {
  if (!iso) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso.trim())) {
    return formatDate(iso);
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return longDateFormatter.format(d);
}

export type SquadPlayerGroup = {
  key: string;
  label: string;
  members: SquadMember[];
};

function compareMembersByNumberAndName(a: SquadMember, b: SquadMember): number {
  if (a.jersey_number !== null && b.jersey_number !== null) {
    if (a.jersey_number !== b.jersey_number) {
      return a.jersey_number - b.jersey_number;
    }
  } else if (a.jersey_number !== null) {
    return -1;
  } else if (b.jersey_number !== null) {
    return 1;
  }
  const byLast = a.last_name.localeCompare(b.last_name, "es", {
    sensitivity: "base",
  });
  if (byLast !== 0) return byLast;
  return a.first_name.localeCompare(b.first_name, "es", {
    sensitivity: "base",
  });
}

function compareByName(a: SquadMember, b: SquadMember): number {
  const byLast = a.last_name.localeCompare(b.last_name, "es", {
    sensitivity: "base",
  });
  if (byLast !== 0) return byLast;
  return a.first_name.localeCompare(b.first_name, "es", {
    sensitivity: "base",
  });
}

/**
 * Agrupa jugadores por posición siguiendo el `display_order` de `discipline_roles`
 * para la disciplina activa; luego textos legacy (`role_id === null` con texto),
 * y al final quienes no tienen posición (`Sin posición`).
 * Ordena el Cuerpo Técnico por `display_order` de su cargo y luego apellido.
 */
export function groupSquadForPublic(
  members: SquadMember[],
  roles: DisciplineRole[],
  disciplineId: string | null
): {
  playerGroups: SquadPlayerGroup[];
  staff: SquadMember[];
} {
  const playerRoles = roles
    .filter(
      (r) =>
        r.member_type === "PLAYER" &&
        (!disciplineId || r.discipline_id === disciplineId)
    )
    .sort((a, b) => a.display_order - b.display_order || a.id.localeCompare(b.id));

  const staffRolesMap = new Map<string, DisciplineRole>(
    roles
      .filter(
        (r) =>
          r.member_type === "STAFF" &&
          (!disciplineId || r.discipline_id === disciplineId)
      )
      .map((r) => [r.id, r])
  );

  const playerRoleMap = new Map<string, DisciplineRole>(
    playerRoles.map((r) => [r.id, r])
  );

  const players = members.filter((m) => m.member_type === "PLAYER");
  const byRoleId = new Map<string, SquadMember[]>();
  const byLegacyText = new Map<string, SquadMember[]>();
  const unassigned: SquadMember[] = [];

  for (const player of players) {
    if (player.role_id && playerRoleMap.has(player.role_id)) {
      const list = byRoleId.get(player.role_id) ?? [];
      list.push(player);
      byRoleId.set(player.role_id, list);
    } else if (player.position_or_role && player.position_or_role.trim()) {
      const label = player.position_or_role.trim();
      const key = label.toLowerCase();
      const list = byLegacyText.get(key) ?? [];
      list.push(player);
      byLegacyText.set(key, list);
    } else {
      unassigned.push(player);
    }
  }

  const playerGroups: SquadPlayerGroup[] = [];

  for (const role of playerRoles) {
    const groupMembers = byRoleId.get(role.id);
    if (groupMembers && groupMembers.length > 0) {
      playerGroups.push({
        key: `role:${role.id}`,
        label: role.name,
        members: [...groupMembers].sort(compareMembersByNumberAndName),
      });
    }
  }

  const legacyEntries = Array.from(byLegacyText.entries()).sort((a, b) =>
    a[0].localeCompare(b[0], "es", { sensitivity: "base" })
  );
  for (const [key, groupMembers] of legacyEntries) {
    playerGroups.push({
      key: `legacy:${key}`,
      label: groupMembers[0].position_or_role!.trim(),
      members: [...groupMembers].sort(compareMembersByNumberAndName),
    });
  }

  if (unassigned.length > 0) {
    playerGroups.push({
      key: "unassigned",
      label: "Sin posición",
      members: [...unassigned].sort(compareMembersByNumberAndName),
    });
  }

  const staff = members
    .filter((m) => m.member_type === "STAFF")
    .sort((a, b) => {
      const ra = a.role_id ? staffRolesMap.get(a.role_id) : undefined;
      const rb = b.role_id ? staffRolesMap.get(b.role_id) : undefined;
      if (ra && rb && ra.display_order !== rb.display_order) {
        return ra.display_order - rb.display_order;
      }
      if (ra && !rb) return -1;
      if (!ra && rb) return 1;
      return compareByName(a, b);
    });

  return { playerGroups, staff };
}
