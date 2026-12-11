import {
  PLAN_LIMITS,
} from "@/lib/plan-limits";
import {
  type LandingFaqConfigItem,
  type PlanFeatureConfigItem,
  type PlanFeatureValue,
  type PlanTaglinesConfig,
} from "@/lib/platform-settings-shared";
import {
  AUTHORITY_GENDERS,
  CLUB_STATUSES,
  DEFAULT_NEWS_IMAGE_MODES,
  PLAN_TYPES,
  SOCIAL_LINK_KEYS,
  SQUAD_MEMBER_GENDERS,
  type AuthorityGender,
  type CareerHistoryItem,
  type ClubStatus,
  type DefaultNewsImageMode,
  type DominantSide,
  type MatchType,
  type MemberType,
  type MembershipFaq,
  type PlanType,
  type SectionBanners,
  type SocialLinks,
  type SquadMemberGender,
  type VisibleSections,
} from "@/lib/clubs";
import {
  CLUB_THEMES,
  LOGO_ON_DARK_MODES,
  LOGO_ON_LIGHT_MODES,
  type ClubThemeMode,
  type LogoOnDarkMode,
  type LogoOnLightMode,
} from "@/lib/club-logo";
import { APP_TIME_ZONE, fromClubDateTimeLocal, todayISO } from "@/lib/format";
import {
  DEFAULT_LOCALE,
  isAppLocale,
  type AppLocale,
} from "@/lib/i18n/types";
import {
  DEFAULT_TIME_ZONE,
  isValidTimeZone,
} from "@/lib/timezones";
import { DOMINANT_SIDES } from "@/lib/planteles";
import {
  normalizeSectionBanners,
  normalizeVisibleSections,
} from "@/lib/public-helpers";
import {
  EXTERNAL_URL_OPTION,
  isKnownPublicRoute,
} from "@/lib/public-routes";

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/** Convierte cualquier valor de FormData en string recortado, o null si queda vacío. */
export function str(formData: FormData, key: string): string | null {
  const v = formData.get(key);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidEmail(v: string) {
  return EMAIL_REGEX.test(v);
}

export function isValidDate(v: string) {
  if (!DATE_REGEX.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export type ClubInput = {
  name: string;
  short_name: string | null;
  slug: string;
  plan_type: PlanType;
  status: ClubStatus;
  plan_start_date: string | null;
  plan_end_date: string | null;
  next_payment_date: string | null;
  custom_domain: string | null;
  notes: string | null;
  locale: AppLocale;
  timezone: string;
  primary_color?: string;
  secondary_color?: string | null;
  default_theme: ClubThemeMode;
  logo_on_light: LogoOnLightMode;
  logo_on_dark: LogoOnDarkMode;
  footer_tagline: string | null;
  visible_sections?: VisibleSections;
};

export type Parsed<T> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Parsea y valida los campos de un club. Si el plan no habilita dominio propio,
 * custom_domain se fuerza a null y se informa en `droppedDomain`.
 */
export function parseClubForm(
  formData: FormData,
  options: { forCreate?: boolean } = {}
): Parsed<ClubInput & { droppedDomain: boolean }> {
  const name = str(formData, "name");
  if (!name) return { ok: false, error: "El nombre del club es obligatorio." };

  const slug = (str(formData, "slug") ?? slugify(name)).toLowerCase();
  if (!SLUG_REGEX.test(slug)) {
    return {
      ok: false,
      error:
        "El slug solo puede tener minúsculas, números y guiones (ej: club-central).",
    };
  }

  const plan_type = str(formData, "plan_type") as PlanType | null;
  if (!plan_type || !PLAN_TYPES.includes(plan_type)) {
    return { ok: false, error: "Elegí un plan válido." };
  }
  const status = str(formData, "status") as ClubStatus | null;
  if (!status || !CLUB_STATUSES.includes(status)) {
    return { ok: false, error: "Elegí un estado válido." };
  }
  if (options.forCreate && status === "SUSPENDIDO") {
    return {
      ok: false,
      error: "Un club nuevo solo puede empezar en Trial o Activo.",
    };
  }

  const dates: Record<string, string | null> = {};
  for (const [key, label] of [
    ["plan_start_date", "inicio del plan"],
    ["plan_end_date", "fin del plan"],
    ["next_payment_date", "próximo pago"],
  ] as const) {
    const v = str(formData, key);
    if (v && !isValidDate(v)) {
      return { ok: false, error: `La fecha de ${label} no es válida.` };
    }
    dates[key] = v;
  }
  if (
    dates.plan_start_date &&
    dates.plan_end_date &&
    dates.plan_end_date < dates.plan_start_date
  ) {
    return {
      ok: false,
      error: "El fin del plan no puede ser anterior al inicio.",
    };
  }

  let custom_domain = str(formData, "custom_domain")?.toLowerCase() ?? null;
  const allowCustomDomain = PLAN_LIMITS[plan_type].canUseCustomDomain;
  const droppedDomain = !allowCustomDomain && custom_domain !== null;
  if (!allowCustomDomain) custom_domain = null;

  const rawLocale = str(formData, "locale");
  if (rawLocale && !isAppLocale(rawLocale)) {
    return { ok: false, error: "Elegí un idioma válido." };
  }
  const locale: AppLocale = rawLocale && isAppLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  const rawTimezone = str(formData, "timezone");
  if (rawTimezone && !isValidTimeZone(rawTimezone)) {
    return { ok: false, error: "Elegí una zona horaria válida." };
  }
  const timezone = rawTimezone ? rawTimezone : DEFAULT_TIME_ZONE;

  const rawDefaultTheme = str(formData, "default_theme");
  const default_theme: ClubThemeMode =
    rawDefaultTheme && (CLUB_THEMES as readonly string[]).includes(rawDefaultTheme)
      ? (rawDefaultTheme as ClubThemeMode)
      : "light";

  const rawLogoLight = str(formData, "logo_on_light");
  const logo_on_light: LogoOnLightMode =
    rawLogoLight && (LOGO_ON_LIGHT_MODES as readonly string[]).includes(rawLogoLight)
      ? (rawLogoLight as LogoOnLightMode)
      : "auto";

  const rawLogoDark = str(formData, "logo_on_dark");
  const logo_on_dark: LogoOnDarkMode =
    rawLogoDark && (LOGO_ON_DARK_MODES as readonly string[]).includes(rawLogoDark)
      ? (rawLogoDark as LogoOnDarkMode)
      : "auto";

  const rawPrimary = str(formData, "primary_color")?.toLowerCase();
  if (rawPrimary && !isValidHexColor(rawPrimary)) {
    return { ok: false, error: "El color principal debe tener formato #RRGGBB." };
  }
  const rawSecondary = str(formData, "secondary_color")?.toLowerCase() ?? null;
  if (rawSecondary && !isValidHexColor(rawSecondary)) {
    return { ok: false, error: "El color secundario debe tener formato #RRGGBB." };
  }

  const footer_tagline = str(formData, "footer_tagline");
  if (footer_tagline && footer_tagline.length > 100) {
    return {
      ok: false,
      error: "La bajada del pie de página no puede superar los 100 caracteres.",
    };
  }

  return {
    ok: true,
    data: {
      name,
      short_name: str(formData, "short_name"),
      slug,
      plan_type,
      status,
      plan_start_date: dates.plan_start_date,
      plan_end_date: dates.plan_end_date,
      next_payment_date: dates.next_payment_date,
      custom_domain,
      notes: str(formData, "notes"),
      locale,
      timezone,
      ...(rawPrimary ? { primary_color: rawPrimary } : {}),
      ...(formData.has("secondary_color") ? { secondary_color: rawSecondary } : {}),
      default_theme,
      logo_on_light,
      logo_on_dark,
      footer_tagline,
      droppedDomain,
    },
  };
}

export type AdminProfileInput = {
  first_name: string | null;
  last_name: string | null;
  job_title: string | null;
  phone: string | null;
};

export function parseProfileFields(formData: FormData): AdminProfileInput {
  return {
    first_name: str(formData, "first_name"),
    last_name: str(formData, "last_name"),
    job_title: str(formData, "job_title"),
    phone: str(formData, "phone"),
  };
}

export const MIN_PASSWORD_LENGTH = 8;

export function validatePassword(p: string | null): string | null {
  if (!p) return "La contraseña es obligatoria.";
  if (p.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  return null;
}

/** Interpreta montos como "1.234,56" o "1234.56". */
export function parseAmount(v: string | null): number | null {
  if (!v) return null;
  let s = v.replace(/\s|\$/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

export type PaymentInput = {
  amount: number;
  payment_date: string;
  period_covered: string | null;
  notes: string | null;
};

const PAYMENT_METHODS = ["Transferencia", "Efectivo", "Otro"] as const;

/** El método y el comprobante se guardan dentro de `notes` (no hay columnas propias). */
export function parsePaymentForm(formData: FormData): Parsed<PaymentInput> {
  const amount = parseAmount(str(formData, "amount"));
  if (amount === null) {
    return { ok: false, error: "Ingresá un monto válido en ARS." };
  }
  const payment_date = str(formData, "payment_date");
  if (!payment_date || !isValidDate(payment_date)) {
    return { ok: false, error: "La fecha de pago no es válida." };
  }
  const methodRaw = str(formData, "method");
  const method =
    PAYMENT_METHODS.find((m) => m === methodRaw) ?? "Transferencia";
  const receipt = str(formData, "receipt");
  const extra = str(formData, "notes");

  const parts = [`Método: ${method}`];
  if (receipt) parts.push(`Comprobante: ${receipt}`);
  if (extra) parts.push(extra);

  return {
    ok: true,
    data: {
      amount,
      payment_date,
      period_covered: str(formData, "period_covered"),
      notes: parts.join(" | "),
    },
  };
}

/** Traduce errores de Postgres / Supabase Auth a mensajes en español. */
export function translateError(
  err: { code?: string; message?: string; details?: string } | null | undefined
): string {
  if (!err) return "Ocurrió un error inesperado.";
  const msg = `${err.message ?? ""} ${err.details ?? ""}`.toLowerCase();
  if (err.code === "23505") {
    if (msg.includes("news_categories_club_id_slug_key")) {
      return "Ya existe una categoría de noticias con ese nombre o slug.";
    }
    if (msg.includes("news_club_id_slug_key")) {
      return "Ya existe una noticia con ese slug.";
    }
    if (msg.includes("slug")) return "Ya existe un club con ese slug.";
    if (msg.includes("custom_domain")) {
      return "Ese dominio propio ya está asignado a otro club.";
    }
    if (msg.includes("profiles_one_admin_per_club")) {
      return "Este club ya tiene un usuario administrador.";
    }
    if (msg.includes("club_rivals_unique_name")) {
      return "Ya existe un club rival con ese nombre.";
    }
    if (msg.includes("match_categories_unique_name")) {
      return "Ya existe una categoría con ese nombre.";
    }
    if (msg.includes("discipline_roles_unique_name")) {
      return "Ya existe una posición o cargo con ese nombre en esta disciplina.";
    }
    return "Ya existe un registro con esos datos.";
  }
  if (err.code === "email_exists" || msg.includes("already been registered")) {
    return "Ya existe un usuario registrado con ese email.";
  }
  if (err.code === "weak_password") {
    return "La contraseña es demasiado débil.";
  }
  if (err.code === "23514") return "Algún dato no cumple las reglas de validación.";
  return err.message || "Ocurrió un error inesperado.";
}

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function isValidHexColor(v: string): boolean {
  return HEX_COLOR_REGEX.test(v);
}

/** Acepta vacío (null), ruta interna (/...) o URL http(s)://. Rechaza javascript:, data:, etc. */
export function parseSafeButtonUrl(
  raw: string | null
): Parsed<string | null> {
  if (!raw) return { ok: true, data: null };
  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return { ok: true, data: raw };
  }
  try {
    const u = new URL(raw);
    if (u.protocol === "http:" || u.protocol === "https:") {
      return { ok: true, data: u.toString() };
    }
  } catch {
    // Inválida
  }
  return {
    ok: false,
    error:
      "La URL del botón debe ser una ruta interna (/noticias) o empezar con http:// o https://.",
  };
}

function parseOptionalPublicUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch {
    // noop
  }
  return null;
}

export type ClubSettingsInput = {
  name: string;
  short_name: string | null;
  slug?: string;
  logo_original_url: string | null;
  logo_white_url: string | null;
  logo_black_url: string | null;
  section_banner_url: string | null;
  section_banners: SectionBanners;
  primary_color: string;
  secondary_color: string | null;
  locale: AppLocale;
  timezone: string;
  default_theme: ClubThemeMode;
  logo_on_light: LogoOnLightMode;
  logo_on_dark: LogoOnDarkMode;
  footer_tagline: string | null;
  visible_sections?: VisibleSections;
};

export function parseClubSettingsForm(
  formData: FormData,
  options: { canEditSlug: boolean }
): Parsed<ClubSettingsInput> {
  const name = str(formData, "name");
  if (!name) return { ok: false, error: "El nombre del club es obligatorio." };

  const primary_color = str(formData, "primary_color")?.toLowerCase() ?? "";
  if (!isValidHexColor(primary_color)) {
    return {
      ok: false,
      error: "El color principal debe tener formato hexadecimal (#RRGGBB).",
    };
  }

  const secondaryRaw = str(formData, "secondary_color")?.toLowerCase() ?? null;
  if (secondaryRaw && !isValidHexColor(secondaryRaw)) {
    return {
      ok: false,
      error: "El color secundario debe tener formato hexadecimal (#RRGGBB).",
    };
  }

  let section_banners: SectionBanners = {};
  const rawBanners = str(formData, "section_banners_json");
  if (rawBanners) {
    try {
      section_banners = normalizeSectionBanners(JSON.parse(rawBanners));
    } catch {
      return {
        ok: false,
        error: "Los datos de portadas de secciones no son válidos.",
      };
    }
  }

  const rawLocale = str(formData, "locale");
  if (rawLocale && !isAppLocale(rawLocale)) {
    return { ok: false, error: "Elegí un idioma válido." };
  }
  const locale: AppLocale = rawLocale && isAppLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  const rawTimezone = str(formData, "timezone");
  if (rawTimezone && !isValidTimeZone(rawTimezone)) {
    return { ok: false, error: "Elegí una zona horaria válida." };
  }
  const timezone = rawTimezone ? rawTimezone : DEFAULT_TIME_ZONE;

  const rawDefaultTheme = str(formData, "default_theme");
  const default_theme: ClubThemeMode =
    rawDefaultTheme && (CLUB_THEMES as readonly string[]).includes(rawDefaultTheme)
      ? (rawDefaultTheme as ClubThemeMode)
      : "light";

  const rawLogoLight = str(formData, "logo_on_light");
  const logo_on_light: LogoOnLightMode =
    rawLogoLight && (LOGO_ON_LIGHT_MODES as readonly string[]).includes(rawLogoLight)
      ? (rawLogoLight as LogoOnLightMode)
      : "auto";

  const rawLogoDark = str(formData, "logo_on_dark");
  const logo_on_dark: LogoOnDarkMode =
    rawLogoDark && (LOGO_ON_DARK_MODES as readonly string[]).includes(rawLogoDark)
      ? (rawLogoDark as LogoOnDarkMode)
      : "auto";

  const footer_tagline = str(formData, "footer_tagline");
  if (footer_tagline && footer_tagline.length > 100) {
    return {
      ok: false,
      error: "La bajada del pie de página no puede superar los 100 caracteres.",
    };
  }

  let visible_sections: VisibleSections = {};
  const rawVisibleSections = str(formData, "visible_sections_json");
  if (rawVisibleSections) {
    try {
      visible_sections = normalizeVisibleSections(JSON.parse(rawVisibleSections));
    } catch {
      return {
        ok: false,
        error: "La configuración de secciones visibles no es válida.",
      };
    }
  }

  const data: ClubSettingsInput = {
    name,
    short_name: str(formData, "short_name"),
    logo_original_url: parseOptionalPublicUrl(str(formData, "logo_original_url")),
    logo_white_url: parseOptionalPublicUrl(str(formData, "logo_white_url")),
    logo_black_url: parseOptionalPublicUrl(str(formData, "logo_black_url")),
    section_banner_url: parseOptionalPublicUrl(str(formData, "section_banner_url")),
    section_banners,
    primary_color,
    secondary_color: secondaryRaw,
    locale,
    timezone,
    default_theme,
    logo_on_light,
    logo_on_dark,
    footer_tagline,
    visible_sections,
  };

  if (options.canEditSlug) {
    const slug = (str(formData, "slug") ?? "").toLowerCase();
    if (!SLUG_REGEX.test(slug)) {
      return {
        ok: false,
        error:
          "El slug solo puede tener minúsculas, números y guiones (ej: club-central).",
      };
    }
    data.slug = slug;
  }

  return { ok: true, data };
}

export type HeroSlideInput = {
  image_url: string | null;
  image_x: number;
  image_y: number;
  image_zoom: number;
  title: string | null;
  text: string | null;
  button_text: string | null;
  button_url: string | null;
};

function clampNumber(
  raw: string | null,
  min: number,
  max: number,
  fallback: number,
  decimals = 0
): number {
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.min(max, Math.max(min, n));
  if (decimals <= 0) return Math.round(clamped);
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

export function parseHeroSlideForm(formData: FormData): Parsed<HeroSlideInput> {
  const mode = str(formData, "button_url_mode");
  let button_url: string | null = null;

  if (mode === EXTERNAL_URL_OPTION) {
    const extRaw = str(formData, "button_url_external");
    if (!extRaw) {
      return {
        ok: false,
        error: "Ingresá la URL externa del botón (empezando con http:// o https://).",
      };
    }
    try {
      const u = new URL(extRaw);
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        return {
          ok: false,
          error: "El enlace externo debe empezar con http:// o https://.",
        };
      }
      button_url = u.toString();
    } catch {
      return {
        ok: false,
        error: "El enlace externo no es una URL válida (ej: https://...).",
      };
    }
  } else if (mode !== null) {
    if (isKnownPublicRoute(mode)) {
      button_url = mode;
    } else {
      const fallback = parseSafeButtonUrl(mode);
      if (!fallback.ok) return fallback;
      button_url = fallback.data;
    }
  }

  const image_url = parseOptionalPublicUrl(str(formData, "image_url"));
  const image_x = clampNumber(str(formData, "image_x"), 0, 100, 50, 0);
  const image_y = clampNumber(str(formData, "image_y"), 0, 100, 50, 0);
  const image_zoom = clampNumber(str(formData, "image_zoom"), 1, 2, 1, 2);
  const title = str(formData, "title");
  const text = str(formData, "text");
  const button_text = str(formData, "button_text");

  if (!image_url && !title && !text) {
    return {
      ok: false,
      error: "Cargá al menos una imagen, un título o un texto para el slide.",
    };
  }

  return {
    ok: true,
    data: {
      image_url,
      image_x,
      image_y,
      image_zoom,
      title,
      text,
      button_text,
      button_url,
    },
  };
}

export type ClubRivalInput = {
  name: string;
  logo_url: string | null;
};

export function parseClubRivalForm(formData: FormData): Parsed<ClubRivalInput> {
  const name = str(formData, "name");
  if (!name) {
    return { ok: false, error: "El nombre del club rival es obligatorio." };
  }
  return {
    ok: true,
    data: {
      name,
      logo_url: parseOptionalPublicUrl(str(formData, "logo_url")),
    },
  };
}

export function parseMatchCategoryForm(
  formData: FormData
): Parsed<{ name: string }> {
  const name = str(formData, "name");
  if (!name) {
    return { ok: false, error: "El nombre de la categoría es obligatorio." };
  }
  return { ok: true, data: { name } };
}

export type TeamSelection =
  | { kind: "self" }
  | { kind: "rival"; rivalId: string }
  | { kind: "legacy" };

function parseTeamSelection(
  raw: string | null,
  sideLabel: string
): Parsed<TeamSelection> {
  if (!raw) {
    return { ok: false, error: `Seleccioná el equipo ${sideLabel}.` };
  }
  if (raw === "__self__") return { ok: true, data: { kind: "self" } };
  if (raw === "__legacy__") return { ok: true, data: { kind: "legacy" } };
  if (raw.startsWith("rival:")) {
    const rivalId = raw.slice("rival:".length).trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rivalId)) {
      return { ok: false, error: `El equipo ${sideLabel} seleccionado no es válido.` };
    }
    return { ok: true, data: { kind: "rival", rivalId } };
  }
  return { ok: false, error: `El equipo ${sideLabel} seleccionado no es válido.` };
}

function parseGoals(raw: string | null): Parsed<number | null> {
  if (raw === null) return { ok: true, data: null };
  if (!/^\d+$/.test(raw)) {
    return { ok: false, error: "Los goles deben ser un número entero ≥ 0." };
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n < 0) {
    return { ok: false, error: "Los goles deben ser un número entero ≥ 0." };
  }
  return { ok: true, data: n };
}

export type MatchSlotInput = {
  match_type: MatchType;
  match_category_id: string | null;
  season: string | null;
  league: string | null;
  tournament: string | null;
  stage: string | null;
  match_date: string | null;
  home: TeamSelection;
  home_goals: number | null;
  away: TeamSelection;
  away_goals: number | null;
};

export function parseMatchForm(
  formData: FormData,
  timeZone: string = APP_TIME_ZONE
): Parsed<MatchSlotInput> {
  const match_type = str(formData, "match_type") as MatchType | null;
  if (match_type !== "RESULTADO" && match_type !== "PROXIMO") {
    return { ok: false, error: "Elegí un tipo de partido válido." };
  }

  const homeRaw = str(formData, "home_side");
  const awayRaw = str(formData, "away_side");
  const homeParsed = parseTeamSelection(homeRaw, "local");
  if (!homeParsed.ok) return homeParsed;
  const awayParsed = parseTeamSelection(awayRaw, "visitante");
  if (!awayParsed.ok) return awayParsed;

  if (homeRaw === awayRaw && homeParsed.data.kind !== "legacy") {
    return {
      ok: false,
      error: "El equipo local y el visitante no pueden ser el mismo club.",
    };
  }

  const categoryRaw = str(formData, "match_category_id");
  if (
    categoryRaw &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(categoryRaw)
  ) {
    return { ok: false, error: "La categoría seleccionada no es válida." };
  }

  const rawDate = str(formData, "match_date");
  let match_date: string | null = null;
  if (rawDate) {
    match_date = fromClubDateTimeLocal(rawDate, timeZone);
    if (!match_date) {
      return { ok: false, error: "La fecha y hora del partido no son válidas." };
    }
  }

  let home_goals: number | null = null;
  let away_goals: number | null = null;
  if (match_type === "RESULTADO") {
    const hg = parseGoals(str(formData, "home_goals"));
    if (!hg.ok) return hg;
    const ag = parseGoals(str(formData, "away_goals"));
    if (!ag.ok) return ag;
    home_goals = hg.data;
    away_goals = ag.data;
  }

  return {
    ok: true,
    data: {
      match_type,
      match_category_id: categoryRaw,
      season: str(formData, "season"),
      league: str(formData, "league"),
      tournament: str(formData, "tournament"),
      stage: str(formData, "stage"),
      match_date,
      home: homeParsed.data,
      home_goals,
      away: awayParsed.data,
      away_goals,
    },
  };
}

// ---------------------------------------------------------------------
// Fase 4: Club (Autoridades, Quiénes Somos, Historia, Contacto), Socios, Sponsors
// ---------------------------------------------------------------------

function parseStrictHttpUrl(
  raw: string | null,
  fieldLabel: string
): Parsed<string | null> {
  if (!raw) return { ok: true, data: null };
  try {
    const u = new URL(raw);
    if (u.protocol === "http:" || u.protocol === "https:") {
      return { ok: true, data: u.toString() };
    }
  } catch {
    // noop
  }
  return {
    ok: false,
    error: `El enlace de ${fieldLabel} debe ser una URL válida (empezando con http:// o https://).`,
  };
}

export type AuthorityInput = {
  first_name: string;
  last_name: string;
  gender: AuthorityGender;
  role: string | null;
  photo_url: string | null;
};

export function parseAuthorityForm(formData: FormData): Parsed<AuthorityInput> {
  const first_name = str(formData, "first_name");
  const last_name = str(formData, "last_name");
  if (!first_name || !last_name) {
    return {
      ok: false,
      error: "El nombre y el apellido de la autoridad son obligatorios.",
    };
  }
  const rawGender = str(formData, "gender");
  const gender: AuthorityGender =
    rawGender && (AUTHORITY_GENDERS as readonly string[]).includes(rawGender)
      ? (rawGender as AuthorityGender)
      : "M";
  return {
    ok: true,
    data: {
      first_name,
      last_name,
      gender,
      role: str(formData, "role"),
      photo_url: parseOptionalPublicUrl(str(formData, "photo_url")),
    },
  };
}

export type AboutBlockInput = {
  subtitle: string | null;
  paragraph: string;
};

export function parseAboutBlockForm(
  formData: FormData
): Parsed<AboutBlockInput> {
  const paragraph = str(formData, "paragraph");
  if (!paragraph) {
    return {
      ok: false,
      error: "El texto del bloque es obligatorio.",
    };
  }
  return {
    ok: true,
    data: {
      subtitle: str(formData, "subtitle"),
      paragraph,
    },
  };
}

export type HistoryMilestoneInput = {
  date_label: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image_url: string | null;
};

export function parseHistoryMilestoneForm(
  formData: FormData
): Parsed<HistoryMilestoneInput> {
  const date_label = str(formData, "date_label");
  const title = str(formData, "title");
  if (!date_label) {
    return { ok: false, error: "La fecha o año del hito es obligatoria." };
  }
  if (!title) {
    return { ok: false, error: "El título del hito es obligatorio." };
  }
  return {
    ok: true,
    data: {
      date_label,
      title,
      subtitle: str(formData, "subtitle"),
      content: str(formData, "content"),
      image_url: parseOptionalPublicUrl(str(formData, "image_url")),
    },
  };
}

export type ClubContactInput = {
  address: string | null;
  map_url: string | null;
  contact1_phone: string | null;
  contact1_role: string | null;
  contact2_phone: string | null;
  contact2_role: string | null;
  email: string | null;
  social_links: SocialLinks;
};

const SOCIAL_LABELS: Record<(typeof SOCIAL_LINK_KEYS)[number], string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
};

export function parseClubContactForm(
  formData: FormData
): Parsed<ClubContactInput> {
  const email = str(formData, "email");
  if (email && !isValidEmail(email)) {
    return { ok: false, error: "El correo institucional no es válido." };
  }

  const rawMapUrl = str(formData, "map_url");
  if (rawMapUrl && /<iframe/i.test(rawMapUrl)) {
    return {
      ok: false,
      error:
        "Pegá únicamente el enlace de Google Maps (https://...), no el código <iframe ...>.",
    };
  }
  const mapUrlParsed = parseStrictHttpUrl(rawMapUrl, "mapa");
  if (!mapUrlParsed.ok) return mapUrlParsed;

  const social_links: SocialLinks = {};
  for (const key of SOCIAL_LINK_KEYS) {
    const raw = str(formData, `social_${key}`);
    if (!raw) continue;
    const parsed = parseStrictHttpUrl(raw, SOCIAL_LABELS[key]);
    if (!parsed.ok) return parsed;
    if (parsed.data) social_links[key] = parsed.data;
  }

  return {
    ok: true,
    data: {
      address: str(formData, "address"),
      map_url: mapUrlParsed.data,
      contact1_phone: str(formData, "contact1_phone"),
      contact1_role: str(formData, "contact1_role"),
      contact2_phone: str(formData, "contact2_phone"),
      contact2_role: str(formData, "contact2_role"),
      email,
      social_links,
    },
  };
}

export type MembershipInfoInput = {
  subtitle: string | null;
  paragraph: string | null;
  benefits: string[];
  faqs: MembershipFaq[];
  join_url_or_phone: string | null;
};

function parseJoinUrlOrPhone(raw: string | null): Parsed<string | null> {
  if (!raw) return { ok: true, data: null };
  // Si parece una URL o contiene esquema (ej. http:, https:, javascript:, www.)
  const looksLikeUrl =
    /^[a-z][a-z0-9+.-]*:/i.test(raw) ||
    raw.includes("://") ||
    /^www\./i.test(raw);
  if (looksLikeUrl) {
    try {
      const u = new URL(raw);
      if (u.protocol === "http:" || u.protocol === "https:") {
        return { ok: true, data: u.toString() };
      }
    } catch {
      // noop
    }
    return {
      ok: false,
      error:
        "El enlace para asociarse debe empezar con http:// o https://, o bien ser un número de WhatsApp.",
    };
  }
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 6) {
    return {
      ok: false,
      error:
        "Ingresá un número de WhatsApp válido (al menos 6 dígitos) o un enlace https://.",
    };
  }
  return { ok: true, data: raw };
}

