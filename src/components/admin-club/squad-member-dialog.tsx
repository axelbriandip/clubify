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
import {
  DOMINANT_SIDES,
  DOMINANT_SIDE_LABELS,
} from "@/lib/planteles";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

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
  member: SquadMember | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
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
  const [categoryId, setCategoryId] = useState(
    member?.category_id ?? defaultCategoryId
  );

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

  const disciplineNameById = new Map(disciplines.map((d) => [d.id, d.name]));
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const activeDisciplineId = categoryById.get(categoryId)?.discipline_id ?? null;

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
      toast.error(
        memberType === "PLAYER"
          ? "El nombre de la posición es obligatorio."
          : "El nombre del cargo es obligatorio."
      );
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
      toast.success(result.message ?? "Agregado.");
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
          toast.error(
            "Cada ítem de trayectoria debe tener nombre del club y período."
          );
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
      toast.success(result.message ?? "Integrante guardado.");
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
            {member ? "Editar integrante" : "Nuevo integrante"}
          </DialogTitle>
          <DialogDescription>
            Cargá los datos del jugador o miembro del cuerpo técnico.
          </DialogDescription>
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

          {/* Tipo y Categoría */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sm-type">Tipo *</Label>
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
                <option value="PLAYER">Jugador</option>
                <option value="STAFF">Cuerpo Técnico</option>
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sm-category">Categoría *</Label>
              <NativeSelect
                id="sm-category"
                name="category_id"
                required
                value={categoryId}
                onChange={(e) => {
                  const nextCatId = e.target.value;
                  const nextDisciplineId =
                    categoryById.get(nextCatId)?.discipline_id ?? null;
                  setCategoryId(nextCatId);
                  if (nextDisciplineId !== activeDisciplineId) {
                    setRoleSelection("");
                    setRoleInlineOpen(false);
                    setNewRoleName("");
                  }
                }}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {disciplineNameById.get(c.discipline_id)
                      ? `${disciplineNameById.get(c.discipline_id)} — ${c.name}`
                      : c.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          {/* Nombre, Apellido, Nacimiento, Dorsal */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sm-first">Nombre *</Label>
              <Input
                id="sm-first"
                name="first_name"
                required
                defaultValue={member?.first_name ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sm-last">Apellido *</Label>
              <Input
                id="sm-last"
                name="last_name"
                required
                defaultValue={member?.last_name ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sm-birth">Fecha de nacimiento</Label>
              <Input
                id="sm-birth"
                name="birth_date"
                type="date"
                defaultValue={member?.birth_date ?? ""}
              />
            </div>
            {memberType === "PLAYER" && (
              <div className="space-y-1.5">
                <Label htmlFor="sm-jersey">Dorsal (opcional)</Label>
                <Input
                  id="sm-jersey"
                  name="jersey_number"
                  type="number"
                  min={0}
                  step={1}
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value)}
                  placeholder="Ej: 10"
                />
              </div>
            )}
          </div>

          {/* Posición o Cargo desde catálogo por disciplina */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sm-role">
                {memberType === "PLAYER" ? "Posición" : "Cargo en el CT"}
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={!activeDisciplineId}
                onClick={() => setRoleInlineOpen((v) => !v)}
              >
                <Plus className="size-3" />
                {memberType === "PLAYER" ? "Nueva" : "Nuevo"}
              </Button>
            </div>
            <NativeSelect
              id="sm-role"
              name="role_selection"
              value={roleSelection}
              onChange={(e) => setRoleSelection(e.target.value)}
            >
              <option value="">
                {memberType === "PLAYER" ? "Sin posición" : "Sin cargo"}
              </option>
              {showLegacyOption && member?.position_or_role && (
                <option value="__legacy__">
                  {member.position_or_role} (sin vincular)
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
                      ? "Ej: Arquero, Defensor…"
                      : "Ej: Director Técnico, Preparador Físico…"
                  }
                  aria-label={
                    memberType === "PLAYER" ? "Nueva posición" : "Nuevo cargo"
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
                    Cancelar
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
                    Guardar
                  </Button>
                </div>
              </div>
            )}

            {availableRoles.length === 0 && !roleInlineOpen && (
              <p className="text-[11px] text-muted-foreground">
                {memberType === "PLAYER"
                  ? "Esta disciplina todavía no tiene posiciones cargadas. Creá una con “+ Nueva” o desde “Posiciones y cargos”."
                  : "Esta disciplina todavía no tiene cargos cargados. Creá uno con “+ Nuevo” o desde “Posiciones y cargos”."}
              </p>
            )}
          </div>

          <ImageUpload
            clubId={clubId}
            module="squad"
            name="photo_url"
            label="Foto 1:1 (opcional)"
            value={photoUrl}
            savedUrl={member?.photo_url ?? null}
            onChange={setPhotoUrl}
            onSessionUpload={(url) => squadUploadsRef.current.push(url)}
            hint="PNG, JPG o WEBP hasta 5 MB."
          />

          {/* Ficha detallada PRO */}
          {!isPro ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-medium text-foreground">
                  Ficha detallada individual (Plan Pro)
                </p>
                <p>
                  Ciudad y país de nacimiento, lado hábil, biografía y
                  trayectoria con escudos están disponibles en el Plan Pro.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">Ficha detallada</span>
                <Badge variant="secondary">Plan Pro</Badge>
              </div>

              {memberType === "PLAYER" && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="sm-city">Ciudad de nacimiento</Label>
                    <Input
                      id="sm-city"
                      name="birth_city"
                      defaultValue={member?.birth_city ?? ""}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sm-country">País de nacimiento</Label>
                    <Input
                      id="sm-country"
                      name="birth_country"
                      defaultValue={member?.birth_country ?? ""}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sm-side">Lado hábil</Label>
                    <NativeSelect
                      id="sm-side"
                      name="dominant_side"
                      defaultValue={member?.dominant_side ?? ""}
                    >
                      <option value="">Sin especificar</option>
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
                <Label htmlFor="sm-bio">Biografía (opcional)</Label>
                <Textarea
                  id="sm-bio"
                  name="biography"
                  rows={3}
                  defaultValue={member?.biography ?? ""}
                  placeholder="Reseña deportiva, logros, formación…"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Label>Trayectoria (clubes anteriores)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={addCareerEntry}
                  >
                    <Plus className="size-3" />
                    Agregar club
                  </Button>
                </div>

                {career.length === 0 ? (
                  <p className="rounded-lg border border-dashed bg-background py-4 text-center text-xs text-muted-foreground">
                    Sin clubes cargados en la trayectoria.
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
                            Paso #{idx + 1}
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
                            <Label className="text-xs">Club *</Label>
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
                              placeholder="Nombre del club"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Período *</Label>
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
                              placeholder="Ej: 2021 - 2024"
                            />
                          </div>
                        </div>

                        <ImageUpload
                          clubId={clubId}
                          module="squad-career"
                          label="Escudo del club (opcional)"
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
                          hint="PNG recomendado (hasta 5 MB)."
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
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {member ? "Guardar cambios" : "Agregar integrante"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
