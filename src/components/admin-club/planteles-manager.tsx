"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Briefcase,
  ExternalLink,
  FileSpreadsheet,
  FolderPlus,
  Layers,
  Loader2,
  MoveRight,
  Pencil,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { DisciplineRolesDialog } from "@/components/admin-club/discipline-roles-dialog";
import { DisciplinesDialog } from "@/components/admin-club/disciplines-dialog";
import { SquadCategoriesDialog } from "@/components/admin-club/squad-categories-dialog";
import { SquadExcelImportDialog } from "@/components/admin-club/squad-excel-import-dialog";
import { SquadMemberDialog } from "@/components/admin-club/squad-member-dialog";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  deleteSquadMember,
  deleteSquadMembersBatch,
  reassignSquadMembersCategoryBatch,
} from "@/app/admin/club/[clubId]/planteles-actions";
import type {
  Discipline,
  DisciplineRole,
  DisciplineRoleGroup,
  SquadCategory,
  SquadMember,
} from "@/lib/clubs";
import { calculateAge } from "@/lib/format";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import { sortSquadMembers, type MemberFilter } from "@/lib/planteles";
import { formatSquadRoleForMember } from "@/lib/public-helpers";

const PLANTELES_EXTRA: Record<
  AppLocale,
  {
    deletedToast: string;
    proBadge: string;
    noRole: string;
    yearsOld: string;
    viewCard: string;
    basicPlanNotice: string;
    overLimitPre: string;
    overLimitDisc: (count: number, max: number) => string;
    overLimitAnd: string;
    overLimitCat: (name: string, count: number, max: number) => string;
    overLimitPost: string;
    step1Discipline: string;
    positionsBtn: string;
    manageBtn: string;
    selectDiscAria: string;
    noDisciplinesOpt: string;
    step2Category: string;
    featuredInHome: string;
    selectCatAria: string;
    noCatInDisc: string;
    createDiscFirst: string;
    noDiscTitle: string;
    noDiscDesc: string;
    createFirstDiscBtn: string;
    noCatTitle: (disc: string) => string;
    noCatDesc: string;
    createFirstCatBtn: string;
    cardDesc: string;
    allFilter: (n: number) => string;
    searchPlaceholder: string;
    searchAria: string;
    noMembersTitle: string;
    noMembersDesc: string;
    addFirstMemberBtn: string;
    noSearchTitle: string;
    noSearchDesc: string;
    clearFiltersBtn: string;
    noPlayersInView: string;
    noStaffInView: string;
    deleteTitle: string;
    deleteConfirmPre: string;
    deleteConfirmPost: string;
    selectAll: string;
    selectedCount: (n: number) => string;
    deselectAll: string;
    deleteSelectedBtn: string;
    batchDeleteTitle: (n: number) => string;
    batchDeleteDesc: (n: number) => string;
    batchDeletedToast: (n: number) => string;
    multiCatBadge: (n: number) => string;
    moveBatchBtn: string;
    addBatchBtn: string;
    batchMoveTitle: (n: number) => string;
    batchAddTitle: (n: number) => string;
    batchMoveDesc: string;
    batchAddDesc: string;
    targetCategoryLabel: string;
    applyActionBtn: string;
    removeFromCatBtn: string;
    deleteFromClubBtn: string;
    deleteMultiCatDesc: (n: number) => string;
  }
