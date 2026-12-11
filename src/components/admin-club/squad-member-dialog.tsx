"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Lock,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/admin-club/image-upload";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  createDisciplineRole,
  createSquadMember,
  updateSquadMember,
} from "@/app/admin/club/[clubId]/planteles-actions";
import type {
  CareerHistoryItem,
  Discipline,
  DisciplineRole,
  MemberType,
  SquadCategory,
  SquadMember,
} from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import {
  DOMINANT_SIDES,
  DOMINANT_SIDE_LABELS,
} from "@/lib/planteles";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const MEMBER_EXTRA: Record<
  AppLocale,
  {
    posRequired: string;
    roleRequired: string;
    addedToast: string;
    careerItemError: string;
    savedToast: string;
    dialogDesc: string;
    typeLabel: string;
    playerOpt: string;
    staffOpt: string;
    categoryLabel: string;
    categoriesHint: string;
    atLeastOneCat: string;
    firstNameLabel: string;
    lastNameLabel: string;
    genderLabel: string;
    genderM: string;
    genderF: string;
    genderN: string;
    birthDateLabel: string;
    jerseyLabel: string;
    jerseyPlaceholder: string;
    posLabel: string;
    staffRoleLabel: string;
    newPosBtn: string;
    newRoleBtn: string;
    noPosOpt: string;
    noRoleOpt: string;
    unlinkedSuffix: string;
    posPlaceholder: string;
    staffRolePlaceholder: string;
    noPosHint: string;
    noRoleHint: string;
    photoLabel: string;
    photoHint: string;
    proLockedTitle: string;
    proLockedDesc: string;
    proDetailTitle: string;
    proBadge: string;
    birthCityLabel: string;
    birthCountryLabel: string;
    dominantSideLabel: string;
    unspecifiedOpt: string;
    bioLabel: string;
    bioPlaceholder: string;
    careerLabel: string;
    addClubBtn: string;
    emptyCareer: string;
    stepPrefix: string;
    clubLabel: string;
    clubPlaceholder: string;
    periodLabel: string;
    periodPlaceholder: string;
    crestLabel: string;
    crestHint: string;
  }
