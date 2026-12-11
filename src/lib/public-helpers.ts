import type { CSSProperties } from "react";
import {
  SECTION_BANNER_KEYS,
  VISIBLE_SECTION_KEYS,
  type AuthorityGender,
  type ClubStatus,
  type DefaultNewsImageMode,
  type DisciplineRole,
  type DisciplineRoleGroup,
  type NewsItem,
  type PlanType,
  type SectionBannerKey,
  type SectionBannerSlot,
  type SectionBanners,
  type SquadMember,
  type SquadMemberGender,
  type VisibleSectionKey,
  type VisibleSections,
} from "@/lib/clubs";
import {
  resolveClubLogo,
  type ClubThemeMode,
  type LogoOnDarkMode,
  type LogoOnLightMode,
} from "@/lib/club-logo";
export {
  getClubTheme,
  getContrastForeground,
  isDarkHexColor,
  type ClubTheme,
} from "@/lib/club-theme";
import { APP_TIME_ZONE, formatDate } from "@/lib/format";
import { DEFAULT_LOCALE, LOCALE_META, type AppLocale } from "@/lib/i18n/types";
import { normalizeTimeZone } from "@/lib/timezones";

import { normalizeKnownPublicRoute } from "@/lib/public-routes";

export const PUBLIC_CLUB_COLUMNS =
  "id, name, short_name, slug, plan_type, status, logo_original_url, logo_white_url, logo_black_url, primary_color, secondary_color, featured_category_id, section_banner_url, section_banners, locale, timezone, default_theme, logo_on_light, logo_on_dark, footer_tagline, visible_sections, default_news_image_mode, default_news_image_url";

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
  locale?: AppLocale;
  timezone?: string;
  default_theme?: ClubThemeMode;
  logo_on_light?: LogoOnLightMode;
  logo_on_dark?: LogoOnDarkMode;
  footer_tagline?: string | null;
  visible_sections?: VisibleSections | null;
  default_news_image_mode?: DefaultNewsImageMode;
  default_news_image_url?: string | null;
};

