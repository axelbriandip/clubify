export type PublicRouteOption = {
  value: string;
  label: string;
};

export const EXTERNAL_URL_OPTION = "__external__";

export const PUBLIC_ROUTES: PublicRouteOption[] = [
  { value: "/", label: "Inicio" },
  { value: "/club/quienes-somos", label: "Club — Quiénes Somos" },
  { value: "/club/historia", label: "Club — Historia" },
  { value: "/club/contacto", label: "Club — Contacto" },
  { value: "/planteles", label: "Planteles" },
  { value: "/noticias", label: "Noticias" },
  { value: "/socios", label: "Socios" },
  { value: "#sponsors", label: "Sponsors" },
];

const LEGACY_CLUB_ROUTES: Record<string, string> = {
  "/club": "/club/quienes-somos",
  "/club#quienes-somos": "/club/quienes-somos",
  "/club#historia": "/club/historia",
  "/club#contacto": "/club/contacto",
};

const ROUTE_LABELS = new Map(PUBLIC_ROUTES.map((r) => [r.value, r.label]));

export function normalizeKnownPublicRoute(value: string): string {
  return LEGACY_CLUB_ROUTES[value] ?? value;
}

export function isKnownPublicRoute(value: string): boolean {
  return ROUTE_LABELS.has(normalizeKnownPublicRoute(value));
}

/** Determina el valor del <select> y del input externo a partir de `button_url`. */
export function resolveButtonUrlSelection(buttonUrl: string | null | undefined): {
  mode: string;
  externalUrl: string;
} {
  if (!buttonUrl) return { mode: "", externalUrl: "" };
  const normalized = normalizeKnownPublicRoute(buttonUrl);
  if (ROUTE_LABELS.has(normalized)) {
    return { mode: normalized, externalUrl: "" };
  }
  return { mode: EXTERNAL_URL_OPTION, externalUrl: buttonUrl };
}

/** Etiqueta legible para mostrar en la tarjeta del slide en el panel. */
export function formatButtonUrlLabel(buttonUrl: string | null | undefined): string | null {
  if (!buttonUrl) return null;
  const normalized = normalizeKnownPublicRoute(buttonUrl);
  const label = ROUTE_LABELS.get(normalized);
  if (label) return `${label} (${normalized})`;
  return buttonUrl;
}