> = {
  "es-AR": {
    posRequired: "El nombre de la posición es obligatorio.",
    roleRequired: "El nombre del cargo es obligatorio.",
    addedToast: "Agregado.",
    careerItemError:
      "Cada ítem de trayectoria debe tener nombre del club y período.",
    savedToast: "Integrante guardado.",
    dialogDesc: "Cargá los datos del jugador o miembro del cuerpo técnico.",
    typeLabel: "Tipo *",
    playerOpt: "Jugador",
    staffOpt: "Cuerpo Técnico",
    categoryLabel: "Categorías asignadas *",
    categoriesHint:
      "Podés marcar más de una categoría si este integrante participa en varios planteles.",
    atLeastOneCat: "Seleccioná al menos una categoría.",
    firstNameLabel: "Nombre *",
    lastNameLabel: "Apellido *",
    genderLabel: "Género",
    genderM: "Masculino",
    genderF: "Femenino",
    genderN: "Neutro",
    birthDateLabel: "Fecha de nacimiento",
    jerseyLabel: "Dorsal (opcional)",
    jerseyPlaceholder: "Ej: 10",
    posLabel: "Posición",
    staffRoleLabel: "Cargo en el CT",
    newPosBtn: "Nueva",
    newRoleBtn: "Nuevo",
    noPosOpt: "Sin posición",
    noRoleOpt: "Sin cargo",
    unlinkedSuffix: "(sin vincular)",
    posPlaceholder: "Ej: Arquero, Defensor…",
    staffRolePlaceholder: "Ej: Director Técnico, Preparador Físico…",
    noPosHint:
      "Esta disciplina todavía no tiene posiciones cargadas. Creá una con “+ Nueva” o desde “Posiciones y cargos”.",
    noRoleHint:
      "Esta disciplina todavía no tiene cargos cargados. Creá uno con “+ Nuevo” o desde “Posiciones y cargos”.",
    photoLabel: "Foto 1:1 (opcional)",
    photoHint: "PNG, JPG o WEBP hasta 5 MB.",
    proLockedTitle: "Ficha detallada individual (Plan Club y Pro)",
    proLockedDesc:
      "Ciudad y país de nacimiento, lado hábil, biografía y trayectoria con escudos están disponibles a partir del Plan Club.",
    proDetailTitle: "Ficha detallada",
    proBadge: "Plan Club+",
    birthCityLabel: "Ciudad de nacimiento",
    birthCountryLabel: "País de nacimiento",
    dominantSideLabel: "Lado hábil",
    unspecifiedOpt: "Sin especificar",
    bioLabel: "Biografía (opcional)",
    bioPlaceholder: "Reseña deportiva, logros, formación…",
    careerLabel: "Trayectoria (clubes anteriores)",
    addClubBtn: "Agregar club",
    emptyCareer: "Sin clubes cargados en la trayectoria.",
    stepPrefix: "Paso",
    clubLabel: "Club *",
    clubPlaceholder: "Nombre del club",
    periodLabel: "Período *",
    periodPlaceholder: "Ej: 2021 - 2024",
    crestLabel: "Escudo del club (opcional)",
    crestHint: "PNG recomendado (hasta 5 MB).",
  },
  "es-ES": {
    posRequired: "El nombre de la posición es obligatorio.",
    roleRequired: "El nombre del cargo es obligatorio.",
    addedToast: "Añadido.",
    careerItemError:
      "Cada elemento de trayectoria debe tener nombre del club y período.",
    savedToast: "Integrante guardado.",
    dialogDesc: "Introduce los datos del jugador o miembro del cuerpo técnico.",
    typeLabel: "Tipo *",
    playerOpt: "Jugador",
    staffOpt: "Cuerpo Técnico",
    categoryLabel: "Categorías asignadas *",
    categoriesHint:
      "Puedes marcar más de una categoría si este integrante participa en varias plantillas.",
    atLeastOneCat: "Selecciona al menos una categoría.",
    firstNameLabel: "Nombre *",
    lastNameLabel: "Apellidos *",
    genderLabel: "Género",
    genderM: "Masculino",
    genderF: "Femenino",
    genderN: "Neutro",
    birthDateLabel: "Fecha de nacimiento",
    jerseyLabel: "Dorsal (opcional)",
    jerseyPlaceholder: "Ej: 10",
    posLabel: "Posición",
    staffRoleLabel: "Cargo en el CT",
    newPosBtn: "Nueva",
    newRoleBtn: "Nuevo",
    noPosOpt: "Sin posición",
    noRoleOpt: "Sin cargo",
    unlinkedSuffix: "(sin vincular)",
    posPlaceholder: "Ej: Portero, Defensa…",
    staffRolePlaceholder: "Ej: Entrenador, Preparador Físico…",
    noPosHint:
      "Esta disciplina todavía no tiene posiciones añadidas. Crea una con “+ Nueva” o desde “Posiciones y cargos”.",
    noRoleHint:
      "Esta disciplina todavía no tiene cargos añadidos. Crea uno con “+ Nuevo” o desde “Posiciones y cargos”.",
    photoLabel: "Foto 1:1 (opcional)",
    photoHint: "PNG, JPG o WEBP hasta 5 MB.",
    proLockedTitle: "Ficha detallada individual (Plan Club y Pro)",
    proLockedDesc:
      "Ciudad y país de nacimiento, lado hábil, biografía y trayectoria con escudos están disponibles a partir del Plan Club.",
    proDetailTitle: "Ficha detallada",
    proBadge: "Plan Club+",
    birthCityLabel: "Ciudad de nacimiento",
    birthCountryLabel: "País de nacimiento",
    dominantSideLabel: "Lado hábil",
    unspecifiedOpt: "Sin especificar",
    bioLabel: "Biografía (opcional)",
    bioPlaceholder: "Reseña deportiva, logros, formación…",
    careerLabel: "Trayectoria (clubes anteriores)",
    addClubBtn: "Añadir club",
    emptyCareer: "Sin clubes añadidos en la trayectoria.",
    stepPrefix: "Paso",
    clubLabel: "Club *",
    clubPlaceholder: "Nombre del club",
    periodLabel: "Período *",
    periodPlaceholder: "Ej: 2021 - 2024",
    crestLabel: "Escudo del club (opcional)",
    crestHint: "PNG recomendado (hasta 5 MB).",
  },
  en: {
    posRequired: "Position name is required.",
    roleRequired: "Role name is required.",
    addedToast: "Added.",
    careerItemError: "Each career item must include club name and period.",
    savedToast: "Member saved.",
    dialogDesc: "Enter player or coaching staff member details.",
    typeLabel: "Type *",
    playerOpt: "Player",
    staffOpt: "Coaching Staff",
    categoryLabel: "Assigned categories *",
    categoriesHint:
      "You can check more than one category if this member belongs to multiple squads.",
    atLeastOneCat: "Select at least one category.",
    firstNameLabel: "First name *",
    lastNameLabel: "Last name *",
    genderLabel: "Gender",
    genderM: "Male",
    genderF: "Female",
    genderN: "Neutral",
    birthDateLabel: "Date of birth",
    jerseyLabel: "Jersey number (optional)",
    jerseyPlaceholder: "e.g. 10",
    posLabel: "Position",
    staffRoleLabel: "Staff role",
    newPosBtn: "New",
    newRoleBtn: "New",
    noPosOpt: "No position",
    noRoleOpt: "No role",
    unlinkedSuffix: "(unlinked)",
    posPlaceholder: "e.g. Goalkeeper, Defender…",
    staffRolePlaceholder: "e.g. Head Coach, Fitness Coach…",
    noPosHint:
      "This discipline has no positions yet. Create one with “+ New” or from “Positions & roles”.",
    noRoleHint:
      "This discipline has no staff roles yet. Create one with “+ New” or from “Positions & roles”.",
    photoLabel: "1:1 Photo (optional)",
    photoHint: "PNG, JPG, or WEBP up to 5 MB.",
    proLockedTitle: "Detailed individual profile (Club & Pro Plans)",
    proLockedDesc:
      "Birth city & country, dominant side, bio, and career history with crests are available starting with the Club Plan.",
    proDetailTitle: "Detailed profile",
    proBadge: "Club+ Plan",
    birthCityLabel: "Birth city",
    birthCountryLabel: "Birth country",
    dominantSideLabel: "Dominant side",
    unspecifiedOpt: "Unspecified",
    bioLabel: "Biography (optional)",
    bioPlaceholder: "Sports summary, achievements, background…",
    careerLabel: "Career history (previous clubs)",
    addClubBtn: "Add club",
    emptyCareer: "No clubs added to career history.",
    stepPrefix: "Step",
    clubLabel: "Club *",
    clubPlaceholder: "Club name",
    periodLabel: "Period *",
    periodPlaceholder: "e.g. 2021 - 2024",
    crestLabel: "Club crest (optional)",
    crestHint: "PNG recommended (up to 5 MB).",
  },
};

