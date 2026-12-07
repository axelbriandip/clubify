export const DEFAULT_TIME_ZONE = "America/Argentina/Buenos_Aires";

export type TimeZoneOption = {
  value: string;
  label: string;
  shortTag: string;
};

export const CLUB_TIMEZONES: TimeZoneOption[] = [
  {
    value: "America/Argentina/Buenos_Aires",
    label: "Argentina (Buenos Aires, UTC-3)",
    shortTag: "ARG",
  },
  {
    value: "America/Montevideo",
    label: "Uruguay (Montevideo, UTC-3)",
    shortTag: "UY",
  },
  {
    value: "America/Santiago",
    label: "Chile (Santiago)",
    shortTag: "CL",
  },
  {
    value: "America/Asuncion",
    label: "Paraguay (Asunción)",
    shortTag: "PY",
  },
  {
    value: "America/Sao_Paulo",
    label: "Brasil (São Paulo)",
    shortTag: "BR",
  },
  {
    value: "America/Bogota",
    label: "Colombia (Bogotá, UTC-5)",
    shortTag: "CO",
  },
  {
    value: "America/Lima",
    label: "Perú (Lima, UTC-5)",
    shortTag: "PE",
  },
  {
    value: "America/Guayaquil",
    label: "Ecuador (Quito / Guayaquil, UTC-5)",
    shortTag: "EC",
  },
  {
    value: "America/Caracas",
    label: "Venezuela (Caracas, UTC-4)",
    shortTag: "VE",
  },
  {
    value: "America/Mexico_City",
    label: "México (Ciudad de México)",
    shortTag: "MX",
  },
  {
    value: "America/New_York",
    label: "EE. UU. Este (New York / Miami)",
    shortTag: "ET",
  },
  {
    value: "America/Chicago",
    label: "EE. UU. Centro (Chicago / Houston)",
    shortTag: "CT",
  },
  {
    value: "America/Los_Angeles",
    label: "EE. UU. Pacífico (Los Ángeles)",
    shortTag: "PT",
  },
  {
    value: "Europe/Madrid",
    label: "España (Madrid)",
    shortTag: "CET",
  },
  {
    value: "Europe/London",
    label: "Reino Unido (Londres)",
    shortTag: "UK",
  },
  {
    value: "UTC",
    label: "UTC (Tiempo Universal)",
    shortTag: "UTC",
  },
];

export function isValidTimeZone(tz: string | null | undefined): tz is string {
  if (!tz || typeof tz !== "string" || !tz.trim()) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz.trim() }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function normalizeTimeZone(tz: string | null | undefined): string {
  if (tz && isValidTimeZone(tz)) return tz.trim();
  return DEFAULT_TIME_ZONE;
}

export function getTimeZoneShortLabel(
  tz: string | null | undefined,
  locale = "es-AR",
  referenceDate: Date = new Date()
): string {
  const safeTz = normalizeTimeZone(tz);
  const preset = CLUB_TIMEZONES.find((item) => item.value === safeTz);
  if (preset) return preset.shortTag;

  try {
    const parts = new Intl.DateTimeFormat(locale, {
      timeZone: safeTz,
      timeZoneName: "short",
    }).formatToParts(referenceDate);
    const tzName = parts.find((p) => p.type === "timeZoneName")?.value;
    return tzName || safeTz;
  } catch {
    return safeTz;
  }
}