> = {
  "es-AR": {
    deletedToast: "Integrante eliminado.",
    proBadge: "Ficha Club+",
    noRole: "Sin posición/cargo",
    yearsOld: "años",
    viewCard: "Ver ficha",
    basicPlanNotice:
      "En el Plan Base se muestra la grilla estándar de planteles. La ficha individual detallada (ciudad/país, lado hábil, biografía y trayectoria) está disponible desde el Plan Club — si ya tenías datos cargados, se conservan intactos.",
    overLimitPre: "Tu club supera los límites de plan en",
    overLimitDisc: (count, max) => `Disciplinas (${count}/${max})`,
    overLimitAnd: " y ",
    overLimitCat: (name, count, max) =>
      `Categorías en ${name} (${count}/${max})`,
    overLimitPost:
      ". Podés seguir gestionando y eliminando lo existente, pero no crear nuevos hasta quedar debajo del tope o ampliar tu plan.",
    step1Discipline: "1. Disciplina",
    positionsBtn: "Posiciones",
    manageBtn: "Gestionar",
    selectDiscAria: "Seleccionar disciplina",
    noDisciplinesOpt: "Sin disciplinas cargadas",
    step2Category: "2. Categoría",
    featuredInHome: "Destacada en Inicio",
    selectCatAria: "Seleccionar categoría",
    noCatInDisc: "Sin categorías en esta disciplina",
    createDiscFirst: "Primero creá una disciplina",
    noDiscTitle: "Todavía no creaste disciplinas",
    noDiscDesc:
      "Para cargar jugadores y cuerpo técnico, primero creá al menos una disciplina (ej: Fútbol, Básquet o Hockey).",
    createFirstDiscBtn: "Crear primera disciplina",
    noCatTitle: (disc) => `La disciplina ${disc} todavía no tiene categorías`,
    noCatDesc:
      "Creá una división o plantel (ej: Primera, Reserva, Sub-17) para empezar a cargar integrantes.",
    createFirstCatBtn: "Crear primera categoría",
    cardDesc: "Jugadores ordenados por dorsal y cuerpo técnico por apellido.",
    allFilter: (n) => `Todos (${n})`,
    searchPlaceholder: "Buscar por nombre, dorsal…",
    searchAria: "Buscar integrantes",
    noMembersTitle: "Todavía no cargaste integrantes en esta categoría",
    noMembersDesc:
      "Agregá jugadores o miembros del cuerpo técnico para mostrar el plantel en el sitio.",
    addFirstMemberBtn: "Agregar primer integrante",
    noSearchTitle: "Ningún integrante coincide con la búsqueda",
    noSearchDesc: "Probá limpiar el buscador o cambiar el filtro.",
    clearFiltersBtn: "Limpiar filtros",
    noPlayersInView: "Sin jugadores en esta vista.",
    noStaffInView: "Sin miembros de cuerpo técnico en esta vista.",
    deleteTitle: "¿Eliminar integrante?",
    deleteConfirmPre: "Se eliminará a",
    deleteConfirmPost: "y sus imágenes asociadas.",
    selectAll: "Seleccionar todos",
    selectedCount: (n) => `${n} ${n === 1 ? "seleccionado" : "seleccionados"}`,
    deselectAll: "Deseleccionar",
    deleteSelectedBtn: "Eliminar seleccionados",
    batchDeleteTitle: (n) => `¿Eliminar ${n} integrantes?`,
    batchDeleteDesc: (n) =>
      `Se eliminarán ${n} integrantes seleccionados y sus imágenes asociadas. Esta acción no se puede deshacer.`,
    batchDeletedToast: (n) => `Se eliminaron ${n} integrantes.`,
    multiCatBadge: (n) => `${n} categorías`,
    moveBatchBtn: "Mover a categoría",
    addBatchBtn: "Sumar a categoría",
    batchMoveTitle: (n) => `Mover ${n} ${n === 1 ? "integrante" : "integrantes"}`,
    batchAddTitle: (n) => `Sumar ${n} ${n === 1 ? "integrante" : "integrantes"} a otra categoría`,
    batchMoveDesc:
      "Se quitarán de la categoría actual y quedarán asignados a la categoría destino.",
    batchAddDesc:
      "Mantendrán su lugar en la categoría actual y además aparecerán en la categoría destino.",
    targetCategoryLabel: "Categoría destino",
    applyActionBtn: "Confirmar",
    removeFromCatBtn: "Quitar solo de esta categoría",
    deleteFromClubBtn: "Eliminar definitivamente del club",
    deleteMultiCatDesc: (n) =>
      `Este integrante figura en ${n} categorías. Podés quitarlo solo de la categoría actual o eliminarlo por completo del club.`,
  },
  "es-ES": {
    deletedToast: "Integrante eliminado.",
    proBadge: "Ficha Club+",
    noRole: "Sin posición/cargo",
    yearsOld: "años",
    viewCard: "Ver ficha",
    basicPlanNotice:
      "En el Plan Base se muestra la cuadrícula estándar de plantillas. La ficha individual detallada (ciudad/país, lado hábil, biografía y trayectoria) está disponible desde el Plan Club — si ya tenías datos guardados, se conservan intactos.",
    overLimitPre: "Tu club supera los límites del plan en",
    overLimitDisc: (count, max) => `Disciplinas (${count}/${max})`,
    overLimitAnd: " y ",
    overLimitCat: (name, count, max) =>
      `Categorías en ${name} (${count}/${max})`,
    overLimitPost:
      ". Puedes seguir gestionando y eliminando lo existente, pero no crear nuevos hasta quedar por debajo del límite o ampliar tu plan.",
    step1Discipline: "1. Disciplina",
    positionsBtn: "Posiciones",
    manageBtn: "Gestionar",
    selectDiscAria: "Seleccionar disciplina",
    noDisciplinesOpt: "Sin disciplinas creadas",
    step2Category: "2. Categoría",
    featuredInHome: "Destacada en Inicio",
    selectCatAria: "Seleccionar categoría",
    noCatInDisc: "Sin categorías en esta disciplina",
    createDiscFirst: "Primero crea una disciplina",
    noDiscTitle: "Todavía no has creado disciplinas",
    noDiscDesc:
      "Para añadir jugadores y cuerpo técnico, primero crea al menos una disciplina (ej: Fútbol, Baloncesto o Hockey).",
    createFirstDiscBtn: "Crear primera disciplina",
    noCatTitle: (disc) => `La disciplina ${disc} todavía no tiene categorías`,
    noCatDesc:
      "Crea una división o plantilla (ej: Primera, Filial, Sub-17) para empezar a añadir integrantes.",
    createFirstCatBtn: "Crear primera categoría",
    cardDesc: "Jugadores ordenados por dorsal y cuerpo técnico por apellido.",
    allFilter: (n) => `Todos (${n})`,
    searchPlaceholder: "Buscar por nombre, dorsal…",
    searchAria: "Buscar integrantes",
    noMembersTitle: "Todavía no has añadido integrantes en esta categoría",
    noMembersDesc:
      "Añade jugadores o miembros del cuerpo técnico para mostrar la plantilla en el sitio.",
    addFirstMemberBtn: "Añadir primer integrante",
    noSearchTitle: "Ningún integrante coincide con la búsqueda",
    noSearchDesc: "Prueba a limpiar el buscador o cambiar el filtro.",
    clearFiltersBtn: "Limpiar filtros",
    noPlayersInView: "Sin jugadores en esta vista.",
    noStaffInView: "Sin miembros de cuerpo técnico en esta vista.",
    deleteTitle: "¿Eliminar integrante?",
    deleteConfirmPre: "Se eliminará a",
    deleteConfirmPost: "y sus imágenes asociadas.",
    selectAll: "Seleccionar todos",
    selectedCount: (n) => `${n} ${n === 1 ? "seleccionado" : "seleccionados"}`,
    deselectAll: "Deseleccionar",
    deleteSelectedBtn: "Eliminar seleccionados",
    batchDeleteTitle: (n) => `¿Eliminar ${n} integrantes?`,
    batchDeleteDesc: (n) =>
      `Se eliminarán ${n} integrantes seleccionados y sus imágenes asociadas. Esta acción no se puede deshacer.`,
    batchDeletedToast: (n) => `Se eliminaron ${n} integrantes.`,
    multiCatBadge: (n) => `${n} categorías`,
    moveBatchBtn: "Mover a categoría",
    addBatchBtn: "Añadir a categoría",
    batchMoveTitle: (n) => `Mover ${n} ${n === 1 ? "integrante" : "integrantes"}`,
    batchAddTitle: (n) => `Añadir ${n} ${n === 1 ? "integrante" : "integrantes"} a otra categoría`,
    batchMoveDesc:
      "Se quitarán de la categoría actual y quedarán asignados a la categoría destino.",
    batchAddDesc:
      "Mantendrán su lugar en la categoría actual y además aparecerán en la categoría destino.",
    targetCategoryLabel: "Categoría destino",
    applyActionBtn: "Confirmar",
    removeFromCatBtn: "Quitar solo de esta categoría",
    deleteFromClubBtn: "Eliminar definitivamente del club",
    deleteMultiCatDesc: (n) =>
      `Este integrante figura en ${n} categorías. Puedes quitarlo solo de la categoría actual o eliminarlo por completo del club.`,
  },
  en: {
    deletedToast: "Member deleted.",
    proBadge: "Club+ Profile",
    noRole: "No position/role",
    yearsOld: "yrs",
    viewCard: "View profile",
    basicPlanNotice:
      "On the Base Plan, the standard squad grid is shown. Detailed individual profiles (city/country, dominant side, bio, and career history) are available starting with the Club Plan — any previously saved data is preserved.",
    overLimitPre: "Your club exceeds plan limits in",
    overLimitDisc: (count, max) => `Disciplines (${count}/${max})`,
    overLimitAnd: " and ",
    overLimitCat: (name, count, max) =>
      `Categories in ${name} (${count}/${max})`,
    overLimitPost:
      ". You can still manage and delete existing items, but cannot create new ones until below the limit or upgraded.",
    step1Discipline: "1. Discipline",
    positionsBtn: "Positions",
    manageBtn: "Manage",
    selectDiscAria: "Select discipline",
    noDisciplinesOpt: "No disciplines added",
    step2Category: "2. Category",
    featuredInHome: "Featured on Home",
    selectCatAria: "Select category",
    noCatInDisc: "No categories in this discipline",
    createDiscFirst: "Create a discipline first",
    noDiscTitle: "No disciplines created yet",
    noDiscDesc:
      "To add players and coaching staff, first create at least one discipline (e.g. Soccer, Basketball, or Hockey).",
    createFirstDiscBtn: "Create first discipline",
    noCatTitle: (disc) => `${disc} has no categories yet`,
    noCatDesc:
      "Create a division or squad (e.g. First Team, Reserve, U-17) to start adding members.",
    createFirstCatBtn: "Create first category",
    cardDesc: "Players sorted by jersey number and staff by last name.",
    allFilter: (n) => `All (${n})`,
    searchPlaceholder: "Search by name, number…",
    searchAria: "Search members",
    noMembersTitle: "No members added in this category yet",
    noMembersDesc:
      "Add players or coaching staff members to display the squad on your site.",
    addFirstMemberBtn: "Add first member",
    noSearchTitle: "No members match your search",
    noSearchDesc: "Try clearing the search box or changing the filter.",
    clearFiltersBtn: "Clear filters",
    noPlayersInView: "No players in this view.",
    noStaffInView: "No coaching staff in this view.",
    deleteTitle: "Delete member?",
    deleteConfirmPre: "This will delete",
    deleteConfirmPost: "and their associated images.",
    selectAll: "Select all",
    selectedCount: (n) => `${n} selected`,
    deselectAll: "Deselect",
    deleteSelectedBtn: "Delete selected",
    batchDeleteTitle: (n) => `Delete ${n} members?`,
    batchDeleteDesc: (n) =>
      `This will permanently delete ${n} selected members and their associated images.`,
    batchDeletedToast: (n) => `Deleted ${n} members.`,
    multiCatBadge: (n) => `${n} categories`,
    moveBatchBtn: "Move to category",
    addBatchBtn: "Add to category",
    batchMoveTitle: (n) => `Move ${n} ${n === 1 ? "member" : "members"}`,
    batchAddTitle: (n) => `Add ${n} ${n === 1 ? "member" : "members"} to another category`,
    batchMoveDesc:
      "They will be removed from the current category and assigned to the target category.",
    batchAddDesc:
      "They will stay in the current category and also appear in the target category.",
    targetCategoryLabel: "Target category",
    applyActionBtn: "Confirm",
    removeFromCatBtn: "Remove from this category only",
    deleteFromClubBtn: "Delete permanently from club",
    deleteMultiCatDesc: (n) =>
      `This member appears in ${n} categories. You can remove them from this category only or delete them permanently from the club.`,
  },
};

