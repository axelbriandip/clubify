"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Briefcase,
  ExternalLink,
  Layers,
  Loader2,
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
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { DisciplineRolesDialog } from "@/components/admin-club/discipline-roles-dialog";
import { DisciplinesDialog } from "@/components/admin-club/disciplines-dialog";
import { SquadCategoriesDialog } from "@/components/admin-club/squad-categories-dialog";
import { SquadMemberDialog } from "@/components/admin-club/squad-member-dialog";
import { deleteSquadMember } from "@/app/admin/club/[clubId]/planteles-actions";
import type {
  Discipline,
  DisciplineRole,
  SquadCategory,
  SquadMember,
} from "@/lib/clubs";
import { calculateAge } from "@/lib/format";
import { sortSquadMembers, type MemberFilter } from "@/lib/planteles";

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
  members,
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
  members: SquadMember[];
  activeDisciplineId: string | null;
  activeCategoryId: string | null;
  maxDisciplines: number | null;
  maxCategoriesPerDiscipline: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const [disciplinesOpen, setDisciplinesOpen] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [memberDialog, setMemberDialog] = useState<SquadMember | "new" | null>(
    null
  );
  const [deletingMember, setDeletingMember] = useState<SquadMember | null>(
    null
  );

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

  function confirmDeleteMember() {
    if (!deletingMember) return;
    const id = deletingMember.id;
    startTransition(async () => {
      const result = await deleteSquadMember(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Integrante eliminado.");
      setDeletingMember(null);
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

  function renderMemberCard(m: SquadMember) {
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
        className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center"
      >
        <div className="flex min-w-0 items-center gap-3">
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
                  Ficha PRO
                </Badge>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {m.position_or_role || "Sin posición/cargo"}
              {age !== null ? ` · ${age} años` : ""}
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
              Ver ficha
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
            Editar
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-10 text-destructive sm:size-8"
            disabled={pending}
            onClick={() => setDeletingMember(m)}
            aria-label={`Eliminar a ${m.first_name} ${m.last_name}`}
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
          <span>
            En el <strong>Plan Básico</strong> se muestra la grilla estándar de
            planteles. La ficha individual detallada (ciudad/país, lado hábil,
            biografía y trayectoria) es exclusiva del <strong>Plan Pro</strong>{" "}
            — si ya tenías datos cargados, se conservan intactos.
          </span>
        </div>
      )}

      {(overDisciplines || overCategories) && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Tu club supera los límites de plan en{" "}
            {overDisciplines
              ? `Disciplinas (${disciplines.length}/${maxDisciplines})`
              : ""}
            {overDisciplines && overCategories ? " y " : ""}
            {overCategories
              ? `Categorías en ${activeDiscipline?.name} (${categoriesInDiscipline.length}/${maxCategoriesPerDiscipline})`
              : ""}
            . Podés seguir gestionando y eliminando lo existente, pero no crear
            nuevos hasta quedar debajo del tope o pasar al Plan Pro.
          </span>
        </div>
      )}

      {/* Selectores de Disciplina y Categoría */}
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">1. Disciplina</span>
                <Badge variant="secondary">
                  {maxDisciplines !== null
                    ? `${disciplines.length} / ${maxDisciplines}`
                    : `${disciplines.length} · Ilimitadas`}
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
                  Posiciones
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-9 sm:min-h-8"
                  onClick={() => setDisciplinesOpen(true)}
                >
                  <Settings2 className="size-3.5" />
                  Gestionar
                </Button>
              </div>
            </div>
            <NativeSelect
              className="min-h-11 sm:min-h-9"
              value={activeDiscipline?.id ?? ""}
              onChange={(e) => handleSelectDiscipline(e.target.value)}
              disabled={disciplines.length === 0}
              aria-label="Seleccionar disciplina"
            >
              {disciplines.length === 0 ? (
                <option value="">Sin disciplinas cargadas</option>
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
                <span className="text-sm font-semibold">2. Categoría</span>
                {activeDiscipline && (
                  <Badge variant="secondary">
                    {maxCategoriesPerDiscipline !== null
                      ? `${categoriesInDiscipline.length} / ${maxCategoriesPerDiscipline}`
                      : `${categoriesInDiscipline.length} · Ilimitadas`}
                  </Badge>
                )}
                {activeCategory && activeCategory.id === featuredCategoryId && (
                  <Badge
                    variant="outline"
                    className="border-amber-200 bg-amber-50 text-[10px] text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                  >
                    Destacada en Inicio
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
                Gestionar
              </Button>
            </div>
            <NativeSelect
              className="min-h-11 sm:min-h-9"
              value={activeCategory?.id ?? ""}
              onChange={(e) => handleSelectCategory(e.target.value)}
              disabled={categoriesInDiscipline.length === 0}
              aria-label="Seleccionar categoría"
            >
              {categoriesInDiscipline.length === 0 ? (
                <option value="">
                  {activeDiscipline
                    ? "Sin categorías en esta disciplina"
                    : "Primero creá una disciplina"}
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
          title="Todavía no creaste disciplinas"
          description="Para cargar jugadores y cuerpo técnico, primero creá al menos una disciplina (ej: Fútbol, Básquet o Hockey)."
          action={
            <Button
              type="button"
              className="min-h-11 sm:min-h-9"
              onClick={() => setDisciplinesOpen(true)}
            >
              <Plus />
              Crear primera disciplina
            </Button>
          }
        />
      ) : !activeCategory ? (
        <AdminEmptyState
          icon={Users}
          title={`La disciplina ${activeDiscipline.name} todavía no tiene categorías`}
          description="Creá una división o plantel (ej: Primera, Reserva, Sub-17) para empezar a cargar integrantes."
          action={
            <Button
              type="button"
              className="min-h-11 sm:min-h-9"
              onClick={() => setCategoriesOpen(true)}
            >
              <Plus />
              Crear primera categoría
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
                <CardDescription>
                  Jugadores ordenados por dorsal y cuerpo técnico por apellido.
                </CardDescription>
              </div>
              <Button
                className="min-h-11 w-full sm:min-h-9 sm:w-auto"
                onClick={() => setMemberDialog("new")}
              >
                <Plus />
                Agregar integrante
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", `Todos (${members.length})`],
                    [
                      "PLAYER",
                      `Jugadores (${members.filter((m) => m.member_type === "PLAYER").length})`,
                    ],
                    [
                      "STAFF",
                      `Cuerpo Técnico (${members.filter((m) => m.member_type === "STAFF").length})`,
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

              <div className="relative sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por nombre, dorsal…"
                  className="min-h-10 pl-8 sm:min-h-9"
                  aria-label="Buscar integrantes"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              members.length === 0 ? (
                <AdminEmptyState
                  icon={Users}
                  title="Todavía no cargaste integrantes en esta categoría"
                  description="Agregá jugadores o miembros del cuerpo técnico para mostrar el plantel en el sitio."
                  action={
                    <Button
                      type="button"
                      className="min-h-11 sm:min-h-9"
                      onClick={() => setMemberDialog("new")}
                    >
                      <Plus />
                      Agregar primer integrante
                    </Button>
                  }
                />
              ) : (
                <AdminEmptyState
                  icon={Search}
                  title="Ningún integrante coincide con la búsqueda"
                  description="Probá limpiar el buscador o cambiar el filtro."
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
                      Limpiar filtros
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
                      <h3 className="text-sm font-semibold">Jugadores</h3>
                      <Badge variant="outline">{players.length}</Badge>
                    </div>
                    {players.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Sin jugadores en esta vista.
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
                      <h3 className="text-sm font-semibold">Cuerpo Técnico</h3>
                      <Badge variant="outline">{staff.length}</Badge>
                    </div>
                    {staff.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Sin miembros de cuerpo técnico en esta vista.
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
          member={memberDialog === "new" ? null : memberDialog}
          open
          onOpenChange={(o) => !o && setMemberDialog(null)}
        />
      )}

      <AlertDialog
        open={!!deletingMember}
        onOpenChange={(o) => !o && setDeletingMember(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar integrante?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará a{" "}
              <strong className="text-foreground">
                {deletingMember?.first_name} {deletingMember?.last_name}
              </strong>{" "}
              y sus imágenes asociadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDeleteMember}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