export function parseMembershipInfoForm(
  formData: FormData
): Parsed<MembershipInfoInput> {
  const joinParsed = parseJoinUrlOrPhone(str(formData, "join_url_or_phone"));
  if (!joinParsed.ok) return joinParsed;

  let benefits: string[] = [];
  const rawBenefits = str(formData, "benefits_json");
  if (rawBenefits) {
    try {
      const parsed = JSON.parse(rawBenefits);
      if (!Array.isArray(parsed)) {
        return { ok: false, error: "Formato inválido en beneficios." };
      }
      benefits = parsed
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean);
    } catch {
      return { ok: false, error: "Formato inválido en beneficios." };
    }
  }

  let faqs: MembershipFaq[] = [];
  const rawFaqs = str(formData, "faqs_json");
  if (rawFaqs) {
    try {
      const parsed = JSON.parse(rawFaqs);
      if (!Array.isArray(parsed)) {
        return { ok: false, error: "Formato inválido en preguntas frecuentes." };
      }
      for (const item of parsed) {
        if (!item || typeof item !== "object") continue;
        const q = typeof item.question === "string" ? item.question.trim() : "";
        const a = typeof item.answer === "string" ? item.answer.trim() : "";
        if (!q && !a) continue;
        if (!q || !a) {
          return {
            ok: false,
            error:
              "Cada pregunta frecuente debe completar tanto la pregunta como la respuesta.",
          };
        }
        faqs.push({ question: q, answer: a });
      }
    } catch {
      return { ok: false, error: "Formato inválido en preguntas frecuentes." };
    }
  }

  return {
    ok: true,
    data: {
      subtitle: str(formData, "subtitle"),
      paragraph: str(formData, "paragraph"),
      benefits,
      faqs,
      join_url_or_phone: joinParsed.data,
    },
  };
}

