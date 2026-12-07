import type { AppLocale } from "@/lib/i18n/types";

export type ClubColorTone = "dark" | "medium" | "light";

export type CuratedClubColor = {
  id: string;
  hex: string;
  luminanceTone: ClubColorTone;
  names: Record<AppLocale, string>;
};

export const CURATED_CLUB_COLORS: readonly CuratedClubColor[] = [
  {
    id: "navy",
    hex: "#0B1B33",
    luminanceTone: "dark",
    names: {
      "es-AR": "Azul Marino",
      "es-ES": "Azul Marino",
      en: "Navy Blue",
    },
  },
  {
    id: "royal-blue",
    hex: "#1D4ED8",
    luminanceTone: "medium",
    names: {
      "es-AR": "Azul Real",
      "es-ES": "Azul Real",
      en: "Royal Blue",
    },
  },
  {
    id: "sky-blue",
    hex: "#0EA5E9",
    luminanceTone: "medium",
    names: {
      "es-AR": "Celeste",
      "es-ES": "Azul Celeste",
      en: "Sky Blue",
    },
  },
  {
    id: "teal",
    hex: "#0F766E",
    luminanceTone: "dark",
    names: {
      "es-AR": "Turquesa / Petróleo",
      "es-ES": "Verde Petróleo",
      en: "Teal",
    },
  },
  {
    id: "passion-red",
    hex: "#DC2626",
    luminanceTone: "medium",
    names: {
      "es-AR": "Rojo Pasión",
      "es-ES": "Rojo Pasión",
      en: "Crimson Red",
    },
  },
  {
    id: "crimson",
    hex: "#881337",
    luminanceTone: "dark",
    names: {
      "es-AR": "Carmesí / Granate",
      "es-ES": "Granate",
      en: "Burgundy",
    },
  },
  {
    id: "bordeaux",
    hex: "#6B1229",
    luminanceTone: "dark",
    names: {
      "es-AR": "Bordó",
      "es-ES": "Burdeos",
      en: "Maroon",
    },
  },
  {
    id: "orange",
    hex: "#EA580C",
    luminanceTone: "medium",
    names: {
      "es-AR": "Naranja",
      "es-ES": "Naranja",
      en: "Orange",
    },
  },
  {
    id: "amber-gold",
    hex: "#D97706",
    luminanceTone: "medium",
    names: {
      "es-AR": "Ámbar / Dorado",
      "es-ES": "Ámbar / Dorado",
      en: "Amber Gold",
    },
  },
  {
    id: "gold-yellow",
    hex: "#EAB308",
    luminanceTone: "light",
    names: {
      "es-AR": "Amarillo Oro",
      "es-ES": "Amarillo Oro",
      en: "Gold Yellow",
    },
  },
  {
    id: "grass-green",
    hex: "#15803D",
    luminanceTone: "dark",
    names: {
      "es-AR": "Verde Césped",
      "es-ES": "Verde Césped",
      en: "Pitch Green",
    },
  },
  {
    id: "forest-green",
    hex: "#14532D",
    luminanceTone: "dark",
    names: {
      "es-AR": "Verde Bosque",
      "es-ES": "Verde Bosque",
      en: "Forest Green",
    },
  },
  {
    id: "emerald-green",
    hex: "#059669",
    luminanceTone: "medium",
    names: {
      "es-AR": "Verde Esmeralda",
      "es-ES": "Verde Esmeralda",
      en: "Emerald Green",
    },
  },
  {
    id: "violet-purple",
    hex: "#6D28D9",
    luminanceTone: "dark",
    names: {
      "es-AR": "Violeta / Púrpura",
      "es-ES": "Morado / Púrpura",
      en: "Royal Purple",
    },
  },
  {
    id: "magenta-pink",
    hex: "#BE185D",
    luminanceTone: "medium",
    names: {
      "es-AR": "Rosa / Magenta",
      "es-ES": "Magenta",
      en: "Magenta",
    },
  },
  {
    id: "mahogany-brown",
    hex: "#78350F",
    luminanceTone: "dark",
    names: {
      "es-AR": "Marrón / Caoba",
      "es-ES": "Marrón / Caoba",
      en: "Mahogany",
    },
  },
  {
    id: "charcoal-black",
    hex: "#111827",
    luminanceTone: "dark",
    names: {
      "es-AR": "Negro Carbón",
      "es-ES": "Negro Carbón",
      en: "Charcoal Black",
    },
  },
  {
    id: "slate-gray",
    hex: "#475569",
    luminanceTone: "medium",
    names: {
      "es-AR": "Gris Pizarra",
      "es-ES": "Gris Pizarra",
      en: "Slate Gray",
    },
  },
  {
    id: "silver-light",
    hex: "#CBD5E1",
    luminanceTone: "light",
    names: {
      "es-AR": "Plata / Gris Claro",
      "es-ES": "Plata / Gris Claro",
      en: "Silver Gray",
    },
  },
  {
    id: "pure-white",
    hex: "#FFFFFF",
    luminanceTone: "light",
    names: {
      "es-AR": "Blanco Puro",
      "es-ES": "Blanco Puro",
      en: "Pure White",
    },
  },
] as const;

export function findCuratedColorByHex(
  hex: string | null | undefined
): CuratedClubColor | null {
  if (!hex) return null;
  const normalized = hex.trim().toUpperCase();
  return (
    CURATED_CLUB_COLORS.find((c) => c.hex.toUpperCase() === normalized) ?? null
  );
}
