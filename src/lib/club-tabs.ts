export type ClubTabKey =
  | "autoridades"
  | "quienes-somos"
  | "historia"
  | "contacto";

const VALID_TABS = new Set<ClubTabKey>([
  "autoridades",
  "quienes-somos",
  "historia",
  "contacto",
]);

export function normalizeClubTab(raw: string | undefined): ClubTabKey {
  if (raw && VALID_TABS.has(raw as ClubTabKey)) return raw as ClubTabKey;
  return "autoridades";
}