export function parseSponsorCategoryForm(
  formData: FormData
): Parsed<{ name: string }> {
  const name = str(formData, "name");
  if (!name) {
    return {
      ok: false,
      error: "El nombre de la categoría de sponsor es obligatorio.",
    };
  }
  return { ok: true, data: { name } };
}

export type SponsorInput = {
  name: string;
  sponsor_category_id: string;
  logo_url: string | null;
  website_url: string | null;
};

export function parseSponsorForm(formData: FormData): Parsed<SponsorInput> {
  const name = str(formData, "name");
  if (!name) {
    return { ok: false, error: "El nombre del sponsor es obligatorio." };
  }
  const sponsor_category_id = str(formData, "sponsor_category_id");
  if (
    !sponsor_category_id ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      sponsor_category_id
    )
  ) {
    return { ok: false, error: "Seleccioná una categoría para el sponsor." };
  }

  const websiteParsed = parseStrictHttpUrl(
    str(formData, "website_url"),
    "sitio web"
  );
  if (!websiteParsed.ok) return websiteParsed;

  return {
    ok: true,
    data: {
      name,
      sponsor_category_id,
      logo_url: parseOptionalPublicUrl(str(formData, "logo_url")),
      website_url: websiteParsed.data,
    },
  };
}

// ---------------------------------------------------------------------
// Fase 5: Planteles y Noticias
// ---------------------------------------------------------------------

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseDisciplineForm(
  formData: FormData
): Parsed<{ name: string }> {
  const name = str(formData, "name");
  if (!name) {
    return { ok: false, error: "El nombre de la disciplina es obligatorio." };
  }
  return { ok: true, data: { name } };
}