type CareerEntry = CareerHistoryItem & { key: string };

function moveArrayItem<T>(arr: T[], idx: number, dir: "up" | "down"): T[] {
  const target = dir === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(idx, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function SquadMemberDialog({
  clubId,
  isPro,
  disciplines,
  categories,
  roles,
  defaultCategoryId,
  memberCategoryIds,
  member,
  open,
  onOpenChange,
}: {
  clubId: string;
  isPro: boolean;
  disciplines: Discipline[];
  categories: SquadCategory[];
  roles: DisciplineRole[];
  defaultCategoryId: string;
  memberCategoryIds?: string[];
  member: SquadMember | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = MEMBER_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [rolePending, startRoleTransition] = useTransition();

  const [localRoles, setLocalRoles] = useState<DisciplineRole[]>(roles);
  useEffect(() => {
    setLocalRoles((prev) => {
      const byId = new Map(roles.map((r) => [r.id, r]));
      for (const r of prev) {
        if (!byId.has(r.id)) byId.set(r.id, r);
      }
      return Array.from(byId.values()).sort(
        (a, b) => a.display_order - b.display_order
      );
    });
  }, [roles]);

  const [memberType, setMemberType] = useState<MemberType>(
    member?.member_type ?? "PLAYER"
  );
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(() => {
    const base =
      memberCategoryIds && memberCategoryIds.length > 0
        ? memberCategoryIds
        : [member?.category_id ?? defaultCategoryId];
    return Array.from(new Set(base.filter(Boolean)));
  });
  const primaryCategoryId = selectedCategoryIds[0] ?? defaultCategoryId;

  const initialRoleSelection = member?.role_id
    ? member.role_id
    : member?.position_or_role
      ? "__legacy__"
      : "";
  const [roleSelection, setRoleSelection] = useState<string>(
    initialRoleSelection
  );
  const [roleInlineOpen, setRoleInlineOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");

  const [jerseyNumber, setJerseyNumber] = useState(
    member?.jersey_number !== null && member?.jersey_number !== undefined
      ? String(member.jersey_number)
      : ""
  );
  const [photoUrl, setPhotoUrl] = useState<string | null>(
    member?.photo_url ?? null
  );

  const [career, setCareer] = useState<CareerEntry[]>(() =>
    (member?.career_history ?? []).map((c, idx) => ({
      ...c,
      key: `career-${idx}-${c.club_name}`,
    }))
  );

  const squadUploadsRef = useRef<string[]>([]);
  const careerUploadsRef = useRef<string[]>([]);

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const activeDisciplineId =
    categoryById.get(primaryCategoryId)?.discipline_id ?? null;

  function toggleCategorySelection(catId: string) {
    setSelectedCategoryIds((prev) => {
      const exists = prev.includes(catId);
      const next = exists ? prev.filter((id) => id !== catId) : [...prev, catId];
      if (next.length === 0) {
        toast.error(t.atLeastOneCat);
        return prev;
      }
      const nextDisc = categoryById.get(next[0])?.discipline_id ?? null;
      if (nextDisc !== activeDisciplineId) {
        setRoleSelection("");
        setRoleInlineOpen(false);
        setNewRoleName("");
      }
      return next;
    });
  }

  const availableRoles = localRoles.filter(
    (r) =>
      r.discipline_id === activeDisciplineId && r.member_type === memberType
  );

  const initialDisciplineId = member
    ? (categoryById.get(member.category_id)?.discipline_id ?? null)
    : null;
  const showLegacyOption =
    Boolean(member && !member.role_id && member.position_or_role) &&
    activeDisciplineId === initialDisciplineId &&
    memberType === member?.member_type;

  function handleSaveInlineRole() {
    if (!activeDisciplineId) return;
    const trimmed = newRoleName.trim();
    if (!trimmed) {
      toast.error(memberType === "PLAYER" ? t.posRequired : t.roleRequired);
      return;
    }
    const formData = new FormData();
    formData.set("discipline_id", activeDisciplineId);
    formData.set("member_type", memberType);
    formData.set("name", trimmed);

    startRoleTransition(async () => {
      const result = await createDisciplineRole(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.addedToast);
      if (result.data) {
        const created = result.data;
        setLocalRoles((prev) =>
          [...prev.filter((r) => r.id !== created.id), created].sort(
            (a, b) => a.display_order - b.display_order
          )
        );
        setRoleSelection(created.id);
      }
      setNewRoleName("");
      setRoleInlineOpen(false);
      router.refresh();
    });
  }

  async function handleCancel() {
    const supabase = createClient();
    await Promise.all([
      removeManagedAssets(supabase, squadUploadsRef.current, clubId, "squad"),
      removeManagedAssets(
        supabase,
        careerUploadsRef.current,
        clubId,
        "squad-career"
      ),
    ]);
    squadUploadsRef.current = [];
    careerUploadsRef.current = [];
    onOpenChange(false);
  }

  function addCareerEntry() {
    setCareer((prev) => [
      ...prev,
      {
        key: `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        club_name: "",
        logo_url: null,
        period: "",
      },
    ]);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPro) {
      for (const c of career) {
        const hasName = c.club_name.trim().length > 0;
        const hasPeriod = c.period.trim().length > 0;
        if ((hasName && !hasPeriod) || (!hasName && hasPeriod)) {
          toast.error(t.careerItemError);
          return;
        }
      }
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = member
        ? await updateSquadMember(clubId, member.id, formData)
        : await createSquadMember(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      squadUploadsRef.current = [];
      careerUploadsRef.current = [];
      toast.success(result.message ?? t.savedToast);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) void handleCancel();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {member
              ? copy.plantelesModule.memberEditTitle
              : copy.plantelesModule.memberNewTitle}
          </DialogTitle>
          <DialogDescription>{t.dialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          {isPro && (
            <input
              type="hidden"
              name="career_history_json"
              value={JSON.stringify(
                career.map(({ club_name, logo_url, period }) => ({
                  club_name,
                  logo_url,
                  period,
                }))
              )}
            />
          )}

          <input
            type="hidden"
            name="category_id"
            value={primaryCategoryId}
          />
          <input
            type="hidden"
            name="category_ids_json"
            value={JSON.stringify(selectedCategoryIds)}
          />

          {/* Tipo y Categorías asignadas */}
          <div className="space-y-4">
            <div className="space-y-1.5 sm:max-w-xs">
              <Label htmlFor="sm-type">{t.typeLabel}</Label>
              <NativeSelect
                id="sm-type"
                name="member_type"
                value={memberType}
                onChange={(e) => {
                  const next = e.target.value as MemberType;
                  setMemberType(next);
                  setRoleSelection("");
                  setRoleInlineOpen(false);
                  setNewRoleName("");
                  if (next === "STAFF") setJerseyNumber("");
                }}
              >
                <option value="PLAYER">{t.playerOpt}</option>
                <option value="STAFF">{t.staffOpt}</option>
              </NativeSelect>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>{t.categoryLabel}</Label>
                <Badge variant="secondary">{selectedCategoryIds.length}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{t.categoriesHint}</p>
              <div className="max-h-48 space-y-3 overflow-y-auto pr-1">
                {disciplines.map((disc) => {
                  const discCats = categories.filter(
                    (c) => c.discipline_id === disc.id
                  );
                  if (discCats.length === 0) return null;
                  return (
                    <div key={disc.id} className="space-y-1.5">
                      <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {disc.name}
                      </p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {discCats.map((cat) => {
                          const checked = selectedCategoryIds.includes(cat.id);
                          return (
                            <label
                              key={cat.id}
                              className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/40"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCategorySelection(cat.id)}
                                className="size-4 accent-primary"
                              />
                              <span className="truncate">{cat.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Nombre, Apellido, Nacimiento, Dorsal */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sm-first">{t.firstNameLabel}</Label>
              <Input
                id="sm-first"
                name="first_name"
                required
                defaultValue={member?.first_name ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sm-last">{t.lastNameLabel}</Label>
              <Input
                id="sm-last"
                name="last_name"
                required
                defaultValue={member?.last_name ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sm-gender">{t.genderLabel}</Label>
              <NativeSelect
                id="sm-gender"
                name="gender"
                defaultValue={member?.gender ?? "M"}
              >
                <option value="M">{t.genderM}</option>
                <option value="F">{t.genderF}</option>
                <option value="N">{t.genderN}</option>
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sm-birth">{t.birthDateLabel}</Label>
              <Input
                id="sm-birth"
                name="birth_date"
                type="date"
                defaultValue={member?.birth_date ?? ""}
              />
            </div>
            {memberType === "PLAYER" && (
              <div className="space-y-1.5">
                <Label htmlFor="sm-jersey">{t.jerseyLabel}</Label>
                <Input
                  id="sm-jersey"
                  name="jersey_number"
                  type="number"
                  min={0}
                  step={1}
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value)}
                  placeholder={t.jerseyPlaceholder}
                />
              </div>
            )}
          </div>

          {/* Posición o Cargo desde catálogo por disciplina */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sm-role">
                {memberType === "PLAYER" ? t.posLabel : t.staffRoleLabel}
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={!activeDisciplineId}
                onClick={() => setRoleInlineOpen((v) => !v)}
              >
                <Plus className="size-3" />
                {memberType === "PLAYER" ? t.newPosBtn : t.newRoleBtn}
              </Button>
            </div>
            <NativeSelect
              id="sm-role"
              name="role_selection"
              value={roleSelection}
              onChange={(e) => setRoleSelection(e.target.value)}
            >
              <option value="">
                {memberType === "PLAYER" ? t.noPosOpt : t.noRoleOpt}
              </option>
              {showLegacyOption && member?.position_or_role && (
                <option value="__legacy__">
                  {member.position_or_role} {t.unlinkedSuffix}
                </option>
              )}
              {availableRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </NativeSelect>

            {roleInlineOpen && (
              <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                <Input
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder={
                    memberType === "PLAYER"
                      ? t.posPlaceholder
                      : t.staffRolePlaceholder
                  }
                  aria-label={
                    memberType === "PLAYER" ? t.posLabel : t.staffRoleLabel
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSaveInlineRole();
                    } else if (e.key === "Escape") {
                      setRoleInlineOpen(false);
                      setNewRoleName("");
                    }
                  }}
                />
                <div className="flex justify-end gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={rolePending}
                    onClick={() => {
                      setRoleInlineOpen(false);
                      setNewRoleName("");
                    }}
                  >
                    {copy.common.cancel}
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    disabled={rolePending || !newRoleName.trim()}
                    onClick={handleSaveInlineRole}
                  >
                    {rolePending ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Check />
                    )}
                    {copy.common.save}
                  </Button>
                </div>
              </div>
            )}

            {availableRoles.length === 0 && !roleInlineOpen && (
              <p className="text-[11px] text-muted-foreground">
                {memberType === "PLAYER" ? t.noPosHint : t.noRoleHint}
              </p>
            )}
          </div>

          <ImageUpload
            clubId={clubId}
            module="squad"
            name="photo_url"
            label={t.photoLabel}
            value={photoUrl}
            savedUrl={member?.photo_url ?? null}
            onChange={setPhotoUrl}
            onSessionUpload={(url) => squadUploadsRef.current.push(url)}
            hint={t.photoHint}
          />

          {/* Ficha detallada PRO */}
          {!isPro ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-medium text-foreground">
                  {t.proLockedTitle}
                </p>
                <p>{t.proLockedDesc}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">
                  {t.proDetailTitle}
                </span>
                <Badge variant="secondary">{t.proBadge}</Badge>
              </div>

              {memberType === "PLAYER" && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="sm-city">{t.birthCityLabel}</Label>
                    <Input
                      id="sm-city"
                      name="birth_city"
                      defaultValue={member?.birth_city ?? ""}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sm-country">{t.birthCountryLabel}</Label>
                    <Input
                      id="sm-country"
                      name="birth_country"
                      defaultValue={member?.birth_country ?? ""}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sm-side">{t.dominantSideLabel}</Label>
                    <NativeSelect
                      id="sm-side"
                      name="dominant_side"
                      defaultValue={member?.dominant_side ?? ""}
                    >
                      <option value="">{t.unspecifiedOpt}</option>
                      {DOMINANT_SIDES.map((s) => (
                        <option key={s} value={s}>
                          {DOMINANT_SIDE_LABELS[s]}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="sm-bio">{t.bioLabel}</Label>
                <Textarea
                  id="sm-bio"
                  name="biography"
                  rows={3}
                  defaultValue={member?.biography ?? ""}
                  placeholder={t.bioPlaceholder}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Label>{t.careerLabel}</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={addCareerEntry}
                  >
                    <Plus className="size-3" />
                    {t.addClubBtn}
                  </Button>
                </div>

                {career.length === 0 ? (
                  <p className="rounded-lg border border-dashed bg-background py-4 text-center text-xs text-muted-foreground">
                    {t.emptyCareer}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {career.map((entry, idx) => (
                      <div
                        key={entry.key}
                        className="space-y-3 rounded-lg border bg-background p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            {t.stepPrefix} #{idx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-xs"
                              disabled={idx === 0}
                              onClick={() =>
                                setCareer((prev) =>
                                  moveArrayItem(prev, idx, "up")
                                )
                              }
                              aria-label="Subir"
                            >
                              <ArrowUp />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-xs"
                              disabled={idx === career.length - 1}
                              onClick={() =>
                                setCareer((prev) =>
                                  moveArrayItem(prev, idx, "down")
                                )
                              }
                              aria-label="Bajar"
                            >
                              <ArrowDown />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="text-destructive"
                              onClick={() =>
                                setCareer((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label="Quitar paso"
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label className="text-xs">{t.clubLabel}</Label>
                            <Input
                              value={entry.club_name}
                              onChange={(e) =>
                                setCareer((prev) =>
                                  prev.map((c, i) =>
                                    i === idx
                                      ? { ...c, club_name: e.target.value }
                                      : c
                                  )
                                )
                              }
                              placeholder={t.clubPlaceholder}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">{t.periodLabel}</Label>
                            <Input
                              value={entry.period}
                              onChange={(e) =>
                                setCareer((prev) =>
                                  prev.map((c, i) =>
                                    i === idx
                                      ? { ...c, period: e.target.value }
                                      : c
                                  )
                                )
                              }
                              placeholder={t.periodPlaceholder}
                            />
                          </div>
                        </div>

                        <ImageUpload
                          clubId={clubId}
                          module="squad-career"
                          label={t.crestLabel}
                          value={entry.logo_url}
                          savedUrl={
                            member?.career_history?.[idx]?.logo_url ?? null
                          }
                          onChange={(url) =>
                            setCareer((prev) =>
                              prev.map((c, i) =>
                                i === idx ? { ...c, logo_url: url } : c
                              )
                            )
                          }
                          onSessionUpload={(url) =>
                            careerUploadsRef.current.push(url)
                          }
                          previewTone="light"
                          hint={t.crestHint}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void handleCancel()}
            >
              {copy.common.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