function MemberAvatar({ member }: { member: SquadMember }) {
  if (member.photo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={member.photo_url}
        alt={`${member.first_name} ${member.last_name}`}
        className="size-12 shrink-0 rounded-lg border object-cover"
      />
    );
  }
  const initials =
    `${member.first_name[0] ?? ""}${member.last_name[0] ?? ""}`.toUpperCase();
  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border bg-muted text-sm font-semibold text-muted-foreground">
      {initials || "JG"}
    </div>
  );
}

export function PlantelesManager({
  clubId,
  clubSlug,
  isPro,
  featuredCategoryId,
  disciplines,
  categories,
  roles,
  roleGroups,
  members,
  memberCategoryIdsMap,
  activeDisciplineId,
  activeCategoryId,
  maxDisciplines,
  maxCategoriesPerDiscipline,
}: {
  clubId: string;
  clubSlug: string;
  isPro: boolean;
  featuredCategoryId: string | null;
  disciplines: Discipline[];
  categories: SquadCategory[];
  roles: DisciplineRole[];
  roleGroups: DisciplineRoleGroup[];
  members: SquadMember[];
  memberCategoryIdsMap: Record<string, string[]>;
  activeDisciplineId: string | null;
  activeCategoryId: string | null;
  maxDisciplines: number | null;
  maxCategoriesPerDiscipline: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = PLANTELES_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();

  const [disciplinesOpen, setDisciplinesOpen] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [importExcelOpen, setImportExcelOpen] = useState(false);
  const [memberDialog, setMemberDialog] = useState<SquadMember | "new" | null>(
    null
  );
  const [deletingMember, setDeletingMember] = useState<SquadMember | null>(
    null
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchReassignMode, setBatchReassignMode] = useState<"move" | "add" | null>(
    null
  );
  const [targetCategoryId, setTargetCategoryId] = useState("");

  const [filter, setFilter] = useState<MemberFilter>("all");
  const [query, setQuery] = useState("");

  const activeDiscipline =
    disciplines.find((d) => d.id === activeDisciplineId) ?? null;
  const categoriesInDiscipline = activeDiscipline
    ? categories.filter((c) => c.discipline_id === activeDiscipline.id)
    : [];
  const activeCategory =
    categoriesInDiscipline.find((c) => c.id === activeCategoryId) ?? null;

  const overDisciplines =
    maxDisciplines !== null && disciplines.length > maxDisciplines;
  const overCategories =
    maxCategoriesPerDiscipline !== null &&
    categoriesInDiscipline.length > maxCategoriesPerDiscipline;

  function navigateTo(nextDiscId: string | null, nextCatId: string | null) {
    setSelectedIds(new Set());
    const params = new URLSearchParams(searchParams.toString());
    if (nextDiscId) params.set("discipline", nextDiscId);
    else params.delete("discipline");
    if (nextCatId) params.set("category", nextCatId);
    else params.delete("category");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleSelectDiscipline(id: string) {
    const firstCat = categories.find((c) => c.discipline_id === id)?.id ?? null;
    navigateTo(id, firstCat);
  }

  function handleSelectCategory(id: string) {
    navigateTo(activeDiscipline?.id ?? null, id);
  }

  function confirmDeleteMember(scope: "category" | "club") {
    if (!deletingMember) return;
    const id = deletingMember.id;
    startTransition(async () => {
      const result = await deleteSquadMember(
        clubId,
        id,
        activeCategory?.id ?? null,
        scope
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.deletedToast);
      setDeletingMember(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      router.refresh();
    });
  }

  function openBatchReassign(mode: "move" | "add") {
    const firstOther =
      categories.find((c) => c.id !== activeCategory?.id)?.id ??
      activeCategory?.id ??
      "";
    setTargetCategoryId(firstOther);
    setBatchReassignMode(mode);
  }

  function confirmBatchReassign() {
    if (!batchReassignMode || !activeCategory || !targetCategoryId) return;
    if (selectedVisibleIds.length === 0) return;
    const targetIds = [...selectedVisibleIds];
    const mode = batchReassignMode;
    startTransition(async () => {
      const result = await reassignSquadMembersCategoryBatch(
        clubId,
        targetIds,
        activeCategory.id,
        targetCategoryId,
        mode
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.deletedToast);
      setSelectedIds(new Set());
      setBatchReassignMode(null);
      router.refresh();
    });
  }

  function confirmBatchDelete() {
    if (selectedVisibleIds.length === 0) return;
    const targetIds = [...selectedVisibleIds];
    startTransition(async () => {
      const result = await deleteSquadMembersBatch(clubId, targetIds);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.batchDeletedToast(targetIds.length));
      setSelectedIds(new Set());
      setBatchDeleteOpen(false);
      router.refresh();
    });
  }

  const term = query.trim().toLowerCase();
  const filtered = members.filter((m) => {
    if (filter !== "all" && m.member_type !== filter) return false;
    if (!term) return true;
    const haystack = [
      m.first_name,
      m.last_name,
      m.position_or_role ?? "",
      m.jersey_number !== null ? String(m.jersey_number) : "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(term);
  });

  const { players, staff } = sortSquadMembers(filtered);
  const filteredIds = filtered.map((m) => m.id);
  const filteredIdSet = new Set(filteredIds);
  const selectedVisibleIds = Array.from(selectedIds).filter((id) =>
    filteredIdSet.has(id)
  );
  const allVisibleSelected =
    filteredIds.length > 0 && selectedVisibleIds.length === filteredIds.length;

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        for (const id of filteredIds) next.delete(id);
      } else {
        for (const id of filteredIds) next.add(id);
      }
      return next;
    });
  }

  function renderMemberCard(m: SquadMember) {
    const isSelected = selectedIds.has(m.id);
    const formattedRole = formatSquadRoleForMember(m.position_or_role, m.gender);
    const age = calculateAge(m.birth_date);
    const hasProDetails = Boolean(
      m.birth_city ||
        m.birth_country ||
        m.dominant_side ||
        m.biography ||
        (m.career_history && m.career_history.length > 0)
    );
    const detailHref =
      isPro && activeDiscipline && activeCategory
        ? `/${clubSlug}/planteles/${m.id}?discipline=${activeDiscipline.id}&category=${activeCategory.id}`
        : null;

    return (
      <div
        key={m.id}
        className={`flex flex-col justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-2xs transition-colors sm:flex-row sm:items-center ${
          isSelected ? "border-primary bg-primary/[0.03]" : "border-border"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleOne(m.id)}
            aria-label={`${m.first_name} ${m.last_name}`}
            className="size-4 shrink-0 cursor-pointer accent-primary"
          />
          <MemberAvatar member={m} />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {m.member_type === "PLAYER" && m.jersey_number !== null && (
                <Badge variant="secondary" className="font-bold tabular-nums">
                  #{m.jersey_number}
                </Badge>
              )}
              <p className="truncate font-semibold text-foreground">
                {m.last_name}, {m.first_name}
              </p>
              {isPro && hasProDetails && (
                <Badge
                  variant="outline"
                  className="border-violet-200 bg-violet-50 text-[10px] text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/50 dark:text-violet-300"
                >
                  {t.proBadge}
                </Badge>
              )}
              {(memberCategoryIdsMap[m.id]?.length ?? 1) > 1 && (
                <Badge variant="outline" className="text-[10px]">
                  {t.multiCatBadge(memberCategoryIdsMap[m.id].length)}
                </Badge>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {formattedRole || t.noRole}
              {age !== null ? ` · ${age} ${t.yearsOld}` : ""}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 border-t border-border/60 pt-2.5 sm:border-t-0 sm:pt-0">
          {detailHref && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-10 sm:min-h-8"
              render={
                <a href={detailHref} target="_blank" rel="noopener noreferrer" />
              }
            >
              {t.viewCard}
              <ExternalLink className="size-3.5" />
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-8"
            onClick={() => setMemberDialog(m)}
          >
            <Pencil />
            {copy.common.edit}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-10 text-destructive sm:size-8"
            disabled={pending}
            onClick={() => setDeletingMember(m)}
            aria-label={`${copy.common.delete} ${m.first_name} ${m.last_name}`}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!isPro && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{t.basicPlanNotice}</span>
        </div>
      )}

      {(overDisciplines || overCategories) && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {t.overLimitPre}{" "}
            {overDisciplines && maxDisciplines !== null
              ? t.overLimitDisc(disciplines.length, maxDisciplines)
              : ""}
            {overDisciplines && overCategories ? t.overLimitAnd : ""}
            {overCategories && maxCategoriesPerDiscipline !== null
              ? t.overLimitCat(
                  activeDiscipline?.name ?? "",
                  categoriesInDiscipline.length,
                  maxCategoriesPerDiscipline
                )
              : ""}
            {t.overLimitPost}
          </span>
        </div>
      )}

      {/* Selectores de Disciplina y Categoría */}
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">
                  {t.step1Discipline}
                </span>
                <Badge variant="secondary">
                  {maxDisciplines !== null
                    ? `${disciplines.length} / ${maxDisciplines}`
                    : `${disciplines.length} · ${copy.common.unlimited}`}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-9 sm:min-h-8"
                  disabled={!activeDiscipline}
                  onClick={() => setRolesOpen(true)}
                >
                  <Briefcase className="size-3.5" />
                  {t.positionsBtn}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-9 sm:min-h-8"
                  onClick={() => setDisciplinesOpen(true)}
                >
                  <Settings2 className="size-3.5" />
                  {t.manageBtn}
                </Button>
              </div>
            </div>
            <NativeSelect
              className="min-h-11 sm:min-h-9"
              value={activeDiscipline?.id ?? ""}
              onChange={(e) => handleSelectDiscipline(e.target.value)}
              disabled={disciplines.length === 0}
              aria-label={t.selectDiscAria}
            >
              {disciplines.length === 0 ? (
                <option value="">{t.noDisciplinesOpt}</option>
              ) : (
                disciplines.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))
              )}
            </NativeSelect>
          </div>

          <div className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{t.step2Category}</span>
                {activeDiscipline && (
                  <Badge variant="secondary">
                    {maxCategoriesPerDiscipline !== null
                      ? `${categoriesInDiscipline.length} / ${maxCategoriesPerDiscipline}`
                      : `${categoriesInDiscipline.length} · ${copy.common.unlimited}`}
                  </Badge>
                )}
                {activeCategory && activeCategory.id === featuredCategoryId && (
                  <Badge
                    variant="outline"
                    className="border-amber-200 bg-amber-50 text-[10px] text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                  >
                    {t.featuredInHome}
                  </Badge>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-9 sm:min-h-8"
                disabled={!activeDiscipline}
                onClick={() => setCategoriesOpen(true)}
              >
                <Layers className="size-3.5" />
                {t.manageBtn}
              </Button>
            </div>
            <NativeSelect
              className="min-h-11 sm:min-h-9"
              value={activeCategory?.id ?? ""}
              onChange={(e) => handleSelectCategory(e.target.value)}
              disabled={categoriesInDiscipline.length === 0}
              aria-label={t.selectCatAria}
            >
              {categoriesInDiscipline.length === 0 ? (
                <option value="">
                  {activeDiscipline ? t.noCatInDisc : t.createDiscFirst}
                </option>
              ) : (
                categoriesInDiscipline.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.id === featuredCategoryId ? " ★" : ""}
                  </option>
                ))
              )}
            </NativeSelect>
          </div>
        </CardContent>
      </Card>

      {/* Integrantes de la categoría activa */}
      {!activeDiscipline ? (
        <AdminEmptyState
          icon={Layers}
          title={t.noDiscTitle}
          description={t.noDiscDesc}
          action={
            <Button
              type="button"
              className="min-h-11 sm:min-h-9"
              onClick={() => setDisciplinesOpen(true)}
            >
              <Plus />
              {t.createFirstDiscBtn}
            </Button>
          }
        />
      ) : !activeCategory ? (
        <AdminEmptyState
          icon={Users}
          title={t.noCatTitle(activeDiscipline.name)}
          description={t.noCatDesc}
          action={
            <Button
              type="button"
              className="min-h-11 sm:min-h-9"
              onClick={() => setCategoriesOpen(true)}
            >
              <Plus />
              {t.createFirstCatBtn}
            </Button>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>
                    {activeDiscipline.name} — {activeCategory.name}
                  </CardTitle>
                  <Badge variant="secondary">{members.length}</Badge>
                </div>
                <CardDescription>{t.cardDesc}</CardDescription>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 w-full sm:min-h-9 sm:w-auto"
                  onClick={() => setImportExcelOpen(true)}
                >
                  <FileSpreadsheet />
                  {adminLocale === "en" ? "Import Excel" : "Importar Excel"}
                </Button>
                <Button
                  className="min-h-11 w-full sm:min-h-9 sm:w-auto"
                  onClick={() => setMemberDialog("new")}
                >
                  <Plus />
                  {copy.plantelesModule.addMemberBtn}
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", t.allFilter(members.length)],
                    [
                      "PLAYER",
                      `${copy.plantelesModule.playersLabel} (${members.filter((m) => m.member_type === "PLAYER").length})`,
                    ],
                    [
                      "STAFF",
                      `${copy.plantelesModule.staffLabel} (${members.filter((m) => m.member_type === "STAFF").length})`,
                    ],
                  ] as const
                ).map(([key, label]) => (
                  <Button
                    key={key}
                    type="button"
                    variant={filter === key ? "default" : "outline"}
                    size="sm"
                    className="min-h-10 sm:min-h-8"
                    onClick={() => setFilter(key)}
                  >
                    {label}
                  </Button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                {filtered.length > 0 && (
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground select-none hover:bg-muted/50 sm:min-h-9">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                      className="size-4 accent-primary"
                    />
                    <span>{t.selectAll}</span>
                  </label>
                )}
                <div className="relative flex-1 sm:w-64 sm:flex-none">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="min-h-10 pl-8 sm:min-h-9"
                    aria-label={t.searchAria}
                  />
                </div>
              </div>
            </div>

            {selectedVisibleIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3.5 py-2.5">
                <span className="text-xs font-semibold text-foreground">
                  {t.selectedCount(selectedVisibleIds.length)}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-9 sm:min-h-8"
                    disabled={pending}
                    onClick={() => setSelectedIds(new Set())}
                  >
                    {t.deselectAll}
                  </Button>
                  {categories.length > 1 && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-9 sm:min-h-8"
                        disabled={pending}
                        onClick={() => openBatchReassign("move")}
                      >
                        <MoveRight className="size-3.5" />
                        {t.moveBatchBtn}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-9 sm:min-h-8"
                        disabled={pending}
                        onClick={() => openBatchReassign("add")}
                      >
                        <FolderPlus className="size-3.5" />
                        {t.addBatchBtn}
                      </Button>
                    </>
                  )}
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="min-h-9 sm:min-h-8"
                    disabled={pending}
                    onClick={() => setBatchDeleteOpen(true)}
                  >
                    <Trash2 className="size-3.5" />
                    {t.deleteSelectedBtn}
                  </Button>
                </div>
              </div>
            )}

            {filtered.length === 0 ? (
              members.length === 0 ? (
                <AdminEmptyState
                  icon={Users}
                  title={t.noMembersTitle}
                  description={t.noMembersDesc}
                  action={
                    <Button
                      type="button"
                      className="min-h-11 sm:min-h-9"
                      onClick={() => setMemberDialog("new")}
                    >
                      <Plus />
                      {t.addFirstMemberBtn}
                    </Button>
                  }
                />
              ) : (
                <AdminEmptyState
                  icon={Search}
                  title={t.noSearchTitle}
                  description={t.noSearchDesc}
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-10 sm:min-h-8"
                      onClick={() => {
                        setQuery("");
                        setFilter("all");
                      }}
                    >
                      {t.clearFiltersBtn}
                    </Button>
                  }
                />
              )
            ) : (
              <div className="space-y-6">
                {(filter === "all" || filter === "PLAYER") && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 border-b pb-2">
                      <Users className="size-4 text-muted-foreground" />
                      <h3 className="text-sm font-semibold">
                        {copy.plantelesModule.playersLabel}
                      </h3>
                      <Badge variant="outline">{players.length}</Badge>
                    </div>
                    {players.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        {t.noPlayersInView}
                      </p>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-2">
                        {players.map(renderMemberCard)}
                      </div>
                    )}
                  </div>
                )}

                {(filter === "all" || filter === "STAFF") && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 border-b pb-2">
                      <UserCheck className="size-4 text-muted-foreground" />
                      <h3 className="text-sm font-semibold">
                        {copy.plantelesModule.staffLabel}
                      </h3>
                      <Badge variant="outline">{staff.length}</Badge>
                    </div>
                    {staff.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        {t.noStaffInView}
                      </p>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-2">
                        {staff.map(renderMemberCard)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <DisciplinesDialog
        clubId={clubId}
        disciplines={disciplines}
        limit={maxDisciplines}
        open={disciplinesOpen}
        onOpenChange={setDisciplinesOpen}
        onSelectDiscipline={(id) => navigateTo(id, null)}
      />

      {activeDiscipline && (
        <DisciplineRolesDialog
          clubId={clubId}
          discipline={activeDiscipline}
          roles={roles}
          roleGroups={roleGroups}
          open={rolesOpen}
          onOpenChange={setRolesOpen}
        />
      )}

      {activeDiscipline && (
        <SquadCategoriesDialog
          clubId={clubId}
          discipline={activeDiscipline}
          categories={categoriesInDiscipline}
          limit={maxCategoriesPerDiscipline}
          open={categoriesOpen}
          onOpenChange={setCategoriesOpen}
          onSelectCategory={(id) => navigateTo(activeDiscipline.id, id)}
        />
      )}

      {memberDialog && activeCategory && (
        <SquadMemberDialog
          key={memberDialog === "new" ? "new-member" : memberDialog.id}
          clubId={clubId}
          isPro={isPro}
          disciplines={disciplines}
          categories={categories}
          roles={roles}
          defaultCategoryId={activeCategory.id}
          memberCategoryIds={
            memberDialog === "new"
              ? [activeCategory.id]
              : (memberCategoryIdsMap[memberDialog.id] ?? [memberDialog.category_id])
          }
          member={memberDialog === "new" ? null : memberDialog}
          open
          onOpenChange={(o) => !o && setMemberDialog(null)}
        />
      )}

      {activeCategory && (
        <SquadExcelImportDialog
          clubId={clubId}
          categoryId={activeCategory.id}
          categoryName={activeCategory.name}
          allowProFields={isPro}
          open={importExcelOpen}
          onOpenChange={setImportExcelOpen}
        />
      )}

      <AlertDialog
        open={!!deletingMember}
        onOpenChange={(o) => !o && setDeletingMember(null)}
      >
        <AlertDialogContent>
          {(() => {
            const catCount = deletingMember
              ? (memberCategoryIdsMap[deletingMember.id]?.length ?? 1)
              : 1;
            const isMultiCat = catCount > 1;
            return (
              <>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {isMultiCat ? (
                      t.deleteMultiCatDesc(catCount)
                    ) : (
                      <>
                        {t.deleteConfirmPre}{" "}
                        <strong className="text-foreground">
                          {deletingMember?.first_name}{" "}
                          {deletingMember?.last_name}
                        </strong>{" "}
                        {t.deleteConfirmPost}
                      </>
                    )}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
                  <AlertDialogCancel disabled={pending}>
                    {copy.common.cancel}
                  </AlertDialogCancel>
                  {isMultiCat ? (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => confirmDeleteMember("category")}
                        disabled={pending}
                      >
                        {pending && <Loader2 className="animate-spin" />}
                        {t.removeFromCatBtn}
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => confirmDeleteMember("club")}
                        disabled={pending}
                      >
                        {pending && <Loader2 className="animate-spin" />}
                        {t.deleteFromClubBtn}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="destructive"
                      onClick={() => confirmDeleteMember("club")}
                      disabled={pending}
                    >
                      {pending && <Loader2 className="animate-spin" />}
                      {copy.common.delete}
                    </Button>
                  )}
                </AlertDialogFooter>
              </>
            );
          })()}
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={!!batchReassignMode}
        onOpenChange={(o) => !o && !pending && setBatchReassignMode(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {batchReassignMode === "move"
                ? t.batchMoveTitle(selectedVisibleIds.length)
                : t.batchAddTitle(selectedVisibleIds.length)}
            </DialogTitle>
            <DialogDescription>
              {batchReassignMode === "move" ? t.batchMoveDesc : t.batchAddDesc}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="batch-target-cat">{t.targetCategoryLabel}</Label>
            <NativeSelect
              id="batch-target-cat"
              value={targetCategoryId}
              onChange={(e) => setTargetCategoryId(e.target.value)}
            >
              {categories
                .filter((c) => c.id !== activeCategory?.id)
                .map((c) => {
                  const discName =
                    disciplines.find((d) => d.id === c.discipline_id)?.name ?? "";
                  return (
                    <option key={c.id} value={c.id}>
                      {discName ? `${discName} — ${c.name}` : c.name}
                    </option>
                  );
                })}
            </NativeSelect>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => setBatchReassignMode(null)}
            >
              {copy.common.cancel}
            </Button>
            <Button
              type="button"
              disabled={pending || !targetCategoryId || targetCategoryId === activeCategory?.id}
              onClick={confirmBatchReassign}
            >
              {pending && <Loader2 className="animate-spin" />}
              {t.applyActionBtn}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={batchDeleteOpen}
        onOpenChange={(o) => !o && !pending && setBatchDeleteOpen(false)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t.batchDeleteTitle(selectedVisibleIds.length)}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.batchDeleteDesc(selectedVisibleIds.length)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {copy.common.cancel}
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmBatchDelete}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.delete}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