export function parseSquadCategoryForm(
  formData: FormData
): Parsed<{ name: string; discipline_id: string }> {
  const name = str(formData, "name");
  if (!name) {
    return { ok: false, error: "El nombre de la categoría es obligatorio." };
  }
  const discipline_id = str(formData, "discipline_id");
  if (!discipline_id || !UUID_REGEX.test(discipline_id)) {
    return { ok: false, error: "Seleccioná una disciplina válida." };
  }
  return { ok: true, data: { name, discipline_id } };
}

function parseBirthDate(raw: string | null): Parsed<string | null> {
  if (!raw) return { ok: true, data: null };
  if (!isValidDate(raw)) {
    return { ok: false, error: "La fecha de nacimiento no es válida." };
  }
  const today = todayISO();
  if (raw > today) {
    return {
      ok: false,
      error: "La fecha de nacimiento no puede ser futura.",
    };
  }
  const [ty, tm, td] = today.split("-");
  const minDate = `${Number(ty) - 100}-${tm}-${td}`;
  if (raw < minDate) {
    return {
      ok: false,
      error: "La fecha de nacimiento no puede superar los 100 años.",
    };
  }
  return { ok: true, data: raw };
}

function parseCareerHistory(
  rawJson: string | null
): Parsed<CareerHistoryItem[]> {
  if (!rawJson) return { ok: true, data: [] };
  try {
    const arr = JSON.parse(rawJson);
    if (!Array.isArray(arr)) {
      return { ok: false, error: "Formato inválido en la trayectoria." };
    }
    const items: CareerHistoryItem[] = [];
    for (const item of arr) {
      if (!item || typeof item !== "object") continue;
      const club_name =
        typeof item.club_name === "string" ? item.club_name.trim() : "";
      const period = typeof item.period === "string" ? item.period.trim() : "";
      const logoRaw =
        typeof item.logo_url === "string" ? item.logo_url.trim() : null;
      if (!club_name && !period && !logoRaw) continue;
      if (!club_name || !period) {
        return {
          ok: false,
          error:
            "Cada club de la trayectoria debe completar nombre del club y período.",
        };
      }
      items.push({
        club_name,
        logo_url: parseOptionalPublicUrl(logoRaw),
        period,
      });
    }
    return { ok: true, data: items };
  } catch {
    return { ok: false, error: "Formato inválido en la trayectoria." };
  }
}

