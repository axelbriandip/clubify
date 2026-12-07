/** "2026-12-05" -> "05/12/2026" (sin desfasaje de zona horaria). */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const [y, m, d] = value.slice(0, 10).split("-");
  if (!y || !m || !d) return "—";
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

export const APP_TIME_ZONE = "America/Argentina/Buenos_Aires";

const isoFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "Hoy" (YYYY-MM-DD) en Argentina, igual en servidor (UTC) y en el navegador. */
export function todayISO(): string {
  return isoFormatter.format(new Date());
}

const dateTimePartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Convierte un `timestamptz` ISO en `YYYY-MM-DDTHH:mm` en hora Argentina. */
export function toArgDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = Object.fromEntries(
    dateTimePartsFormatter.formatToParts(d).map((p) => [p.type, p.value])
  );
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}`;
}

/** Convierte `YYYY-MM-DDTHH:mm` (hora Argentina, UTC-03:00) a ISO UTC para Postgres. */
export function fromArgDateTimeLocal(localValue: string): string | null {
  const m = localValue.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/);
  if (!m) return null;
  const parsed = new Date(`${m[1]}T${m[2]}:00-03:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  // Verifica que no haya desbordado (ej. 2026-02-31)
  if (toArgDateTimeLocal(parsed.toISOString()) !== localValue) return null;
  return parsed.toISOString();
}

/** Formatea `timestamptz` a "DD/MM/AAAA HH:mm" en hora Argentina. */
export function formatArgDateTime(iso: string | null | undefined): string {
  const local = toArgDateTimeLocal(iso);
  if (!local) return "—";
  const [date, time] = local.split("T");
  return `${formatDate(date)} ${time} hs`;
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

/** Días desde hoy (Argentina) hasta la fecha (negativo = vencida). */
export function daysUntil(value: string): number {
  return Math.round((parseISO(value) - parseISO(todayISO())) / 86_400_000);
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

/** Edad en años según la fecha actual en Argentina (`todayISO()`), sin desfase UTC. */
export function calculateAge(birthDate: string | null | undefined): number | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}/.test(birthDate)) return null;
  const [by, bm, bd] = birthDate.slice(0, 10).split("-").map(Number);
  const [ty, tm, td] = todayISO().split("-").map(Number);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age--;
  return age >= 0 ? age : null;
}
