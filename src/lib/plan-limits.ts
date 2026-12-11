import type { PlanType } from "@/lib/clubs";

export type PlanLimits = {
  /** null = ilimitado */
  disciplines: number | null;
  categoriesPerDiscipline: number | null;
  activeNews: number | null;
  newsCategories: number | null;
  newsPhotosPerNews: number;
  historyMilestones: number | null;
  sponsorCategories: number | null;
  sponsorsTotal: number | null;
  canFeatureNews: boolean;
  canScheduleNews: boolean;
  canUseNewsCategoriesAndTags: boolean;
  canUseAutoSharePlates: boolean;
  canShowFeaturedSquadOnHome: boolean;
  canUseDetailedPlayerProfile: boolean;
  canUseCustomDomain: boolean;
  hasPrioritySupport: boolean;
};

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  BASICO: {
    disciplines: 1,
    categoriesPerDiscipline: 1,
    activeNews: 20,
    newsCategories: 3,
    newsPhotosPerNews: 1,
    historyMilestones: 5,
    sponsorCategories: 1,
    sponsorsTotal: 3,
    canFeatureNews: false,
    canScheduleNews: false,
    canUseNewsCategoriesAndTags: true,
    canUseAutoSharePlates: true,
    canShowFeaturedSquadOnHome: false,
    canUseDetailedPlayerProfile: false,
    canUseCustomDomain: false,
    hasPrioritySupport: false,
  },
  CLUB: {
    disciplines: 3,
    categoriesPerDiscipline: 5,
    activeNews: 200,
    newsCategories: 10,
    newsPhotosPerNews: 10,
    historyMilestones: 50,
    sponsorCategories: 3,
    sponsorsTotal: 15,
    canFeatureNews: true,
    canScheduleNews: true,
    canUseNewsCategoriesAndTags: true,
    canUseAutoSharePlates: true,
    canShowFeaturedSquadOnHome: true,
    canUseDetailedPlayerProfile: true,
    canUseCustomDomain: true,
    hasPrioritySupport: true,
  },
  PRO: {
    disciplines: null,
    categoriesPerDiscipline: null,
    activeNews: null,
    newsCategories: null,
    newsPhotosPerNews: 40,
    historyMilestones: null,
    sponsorCategories: null,
    sponsorsTotal: null,
    canFeatureNews: true,
    canScheduleNews: true,
    canUseNewsCategoriesAndTags: true,
    canUseAutoSharePlates: true,
    canShowFeaturedSquadOnHome: true,
    canUseDetailedPlayerProfile: true,
    canUseCustomDomain: true,
    hasPrioritySupport: true,
  },
};

export type PlanFeatureRow = {
  label: string;
  basico: string;
  club: string;
  pro: string;
};

function fmtLimit(
  n: number | null,
  singular: string,
  plural: string,
  unlimitedLabel: string = "Ilimitadas"
): string {
  if (n === null) return unlimitedLabel;
  return n === 1 ? `Hasta 1 ${singular}` : `Hasta ${n} ${plural}`;
}

export const PLAN_COMPARISON: PlanFeatureRow[] = [
  {
    label: "Deportes / disciplinas",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.disciplines,
      "disciplina",
      "disciplinas",
      "Ilimitados"
    ),
    club: fmtLimit(
      PLAN_LIMITS.CLUB.disciplines,
      "disciplina",
      "disciplinas",
      "Ilimitados"
    ),
    pro: "Ilimitadas",
  },
  {
    label: "Categorías por deporte",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.categoriesPerDiscipline,
      "categoría",
      "categorías"
    ),
    club: fmtLimit(
      PLAN_LIMITS.CLUB.categoriesPerDiscipline,
      "categoría",
      "categorías"
    ),
    pro: "Ilimitadas",
  },
  {
    label: "Noticias",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.activeNews,
      "noticia",
      "noticias"
    ),
    club: fmtLimit(
      PLAN_LIMITS.CLUB.activeNews,
      "noticia",
      "noticias"
    ),
    pro: "Ilimitadas",
  },
  {
    label: "Categorías y etiquetas de noticias",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.newsCategories,
      "categoría",
      "categorías"
    ),
    club: fmtLimit(
      PLAN_LIMITS.CLUB.newsCategories,
      "categoría",
      "categorías"
    ),
    pro: "Ilimitadas",
  },
  {
    label: "Fotos por noticia",
    basico: "1 foto por noticia",
    club: fmtLimit(
      PLAN_LIMITS.CLUB.newsPhotosPerNews,
      "foto por noticia",
      "fotos por noticia"
    ),
    pro: fmtLimit(
      PLAN_LIMITS.PRO.newsPhotosPerNews,
      "foto por noticia",
      "fotos por noticia"
    ),
  },
  {
    label: "Noticias destacadas y programables",
    basico: "No incluidas",
    club: "Incluidas",
    pro: "Incluidas",
  },
  {
    label: "Placas automáticas al compartir noticias",
    basico: "Incluidas",
    club: "Incluidas",
    pro: "Incluidas",
  },
  {
    label: "Plantel destacado en Inicio y ficha completa",
    basico: "Grilla estándar (sin ficha)",
    club: "Incluidos",
    pro: "Incluidos",
  },
  {
    label: "Historia (hitos)",
    basico: fmtLimit(
      PLAN_LIMITS.BASICO.historyMilestones,
      "hito",
      "hitos",
      "Ilimitados"
    ),
    club: fmtLimit(
      PLAN_LIMITS.CLUB.historyMilestones,
      "hito",
      "hitos",
      "Ilimitados"
    ),
    pro: "Ilimitados",
  },
  {
    label: "Sponsors",
    basico: "1 tipo (hasta 3)",
    club: "Hasta 3 tipos (hasta 15)",
    pro: "Ilimitados",
  },
  {
    label: "Dominio web",
    basico: "Ruta en Grex Club (/[slug])",
    club: "Dominio propio habilitado",
    pro: "Dominio propio habilitado",
  },
  {
    label: "Nivel de soporte por WhatsApp",
    basico: "Estándar",
    club: "Prioritario",
    pro: "Preferencial",
  },
];