export function parseDisciplineRoleGroupForm(
  formData: FormData
): Parsed<{ discipline_id: string; name: string }> {
  const discipline_id = str(formData, "discipline_id");
  if (!discipline_id || !UUID_REGEX.test(discipline_id)) {
    return { ok: false, error: "Seleccioná una disciplina válida." };
  }
  const name = str(formData, "name");
  if (!name) {
    return { ok: false, error: "El nombre del grupo es obligatorio." };
  }
  if (name.length > 60) {
    return {
      ok: false,
      error: "El nombre del grupo no puede superar los 60 caracteres.",
    };
  }
  return { ok: true, data: { discipline_id, name } };
}

export function parseDisciplineRoleForm(
  formData: FormData
): Parsed<{
  discipline_id: string;
  member_type: MemberType;
  name: string;
  group_id: string | null;
}> {
  const discipline_id = str(formData, "discipline_id");
  if (!discipline_id || !UUID_REGEX.test(discipline_id)) {
    return { ok: false, error: "Seleccioná una disciplina válida." };
  }
  const member_type = str(formData, "member_type") as MemberType | null;
  if (member_type !== "PLAYER" && member_type !== "STAFF") {
    return { ok: false, error: "Elegí si es Posición de Jugador o Cargo de CT." };
  }
  const name = str(formData, "name");
  if (!name) {
    return {
      ok: false,
      error:
        member_type === "PLAYER"
          ? "El nombre de la posición es obligatorio."
          : "El nombre del cargo es obligatorio.",
    };
  }
  let group_id: string | null = null;
  if (member_type === "PLAYER") {
    const rawGroup = str(formData, "group_id");
    if (rawGroup) {
      if (!UUID_REGEX.test(rawGroup)) {
        return { ok: false, error: "El grupo seleccionado no es válido." };
      }
      group_id = rawGroup;
    }
  }
  return { ok: true, data: { discipline_id, member_type, name, group_id } };
}

