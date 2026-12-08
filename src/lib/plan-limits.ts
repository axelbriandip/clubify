import type { PlanType } from "@/lib/clubs";

export type PlanLimits = {
  /** null = ilimitado */
  disciplines: number | null;
  categoriesPerDiscipline: number | null;
  activeNews: number | null;
  newsCategories: number | null;
  historyMilestones: number | null;
  sponsorCategories: number;
  sponsorsTotal: number;
  playerDetailPage: boolean;
  customDomain: boolean;
};

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  BASICO: {
    disciplines: 2,
    categoriesPerDiscipline: 3,
    activeNews: 15,
    newsCategories: 3,
    historyMilestones: 5,
    sponsorCategories: 1,
    sponsorsTotal: 3,
    playerDetailPage: false,
    customDomain: false,
  },
  PRO: {
    disciplines: null,
    categoriesPerDiscipline: null,
    activeNews: null,
    newsCategories: null,
    historyMilestones: null,
    sponsorCategories: 5,
    sponsorsTotal: 20,
    playerDetailPage: true,
    customDomain: true,
  },
};

export type PlanFeatureRow = {
  label: string;
  basico: string;
  pro: string;
};

function fmtLimit(n: number | null, singular: string, plural: string): string {
  if (n === null) return "Ilimitadas";
  return n === 1 ? `Hasta 1 ${singular}` : `Hasta ${n} ${plural}`;
}

export const PLAN_COMPARISON: PlanFeatureRow[] = [
  {
    label: "Ficha de Jugadores y CT",
    basico: "Grilla estándar (sin detalle)",
    pro: "Grilla + Página de detalle individual",
  },
  {
    label: "Disciplinas",
    basico: fmtLimit(PLAN_LIMITS.BASICO.disciplines, "disciplina", "disciplinas"),
    pro: "Ilimitadas",
  },
  {
    label: "Categorías por disciplina",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.categoriesPerDiscipline,
      "categoría",
      "categorías"
    ),
    pro: "Ilimitadas",
  },
  {
    label: "Noticias activas",
    basico: fmtLimit(PLAN_LIMITS.BASICO.activeNews, "noticia", "noticias"),
    pro: "Ilimitadas",
  },
  {
    label: "Categorías de noticias",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.newsCategories,
      "categoría",
      "categorías"
    ),
    pro: "Ilimitadas",
  },
  {
    label: "Historia (hitos)",
    basico: fmtLimit(PLAN_LIMITS.BASICO.historyMilestones, "hito", "hitos"),
    pro: "Ilimitados",
  },
  {
    label: "Tipos de sponsor",
    basico: fmtLimit(PLAN_LIMITS.BASICO.sponsorCategories, "tipo", "tipos"),
    pro: fmtLimit(PLAN_LIMITS.PRO.sponsorCategories, "tipo", "tipos"),
  },
  {
    label: "Sponsors totales",
    basico: fmtLimit(PLAN_LIMITS.BASICO.sponsorsTotal, "sponsor", "sponsors"),
    pro: fmtLimit(PLAN_LIMITS.PRO.sponsorsTotal, "sponsor", "sponsors"),
  },
  {
    label: "Dominio web",
    basico: "Ruta en Grex Club (/[slug])",
    pro: "Dominio propio habilitado",
  },
];