export function pickClubCrest(
  club: Pick<
    PublicClub,
    | "logo_original_url"
    | "logo_white_url"
    | "logo_black_url"
    | "logo_on_light"
    | "logo_on_dark"
  >,
  surface: "dark" | "light"
): string | null {
  return resolveClubLogo(club, surface);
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
  const lines: string[] = [`*${cleanTitle}*`];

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
  clubName: string,
  locale: AppLocale = DEFAULT_LOCALE
): { kind: "external" | "whatsapp"; href: string } | null {
  if (!joinUrlOrPhone) return null;
  const trimmed = joinUrlOrPhone.trim();
  if (!trimmed) return null;

  const external = sanitizeExternalHttpUrl(trimmed);
  if (external) {
    return { kind: "external", href: external };
  }

  const defaultMessage =
    locale === "en"
      ? `Hi, I would like to become a member of ${clubName}`
      : locale === "es-ES"
        ? `Hola, me gustaría hacerme socio de ${clubName}`
        : `Hola, quiero asociarme a ${clubName}`;

  const wa = buildWhatsAppUrl(trimmed, defaultMessage);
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

/** Formatea una fecha ISO (`timestamptz` o `YYYY-MM-DD`) en el idioma y zona horaria del club. */
export function formatLongDate(
  iso: string | null | undefined,
  locale: AppLocale = DEFAULT_LOCALE,
  timeZone: string = APP_TIME_ZONE
): string {
  if (!iso) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso.trim())) {
    return formatDate(iso, locale);
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(LOCALE_META[locale].intlLocale, {
    timeZone: normalizeTimeZone(timeZone),
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/** Formatea una fecha ISO (`timestamptz` o `YYYY-MM-DD`) en español argentino. */
export function formatArgLongDate(iso: string | null | undefined): string {
  return formatLongDate(iso, "es-AR", APP_TIME_ZONE);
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
 * Agrupa jugadores por grupo de posición (`discipline_role_groups` cuando `group_id` está asignado),
 * o por posición individual siguiendo el `display_order` de `discipline_roles`;
 * luego textos legacy (`role_id === null` con texto),
 * y al final quienes no tienen posición (`Sin posición`).
 * Adapta los encabezados al plural según el género de los integrantes de cada grupo.
 * Ordena el Cuerpo Técnico por `display_order` de su cargo y luego apellido.
 */
export function groupSquadForPublic(
  members: SquadMember[],
  roles: DisciplineRole[],
  disciplineId: string | null,
  roleGroups: DisciplineRoleGroup[] = []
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

  const disciplineGroups = roleGroups
    .filter((g) => !disciplineId || g.discipline_id === disciplineId)
    .sort((a, b) => a.display_order - b.display_order || a.id.localeCompare(b.id));
  const groupMap = new Map<string, DisciplineRoleGroup>(
    disciplineGroups.map((g) => [g.id, g])
  );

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
  const byGroupId = new Map<string, SquadMember[]>();
  const byRoleId = new Map<string, SquadMember[]>();
  const byLegacyText = new Map<string, SquadMember[]>();
  const unassigned: SquadMember[] = [];

  for (const player of players) {
    const role = player.role_id ? playerRoleMap.get(player.role_id) : undefined;
    if (role) {
      if (role.group_id && groupMap.has(role.group_id)) {
        const list = byGroupId.get(role.group_id) ?? [];
        list.push(player);
        byGroupId.set(role.group_id, list);
      } else {
        const list = byRoleId.get(role.id) ?? [];
        list.push(player);
        byRoleId.set(role.id, list);
      }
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

  for (const group of disciplineGroups) {
    const groupMembers = byGroupId.get(group.id);
    if (groupMembers && groupMembers.length > 0) {
      const sorted = [...groupMembers].sort(compareMembersByNumberAndName);
      playerGroups.push({
        key: `group:${group.id}`,
        label: formatSquadGroupHeading(group.name, sorted),
        members: sorted,
      });
    }
  }

  for (const role of playerRoles) {
    if (role.group_id && groupMap.has(role.group_id)) continue;
    const groupMembers = byRoleId.get(role.id);
    if (groupMembers && groupMembers.length > 0) {
      const sorted = [...groupMembers].sort(compareMembersByNumberAndName);
      playerGroups.push({
        key: `role:${role.id}`,
        label: formatSquadGroupHeading(role.name, sorted),
        members: sorted,
      });
    }
  }

  const legacyEntries = Array.from(byLegacyText.entries()).sort((a, b) =>
    a[0].localeCompare(b[0], "es", { sensitivity: "base" })
  );
  for (const [key, groupMembers] of legacyEntries) {
    const sorted = [...groupMembers].sort(compareMembersByNumberAndName);
    playerGroups.push({
      key: `legacy:${key}`,
      label: formatSquadGroupHeading(
        sorted[0].position_or_role!.trim(),
        sorted
      ),
      members: sorted,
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

export function normalizeVisibleSections(raw: unknown): VisibleSections {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const src = raw as Record<string, unknown>;
  const out: VisibleSections = {};
  for (const key of VISIBLE_SECTION_KEYS) {
    if (typeof src[key] === "boolean") {
      out[key] = src[key];
    }
  }
  return out;
}

export function isSectionVisible(
  clubOrSections:
    | Pick<PublicClub, "visible_sections">
    | VisibleSections
    | null
    | undefined,
  key: VisibleSectionKey
): boolean {
  if (!clubOrSections) return true;
  const sections: VisibleSections | null | undefined =
    "visible_sections" in clubOrSections
      ? clubOrSections.visible_sections
      : (clubOrSections as VisibleSections);
  if (!sections) return true;
  return sections[key] !== false;
}

export function formatAuthorityName(
  firstName: string,
  lastName: string
): string {
  const last = lastName.trim().toLocaleUpperCase();
  const first = firstName.trim().toLocaleUpperCase();
  if (last && first) return `${last}, ${first}`;
  return last || first;
}

const AUTHORITY_ROLE_INFLECTIONS: Array<{
  pattern: RegExp;
  forms: Record<AuthorityGender, string>;
}> = [
  {
    pattern: /\bvicepresident(?:e\/a|e|a)\b/gi,
    forms: { M: "Vicepresidente", F: "Vicepresidenta", N: "Vicepresidente/a" },
  },
  {
    pattern: /\bpresident(?:e\/a|e|a)\b/gi,
    forms: { M: "Presidente", F: "Presidenta", N: "Presidente/a" },
  },
  {
    pattern: /\bprosecretari(?:o\/a|o|a)\b/gi,
    forms: { M: "Prosecretario", F: "Prosecretaria", N: "Prosecretario/a" },
  },
  {
    pattern: /\bsecretari(?:o\/a|o|a)\b/gi,
    forms: { M: "Secretario", F: "Secretaria", N: "Secretario/a" },
  },
  {
    pattern: /\bprotesorer(?:o\/a|o|a)\b/gi,
    forms: { M: "Protesorero", F: "Protesorera", N: "Protesorero/a" },
  },
  {
    pattern: /\btesorer(?:o\/a|o|a)\b/gi,
    forms: { M: "Tesorero", F: "Tesorera", N: "Tesorero/a" },
  },
  {
    pattern: /\bfiscalizador(?:\/a|a)?\b/gi,
    forms: { M: "Fiscalizador", F: "Fiscalizadora", N: "Fiscalizador/a" },
  },
  {
    pattern: /\brevisor(?:\/a|a)?\b/gi,
    forms: { M: "Revisor", F: "Revisora", N: "Revisor/a" },
  },
  {
    pattern: /\bcoordinador(?:\/a|a)?\b/gi,
    forms: { M: "Coordinador", F: "Coordinadora", N: "Coordinador/a" },
  },
  {
    pattern: /\bdirector(?:\/a|a)?\b/gi,
    forms: { M: "Director", F: "Directora", N: "Director/a" },
  },
];

export function formatAuthorityRole(
  role: string | null | undefined,
  gender: AuthorityGender | null | undefined = "M"
): string | null {
  const trimmed = role?.trim();
  if (!trimmed) return null;
  const g: AuthorityGender =
    gender === "F" || gender === "N" ? gender : "M";
  let result = trimmed;
  for (const entry of AUTHORITY_ROLE_INFLECTIONS) {
    result = result.replace(entry.pattern, entry.forms[g]);
  }
  return result;
}

const SQUAD_ROLE_INFLECTIONS: Array<{
  pattern: RegExp;
  singular: Record<SquadMemberGender, string>;
}> = [
  {
    pattern: /\barquer(?:o\/a|o|a)\b/gi,
    singular: { M: "Arquero", F: "Arquera", N: "Arquero/a" },
  },
  {
    pattern: /\bporter(?:o\/a|o|a)\b/gi,
    singular: { M: "Portero", F: "Portera", N: "Portero/a" },
  },
  {
    pattern: /\bdefensor(?:\/a|a)?\b/gi,
    singular: { M: "Defensor", F: "Defensora", N: "Defensor/a" },
  },
  {
    pattern: /\bdelanter(?:o\/a|o|a)\b/gi,
    singular: { M: "Delantero", F: "Delantera", N: "Delantero/a" },
  },
  {
    pattern: /\bzaguer(?:o\/a|o|a)\b/gi,
    singular: { M: "Zaguero", F: "Zaguera", N: "Zaguero/a" },
  },
  {
    pattern: /\bcarriler(?:o\/a|o|a)\b/gi,
    singular: { M: "Carrilero", F: "Carrilera", N: "Carrilero/a" },
  },
  {
    pattern: /\bextrem(?:o\/a|o|a)\b/gi,
    singular: { M: "Extremo", F: "Extrema", N: "Extremo/a" },
  },
  {
    pattern: /\bmarcador(?:\/a|a)?\b/gi,
    singular: { M: "Marcador", F: "Marcadora", N: "Marcador/a" },
  },
  {
    pattern: /\barmador(?:\/a|a)?\b/gi,
    singular: { M: "Armador", F: "Armadora", N: "Armador/a" },
  },
  {
    pattern: /\bopuest(?:o\/a|o|a)\b/gi,
    singular: { M: "Opuesto", F: "Opuesta", N: "Opuesto/a" },
  },
  {
    pattern: /\bdirector(?:\/a|a)?\b/gi,
    singular: { M: "Director", F: "Directora", N: "Director/a" },
  },
  {
    pattern: /\bpreparador(?:\/a|a)?\b/gi,
    singular: { M: "Preparador", F: "Preparadora", N: "Preparador/a" },
  },
  {
    pattern: /\bentrenador(?:\/a|a)?\b/gi,
    singular: { M: "Entrenador", F: "Entrenadora", N: "Entrenador/a" },
  },
  {
    pattern: /\bt[eé]cnic(?:o\/a|o|a)\b/gi,
    singular: { M: "Técnico", F: "Técnica", N: "Técnico/a" },
  },
  {
    pattern: /\bf[ií]sic(?:o\/a|o|a)\b/gi,
    singular: { M: "Físico", F: "Física", N: "Físico/a" },
  },
  {
    pattern: /\bkinesi[oó]log(?:o\/a|o|a)\b/gi,
    singular: { M: "Kinesiólogo", F: "Kinesióloga", N: "Kinesiólogo/a" },
  },
  {
    pattern: /\bm[eé]dic(?:o\/a|o|a)\b/gi,
    singular: { M: "Médico", F: "Médica", N: "Médico/a" },
  },
];

export function formatSquadRoleForMember(
  role: string | null | undefined,
  gender: SquadMemberGender | null | undefined = "M"
): string | null {
  const trimmed = role?.trim();
  if (!trimmed) return null;
  const g: SquadMemberGender =
    gender === "F" || gender === "N" ? gender : "M";
  let result = trimmed;
  for (const entry of SQUAD_ROLE_INFLECTIONS) {
    result = result.replace(entry.pattern, entry.singular[g]);
  }
  return result;
}

type GroupPluralMode = "M" | "F" | "MIXED";

const SQUAD_GROUP_PLURALS: Array<{
  pattern: RegExp;
  forms: Record<GroupPluralMode, string>;
}> = [
  {
    pattern: /\barquer(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Arqueros", F: "Arqueras", MIXED: "Arqueros/as" },
  },
  {
    pattern: /\bporter(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Porteros", F: "Porteras", MIXED: "Porteros/as" },
  },
  {
    pattern: /\bdefensor(?:es\/as|es|as|\/a|a)?\b/gi,
    forms: { M: "Defensores", F: "Defensoras", MIXED: "Defensores/as" },
  },
  {
    pattern: /\bdefensas?\b/gi,
    forms: { M: "Defensas", F: "Defensas", MIXED: "Defensas" },
  },
  {
    pattern: /\bmediocampistas?\b/gi,
    forms: { M: "Mediocampistas", F: "Mediocampistas", MIXED: "Mediocampistas" },
  },
  {
    pattern: /\bvolantes?\b/gi,
    forms: { M: "Volantes", F: "Volantes", MIXED: "Volantes" },
  },
  {
    pattern: /\bdelanter(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Delanteros", F: "Delanteras", MIXED: "Delanteros/as" },
  },
  {
    pattern: /\batacantes?\b/gi,
    forms: { M: "Atacantes", F: "Atacantes", MIXED: "Atacantes" },
  },
  {
    pattern: /\blaterales\b|\blateral\b/gi,
    forms: { M: "Laterales", F: "Laterales", MIXED: "Laterales" },
  },
  {
    pattern: /\bzaguer(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Zagueros", F: "Zagueras", MIXED: "Zagueros/as" },
  },
  {
    pattern: /\bcarriler(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Carrileros", F: "Carrileras", MIXED: "Carrileros/as" },
  },
  {
    pattern: /\bextrem(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Extremos", F: "Extremas", MIXED: "Extremos/as" },
  },
  {
    pattern: /\bmarcador(?:es\/as|es|as|\/a|a)?\b/gi,
    forms: { M: "Marcadores", F: "Marcadoras", MIXED: "Marcadores/as" },
  },
  {
    pattern: /\bgoleador(?:es\/as|es|as|\/a|a)?\b/gi,
    forms: { M: "Goleadores", F: "Goleadoras", MIXED: "Goleadores/as" },
  },
  {
    pattern: /\bjugador(?:es\/as|es|as|\/a|a)?\b/gi,
    forms: { M: "Jugadores", F: "Jugadoras", MIXED: "Jugadores/as" },
  },
  {
    pattern: /\barmador(?:es\/as|es|as|\/a|a)?\b/gi,
    forms: { M: "Armadores", F: "Armadoras", MIXED: "Armadores/as" },
  },
  {
    pattern: /\bopuest(?:os\/as|os|as|o\/a|o|a)\b/gi,
    forms: { M: "Opuestos", F: "Opuestas", MIXED: "Opuestos/as" },
  },
  {
    pattern: /\bbases?\b/gi,
    forms: { M: "Bases", F: "Bases", MIXED: "Bases" },
  },
  {
    pattern: /\bescoltas?\b/gi,
    forms: { M: "Escoltas", F: "Escoltas", MIXED: "Escoltas" },
  },
  {
    pattern: /\baleros?\b/gi,
    forms: { M: "Aleros", F: "Aleros", MIXED: "Aleros" },
  },
  {
    pattern: /\bp[ií]vots?\b/gi,
    forms: { M: "Pívots", F: "Pívots", MIXED: "Pívots" },
  },
  {
    pattern: /\bpilares\b|\bpilar\b/gi,
    forms: { M: "Pilares", F: "Pilares", MIXED: "Pilares" },
  },
  {
    pattern: /\bl[ií]beros?\b/gi,
    forms: { M: "Líberos", F: "Líberos", MIXED: "Líberos" },
  },
  {
    pattern: /\bcentrales\b|\bcentral\b/gi,
    forms: { M: "Centrales", F: "Centrales", MIXED: "Centrales" },
  },
];

export function formatSquadGroupHeading(
  baseName: string,
  members: Pick<SquadMember, "gender">[]
): string {
  const trimmed = baseName.trim();
  if (!trimmed) return "";

  const genders = new Set(
    members.map((m) => (m.gender === "F" || m.gender === "N" ? m.gender : "M"))
  );
  let mode: GroupPluralMode = "M";
  if (genders.size === 1) {
    const only = Array.from(genders)[0];
    mode = only === "F" ? "F" : only === "N" ? "MIXED" : "M";
  } else if (genders.size > 1) {
    mode = "MIXED";
  }

  let matched = false;
  let result = trimmed;
  for (const entry of SQUAD_GROUP_PLURALS) {
    if (entry.pattern.test(result)) {
      matched = true;
      entry.pattern.lastIndex = 0;
      result = result.replace(entry.pattern, entry.forms[mode]);
    }
  }

  if (matched) return result;

  // Si es una palabra simple no listada en singular terminada en vocal átona, pluralizamos suavemente;
  // si ya termina en 's' o es compuesta personalizada, la respetamos intacta.
  if (!trimmed.includes(" ") && /[aeo]$/i.test(trimmed)) {
    return `${trimmed}s`;
  }
  return trimmed;
}

export function resolveNewsPhotos(
  item: Pick<NewsItem, "image_url" | "gallery_images">
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(item.gallery_images)) {
    for (const raw of item.gallery_images) {
      const safe = sanitizeExternalHttpUrl(typeof raw === "string" ? raw : null);
      if (!safe || seen.has(safe)) continue;
      seen.add(safe);
      out.push(safe);
    }
  }

  const single = sanitizeExternalHttpUrl(item.image_url);
  if (single && !seen.has(single)) {
    if (out.length === 0) out.push(single);
  }

  return out;
}

export type ResolvedNewsCover =
  | { kind: "photo" | "custom_default"; url: string }
  | { kind: "auto_default"; url: null };

export function resolveNewsCover(
  club: Pick<PublicClub, "default_news_image_mode" | "default_news_image_url">,
  item: Pick<NewsItem, "image_url" | "gallery_images">
): ResolvedNewsCover {
  const photos = resolveNewsPhotos(item);
  if (photos.length > 0) {
    return { kind: "photo", url: photos[0] };
  }
  const customUrl = sanitizeExternalHttpUrl(club.default_news_image_url);
  if (club.default_news_image_mode === "CUSTOM" && customUrl) {
    return { kind: "custom_default", url: customUrl };
  }
  return { kind: "auto_default", url: null };
}

export function buildMatchWhatsAppMessage(params: {
  clubName: string;
  isResult: boolean;
  categoryName?: string | null;
  homeName: string;
  awayName: string;
  homeGoals?: number | null;
  awayGoals?: number | null;
  dateLabel?: string | null;
  url: string;
  locale?: AppLocale;
}): string {
  const header =
    params.locale === "en"
      ? params.isResult
        ? "*MATCH RESULT*"
        : "*UPCOMING MATCH*"
      : params.isResult
        ? "*RESULTADO*"
        : "*PRÓXIMO PARTIDO*";

  const hasScore =
    params.isResult &&
    params.homeGoals !== null &&
    params.homeGoals !== undefined &&
    params.awayGoals !== null &&
    params.awayGoals !== undefined;

  const matchup = hasScore
    ? `${params.homeName} ${params.homeGoals} - ${params.awayGoals} ${params.awayName}`
    : `${params.homeName} vs ${params.awayName}`;

  const lines = [header];
  if (params.categoryName?.trim()) {
    lines.push(params.categoryName.trim().toUpperCase());
  }
  lines.push("", `*${matchup}*`);
  if (params.dateLabel?.trim()) {
    lines.push(params.dateLabel.trim());
  }
  lines.push("", `\u2014 ${params.clubName.trim()}`, "", params.url.trim());
  return lines.join("\n");
}

export function buildMemberWhatsAppMessage(params: {
  clubName: string;
  fullName: string;
  role?: string | null;
  jerseyNumber?: number | null;
  url: string;
}): string {
  const titleParts = [params.fullName.trim().toUpperCase()];
  if (params.jerseyNumber !== null && params.jerseyNumber !== undefined) {
    titleParts.push(`#${params.jerseyNumber}`);
  }
  const lines = [`*${titleParts.join(" · ")}*`];
  if (params.role?.trim()) {
    lines.push(params.role.trim());
  }
  lines.push("", `\u2014 ${params.clubName.trim()}`, "", params.url.trim());
  return lines.join("\n");
}

export function buildMilestoneWhatsAppMessage(params: {
  clubName: string;
  dateLabel: string;
  title: string;
  excerpt?: string | null;
  url: string;
}): string {
  const lines = [
    `*${params.dateLabel.trim().toUpperCase()} — ${params.title.trim().toUpperCase()}*`,
  ];
  if (params.excerpt?.trim()) {
    lines.push("", params.excerpt.trim());
  }
  lines.push("", `\u2014 ${params.clubName.trim()}`, "", params.url.trim());
  return lines.join("\n");
}