export type RoleSelection =
  | { kind: "none" }
  | { kind: "legacy" }
  | { kind: "role"; roleId: string };

function parseRoleSelection(raw: string | null): Parsed<RoleSelection> {
  if (!raw) return { ok: true, data: { kind: "none" } };
  if (raw === "__legacy__") return { ok: true, data: { kind: "legacy" } };
  if (UUID_REGEX.test(raw)) {
    return { ok: true, data: { kind: "role", roleId: raw } };
  }
  return { ok: false, error: "La posición o cargo seleccionado no es válido." };
}

export type SquadMemberProFields = {
  birth_city: string | null;
  birth_country: string | null;
  dominant_side: DominantSide | null;
  biography: string | null;
  career_history: CareerHistoryItem[];
};

export type SquadMemberInput = {
  category_id: string;
  category_ids: string[];
  member_type: MemberType;
  first_name: string;
  last_name: string;
  gender: SquadMemberGender;
  birth_date: string | null;
  role: RoleSelection;
  jersey_number: number | null;
  photo_url: string | null;
  /** undefined = omitir en UPDATE cuando el club está en BASICO (preserva datos previos de PRO). */
  proFields?: SquadMemberProFields;
};

export function parseSquadMemberForm(
  formData: FormData,
  options: { allowProFields: boolean; isUpdate: boolean }
): Parsed<SquadMemberInput> {
  const categoryIds: string[] = [];
  const rawCategoryIds = str(formData, "category_ids_json");
  if (rawCategoryIds) {
    try {
      const parsed = JSON.parse(rawCategoryIds);
      if (Array.isArray(parsed)) {
        const seen = new Set<string>();
        for (const item of parsed) {
          const cid = typeof item === "string" ? item.trim() : "";
          if (cid && UUID_REGEX.test(cid) && !seen.has(cid)) {
            seen.add(cid);
            categoryIds.push(cid);
          }
        }
      }
    } catch {
      return { ok: false, error: "Las categorías seleccionadas no son válidas." };
    }
  }

  const singleCategoryId = str(formData, "category_id");
  if (singleCategoryId && UUID_REGEX.test(singleCategoryId) && !categoryIds.includes(singleCategoryId)) {
    categoryIds.unshift(singleCategoryId);
  }

  if (categoryIds.length === 0) {
    return { ok: false, error: "Seleccioná al menos una categoría válida." };
  }
  const category_id = categoryIds[0];

  const member_type = str(formData, "member_type") as MemberType | null;
  if (member_type !== "PLAYER" && member_type !== "STAFF") {
    return { ok: false, error: "Elegí si es Jugador o Cuerpo Técnico." };
  }

  const first_name = str(formData, "first_name");
  const last_name = str(formData, "last_name");
  if (!first_name || !last_name) {
    return {
      ok: false,
      error: "El nombre y el apellido son obligatorios.",
    };
  }

  const rawGender = str(formData, "gender");
  const gender: SquadMemberGender =
    rawGender && (SQUAD_MEMBER_GENDERS as readonly string[]).includes(rawGender)
      ? (rawGender as SquadMemberGender)
      : "M";

  const birthParsed = parseBirthDate(str(formData, "birth_date"));
  if (!birthParsed.ok) return birthParsed;

  const roleParsed = parseRoleSelection(str(formData, "role_selection"));
  if (!roleParsed.ok) return roleParsed;

  let jersey_number: number | null = null;
  if (member_type === "PLAYER") {
    const rawJersey = str(formData, "jersey_number");
    if (rawJersey !== null) {
      if (!/^\d+$/.test(rawJersey)) {
        return {
          ok: false,
          error: "El dorsal debe ser un número entero ≥ 0.",
        };
      }
      const n = Number(rawJersey);
      if (!Number.isSafeInteger(n) || n < 0) {
        return {
          ok: false,
          error: "El dorsal debe ser un número entero ≥ 0.",
        };
      }
      jersey_number = n;
    }
  }

  let proFields: SquadMemberProFields | undefined;
  if (options.allowProFields) {
    const careerParsed = parseCareerHistory(str(formData, "career_history_json"));
    if (!careerParsed.ok) return careerParsed;

    let birth_city: string | null = null;
    let birth_country: string | null = null;
    let dominant_side: DominantSide | null = null;

    if (member_type === "PLAYER") {
      birth_city = str(formData, "birth_city");
      birth_country = str(formData, "birth_country");
      const rawSide = str(formData, "dominant_side") as DominantSide | null;
      if (rawSide) {
        if (!DOMINANT_SIDES.includes(rawSide)) {
          return { ok: false, error: "El lado hábil seleccionado no es válido." };
        }
        dominant_side = rawSide;
      }
    }

    proFields = {
      birth_city,
      birth_country,
      dominant_side,
      biography: str(formData, "biography"),
      career_history: careerParsed.data,
    };
  } else if (!options.isUpdate) {
    // En INSERT con plan BASICO inicializamos limpio.
    proFields = {
      birth_city: null,
      birth_country: null,
      dominant_side: null,
      biography: null,
      career_history: [],
    };
  }

  return {
    ok: true,
    data: {
      category_id,
      category_ids: categoryIds,
      member_type,
      first_name,
      last_name,
      gender,
      birth_date: birthParsed.data,
      role: roleParsed.data,
      jersey_number,
      photo_url: parseOptionalPublicUrl(str(formData, "photo_url")),
      proFields,
    },
  };
}

