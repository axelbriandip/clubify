import { DEFAULT_LOCALE, LOCALE_META, type AppLocale } from "@/lib/i18n/types";
import {
  DEFAULT_TIME_ZONE,
  getTimeZoneShortLabel,
  normalizeTimeZone,
} from "@/lib/timezones";

/** "2026-12-05" -> "05/12/2026" (o "12/05/2026" en en), sin desfasaje de zona horaria. */
export function formatDate(
  value: string | null | undefined,
  locale: AppLocale = DEFAULT_LOCALE
): string {
  if (!value) return "—";
  const [y, m, d] = value.slice(0, 10).split("-");
  if (!y || !m || !d) return "—";
  if (locale === "en") return `${m}/${d}/${y}`;
  return `${d}/${m}/${y}`;
}

const ars = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
});

export function formatARS(value: number): string {
  return ars.format(value);
}

export const APP_TIME_ZONE = DEFAULT_TIME_ZONE;

function getDateTimePartsInZone(date: Date, timeZone: string) {
  const safeTz = normalizeTimeZone(timeZone);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: safeTz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour,
    minute: parts.minute,
  };
}

/** "Hoy" (YYYY-MM-DD) en la zona horaria indicada (por defecto Argentina). */
export function todayISOInZone(timeZone: string = APP_TIME_ZONE): string {
  const safeTz = normalizeTimeZone(timeZone);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** "Hoy" (YYYY-MM-DD) en Argentina, igual en servidor (UTC) y en el navegador. */
export function todayISO(): string {
  return todayISOInZone(APP_TIME_ZONE);
}

/** Convierte un `timestamptz` ISO en `YYYY-MM-DDTHH:mm` en la zona horaria del club. */
export function toClubDateTimeLocal(
  iso: string | null | undefined,
  timeZone: string = APP_TIME_ZONE
): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = getDateTimePartsInZone(d, timeZone);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Convierte un `timestamptz` ISO en `YYYY-MM-DDTHH:mm` en hora Argentina. */
export function toArgDateTimeLocal(iso: string | null | undefined): string {
  return toClubDateTimeLocal(iso, APP_TIME_ZONE);
}

/**
 * Convierte `YYYY-MM-DDTHH:mm` (en la zona horaria del club, contemplando DST)
 * a ISO UTC para Postgres.
 */
export function fromClubDateTimeLocal(
  localValue: string,
  timeZone: string = APP_TIME_ZONE
): string | null {
  const m = localValue.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);

  const safeTz = normalizeTimeZone(timeZone);
  const guessUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);

  const calcOffsetMs = (utcMs: number) => {
    const p = getDateTimePartsInZone(new Date(utcMs), safeTz);
    const zonedAsUtc = Date.UTC(
      Number(p.year),
      Number(p.month) - 1,
      Number(p.day),
      Number(p.hour),
      Number(p.minute),
      0
    );
    return zonedAsUtc - utcMs;
  };

  let candidateMs = guessUtcMs - calcOffsetMs(guessUtcMs);
  let candidateIso = new Date(candidateMs).toISOString();
  if (toClubDateTimeLocal(candidateIso, safeTz) === localValue) {
    return candidateIso;
  }

  // Segundo ajuste por si el primer intento cruzó una transición DST.
  candidateMs = guessUtcMs - calcOffsetMs(candidateMs);
  candidateIso = new Date(candidateMs).toISOString();
  if (toClubDateTimeLocal(candidateIso, safeTz) === localValue) {
    return candidateIso;
  }

  return null;
}

/** Convierte `YYYY-MM-DDTHH:mm` (hora Argentina) a ISO UTC para Postgres. */
export function fromArgDateTimeLocal(localValue: string): string | null {
  return fromClubDateTimeLocal(localValue, APP_TIME_ZONE);
}

/** Formatea `timestamptz` a fecha y hora legible en la zona horaria y locale del club. */
export function formatClubDateTime(
  iso: string | null | undefined,
  timeZone: string = APP_TIME_ZONE,
  locale: AppLocale = DEFAULT_LOCALE
): string {
  const safeTz = normalizeTimeZone(timeZone);
  const local = toClubDateTimeLocal(iso, safeTz);
  if (!local) return "—";
  const [date, time] = local.split("T");
  if (locale === "en") {
    const d = new Date(iso!);
    const formattedTime = new Intl.DateTimeFormat(LOCALE_META.en.intlLocale, {
      timeZone: safeTz,
      hour: "numeric",
      minute: "2-digit",
    }).format(d);
    return `${formatDate(date, locale)} ${formattedTime} (${getTimeZoneShortLabel(safeTz, "en", d)})`;
  }
  return `${formatDate(date, locale)} ${time} hs`;
}

/** Formatea `timestamptz` a "DD/MM/AAAA HH:mm" en hora Argentina. */
export function formatArgDateTime(iso: string | null | undefined): string {
  return formatClubDateTime(iso, APP_TIME_ZONE, "es-AR");
}

function parseISO(value: string): number {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Suma (o resta) días a una fecha YYYY-MM-DD sin desfases de zona horaria. */
export function addDays(value: string, days: number): string {
  return new Date(parseISO(value) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

/** Días desde hoy (en la zona horaria indicada) hasta la fecha (negativo = vencida). */
export function daysUntil(
  value: string,
  timeZone: string = APP_TIME_ZONE
): number {
  return Math.round(
    (parseISO(value) - parseISO(todayISOInZone(timeZone))) / 86_400_000
  );
}

/** Días del semáforo de vencimientos: ámbar si vence hoy o en ≤ 5 días. */
export const DUE_SOON_DAYS = 5;
/** Días de gracia tras el fin del plan. */
export const GRACE_DAYS = 5;

/** Separa las notas de un pago ("Método: X | Comprobante: Y | texto") en sus partes. */
export function splitPaymentNotes(notes: string | null): {
  method: string;
  receipt: string;
  extra: string;
} {
  const out = { method: "Transferencia", receipt: "", extra: "" };
  if (!notes) return out;
  const extra: string[] = [];
  for (const part of notes.split(" | ")) {
    if (part.startsWith("Método: ")) out.method = part.slice("Método: ".length);
    else if (part.startsWith("Comprobante: ")) {
      out.receipt = part.slice("Comprobante: ".length);
    } else extra.push(part);
  }
  out.extra = extra.join(" | ");
  return out;
}

/** Edad en años según la fecha actual en la zona horaria indicada, sin desfase UTC. */
export function calculateAge(
  birthDate: string | null | undefined,
  timeZone: string = APP_TIME_ZONE
): number | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}/.test(birthDate)) return null;
  const [by, bm, bd] = birthDate.slice(0, 10).split("-").map(Number);
  const [ty, tm, td] = todayISOInZone(timeZone).split("-").map(Number);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age--;
  return age >= 0 ? age : null;
}
