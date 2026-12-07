import type {
  Discipline,
  DominantSide,
  SquadCategory,
  SquadMember,
} from "@/lib/clubs";

export type MemberFilter = "all" | "PLAYER" | "STAFF";

export const DOMINANT_SIDES: DominantSide[] = [
  "DERECHO",
  "IZQUIERDO",
  "AMBIDIESTRO",
];

export const DOMINANT_SIDE_LABELS: Record<DominantSide, string> = {
  DERECHO: "Derecho",
  IZQUIERDO: "Izquierdo",
  AMBIDIESTRO: "Ambidiestro",
};

export function normalizePlantelParams(
  disciplines: Discipline[],
  categories: SquadCategory[],
  disciplineParam: string | undefined,
  categoryParam: string | undefined
): {
  activeDisciplineId: string | null;
  activeCategoryId: string | null;
} {
  const validDiscipline =
    disciplineParam && disciplines.some((d) => d.id === disciplineParam)
      ? disciplineParam
      : (disciplines[0]?.id ?? null);

  const inDiscipline = validDiscipline
    ? categories.filter((c) => c.discipline_id === validDiscipline)
    : [];

  const validCategory =
    categoryParam && inDiscipline.some((c) => c.id === categoryParam)
      ? categoryParam
      : (inDiscipline[0]?.id ?? null);

  return {
    activeDisciplineId: validDiscipline,
    activeCategoryId: validCategory,
  };
}

export function sortSquadMembers(members: SquadMember[]): {
  players: SquadMember[];
  staff: SquadMember[];
} {
  const players = members
    .filter((m) => m.member_type === "PLAYER")
    .sort((a, b) => {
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
    });

  const staff = members
    .filter((m) => m.member_type === "STAFF")
    .sort((a, b) => {
      const byLast = a.last_name.localeCompare(b.last_name, "es", {
        sensitivity: "base",
      });
      if (byLast !== 0) return byLast;
      return a.first_name.localeCompare(b.first_name, "es", {
        sensitivity: "base",
      });
    });

  return { players, staff };
}