export function parseNewsCategoryForm(
  formData: FormData
): Parsed<{ name: string; slug: string }> {
  const name = str(formData, "name");
  if (!name) {
    return {
      ok: false,
      error: "El nombre de la categoría de noticias es obligatorio.",
    };
  }
  const slug = slugify(name);
  if (!slug || !SLUG_REGEX.test(slug)) {
    return {
      ok: false,
      error:
        "El nombre debe incluir al menos una letra o número para generar el slug.",
    };
  }
  return { ok: true, data: { name, slug } };
}

export type NewsFormInput = {
  category_id: string | null;
  title: string;
  slug: string;
  slugManual: boolean;
  subtitle: string | null;
  summary: string | null;
  content: string | null;
  image_url: string | null;
  gallery_images: string[] | null;
  tags: string[];
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
};

export function parseNewsForm(
  formData: FormData,
  timeZone: string = APP_TIME_ZONE
): Parsed<NewsFormInput> {
  const title = str(formData, "title");
  if (!title) {
    return { ok: false, error: "El título de la noticia es obligatorio." };
  }

  const slugManual = formData.get("slug_manual") === "1";
  const rawSlug = str(formData, "slug");
  const slug = slugManual
    ? (rawSlug ?? "").toLowerCase()
    : (rawSlug ? slugify(rawSlug) : slugify(title)) || "noticia";

  if (!SLUG_REGEX.test(slug)) {
    return {
      ok: false,
      error:
        "El slug solo puede tener minúsculas, números y guiones (ej: victoria-de-local).",
    };
  }

  const category_id = str(formData, "category_id");
  if (category_id && !UUID_REGEX.test(category_id)) {
    return { ok: false, error: "La categoría seleccionada no es válida." };
  }

  let tags: string[] = [];
  const rawTags = str(formData, "tags_json");
  if (rawTags) {
    try {
      const parsed = JSON.parse(rawTags);
      if (!Array.isArray(parsed)) {
        return { ok: false, error: "Formato inválido en etiquetas." };
      }
      const seen = new Set<string>();
      for (const item of parsed) {
        const tag = typeof item === "string" ? item.trim() : "";
        if (!tag) continue;
        const key = tag.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        tags.push(tag);
      }
    } catch {
      return { ok: false, error: "Formato inválido en etiquetas." };
    }
  }

  const is_featured = formData.get("is_featured") === "on";
  const is_published = formData.get("is_published") === "on";

  const rawPublishedAt = str(formData, "published_at");
  let published_at: string | null = null;
  if (rawPublishedAt) {
    published_at = fromClubDateTimeLocal(rawPublishedAt, timeZone);
    if (!published_at) {
      return {
        ok: false,
        error: "La fecha de publicación no es válida.",
      };
    }
  } else if (is_published) {
    published_at = new Date().toISOString();
  }

  let gallery: string[] = [];
  const rawGallery = str(formData, "gallery_images_json");
  if (rawGallery) {
    try {
      const parsed = JSON.parse(rawGallery);
      if (!Array.isArray(parsed)) {
        return { ok: false, error: "Formato inválido en galería de imágenes." };
      }
      const seen = new Set<string>();
      for (const item of parsed) {
        const clean = parseOptionalPublicUrl(
          typeof item === "string" ? item.trim() : null
        );
        if (!clean || seen.has(clean)) continue;
        seen.add(clean);
        gallery.push(clean);
      }
    } catch {
      return { ok: false, error: "Formato inválido en galería de imágenes." };
    }
  } else {
    const single = parseOptionalPublicUrl(str(formData, "image_url"));
    if (single) gallery = [single];
  }

  return {
    ok: true,
    data: {
      category_id,
      title,
      slug,
      slugManual,
      subtitle: str(formData, "subtitle"),
      summary: str(formData, "summary"),
      content: str(formData, "content"),
      image_url: gallery[0] ?? null,
      gallery_images: gallery.length > 0 ? gallery : null,
      tags,
      is_featured,
      is_published,
      published_at,
    },
  };
}

export function parseDefaultNewsCoverForm(
  formData: FormData
): Parsed<{ mode: DefaultNewsImageMode; url: string | null }> {
  const rawMode = str(formData, "default_news_image_mode");
  const mode: DefaultNewsImageMode =
    rawMode &&
    (DEFAULT_NEWS_IMAGE_MODES as readonly string[]).includes(rawMode)
      ? (rawMode as DefaultNewsImageMode)
      : "AUTO";

  const url = parseOptionalPublicUrl(str(formData, "default_news_image_url"));
  if (mode === "CUSTOM" && !url) {
    return {
      ok: false,
      error: "Subí una imagen por defecto o elegí el modo automático.",
    };
  }

  return { ok: true, data: { mode, url } };
}

export function parsePlanTaglinesForm(
  formData: FormData
): { ok: true; value: PlanTaglinesConfig | null } | { ok: false; error: string } {
  const result: PlanTaglinesConfig = {};
  for (const [field, key, label] of [
    ["plan_tagline_basico", "basico", "la bajada del Plan Base"],
    ["plan_tagline_club", "club", "la bajada del Plan Club"],
    ["plan_tagline_pro", "pro", "la bajada del Plan Pro"],
  ] as const) {
    const val = str(formData, field);
    if (val) {
      if (val.length > 240) {
        return {
          ok: false,
          error: `El texto de ${label} no puede superar 240 caracteres.`,
        };
      }
      result[key] = val;
    }
  }
  return {
    ok: true,
    value: Object.keys(result).length > 0 ? result : null,
  };
}

function validateFeatureCell(
  raw: unknown,
  rowIdx: number,
  planName: string
): { ok: true; value: PlanFeatureValue } | { ok: false; error: string } {
  if (typeof raw === "boolean") return { ok: true, value: raw };
  if (typeof raw === "string") {
    const clean = raw.trim();
    if (!clean) {
      return {
        ok: false,
        error: `El valor de ${planName} en la fila ${rowIdx + 1} no puede estar vacío.`,
      };
    }
    if (clean.length > 60) {
      return {
        ok: false,
        error: `El texto de ${planName} en la fila ${rowIdx + 1} no puede superar 60 caracteres.`,
      };
    }
    return { ok: true, value: clean };
  }
  return {
    ok: false,
    error: `Valor inválido en ${planName} de la fila ${rowIdx + 1}.`,
  };
}

export function parsePlanFeaturesJson(
  raw: string | null
):
  | { ok: true; value: PlanFeatureConfigItem[] | null }
  | { ok: false; error: string } {
  if (!raw) return { ok: true, value: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Formato inválido en los ítems de planes." };
  }
  if (!Array.isArray(parsed)) {
    return { ok: false, error: "Los ítems de planes deben ser una lista." };
  }
  if (parsed.length === 0) {
    return {
      ok: false,
      error: "Debe haber al menos 1 ítem o restaurar los valores por defecto.",
    };
  }
  if (parsed.length > 25) {
    return { ok: false, error: "Máximo 25 ítems por tarjeta de plan." };
  }

  const items: PlanFeatureConfigItem[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const entry = parsed[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return { ok: false, error: `Ítem de plan #${i + 1} inválido.` };
    }
    const obj = entry as Record<string, unknown>;
    const label = typeof obj.label === "string" ? obj.label.trim() : "";
    if (!label) {
      return {
        ok: false,
        error: `El texto de la fila #${i + 1} de planes es obligatorio.`,
      };
    }
    if (label.length > 140) {
      return {
        ok: false,
        error: `La fila #${i + 1} de planes no puede superar 140 caracteres.`,
      };
    }
    const basico = validateFeatureCell(obj.basico, i, "Plan Base");
    if (!basico.ok) return basico;
    const club = validateFeatureCell(obj.club, i, "Plan Club");
    if (!club.ok) return club;
    const pro = validateFeatureCell(obj.pro, i, "Plan Pro");
    if (!pro.ok) return pro;

    const rawId = typeof obj.id === "string" ? obj.id.trim() : "";
    items.push({
      id: rawId ? rawId.slice(0, 64) : `feature-${i + 1}`,
      label,
      basico: basico.value,
      club: club.value,
      pro: pro.value,
    });
  }

  return { ok: true, value: items };
}

export function parseLandingFaqsJson(
  raw: string | null
):
  | { ok: true; value: LandingFaqConfigItem[] | null }
  | { ok: false; error: string } {
  if (!raw) return { ok: true, value: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Formato inválido en las preguntas frecuentes." };
  }
  if (!Array.isArray(parsed)) {
    return {
      ok: false,
      error: "Las preguntas frecuentes deben ser una lista.",
    };
  }
  if (parsed.length === 0) {
    return {
      ok: false,
      error: "Debe haber al menos 1 pregunta o restaurar las FAQs por defecto.",
    };
  }
  if (parsed.length > 30) {
    return { ok: false, error: "Máximo 30 preguntas frecuentes." };
  }

  const items: LandingFaqConfigItem[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const entry = parsed[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return { ok: false, error: `Pregunta #${i + 1} inválida.` };
    }
    const obj = entry as Record<string, unknown>;
    const question =
      typeof obj.question === "string" ? obj.question.trim() : "";
    const answer = typeof obj.answer === "string" ? obj.answer.trim() : "";
    if (!question || !answer) {
      return {
        ok: false,
        error: `La pregunta y respuesta de la FAQ #${i + 1} son obligatorias.`,
      };
    }
    if (question.length > 220) {
      return {
        ok: false,
        error: `La pregunta #${i + 1} no puede superar 220 caracteres.`,
      };
    }
    if (answer.length > 1500) {
      return {
        ok: false,
        error: `La respuesta #${i + 1} no puede superar 1500 caracteres.`,
      };
    }
    const rawId = typeof obj.id === "string" ? obj.id.trim() : "";
    items.push({
      id: rawId ? rawId.slice(0, 64) : `faq-${i + 1}`,
      question,
      answer,
      is_active: obj.is_active !== false,
    });
  }

  return { ok: true, value: items };
}
