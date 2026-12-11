"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createDisciplineRole,
  createDisciplineRoleGroup,
  deleteDisciplineRole,
  deleteDisciplineRoleGroup,
  moveDisciplineRole,
  moveDisciplineRoleGroup,
  updateDisciplineRole,
  updateDisciplineRoleGroup,
} from "@/app/admin/club/[clubId]/planteles-actions";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type {
  Discipline,
  DisciplineRole,
  DisciplineRoleGroup,
  MemberType,
} from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const ROLES_EXTRA: Record<
  AppLocale,
  {
    playerPlaceholder: string;
    staffPlaceholder: string;
    addedToast: string;
    updatedToast: string;
    deletedToast: string;
    newPlayerAria: string;
    newStaffAria: string;
    emptyPlayer: string;
    emptyStaff: string;
    titlePrefix: string;
    description: string;
    tabPlayerPrefix: string;
    tabStaffPrefix: string;
    deletePlayerTitle: string;
    deleteStaffTitle: string;
    deletePre: string;
    deleteMid: string;
    deletePost: string;
    groupsTitle: string;
    groupsHint: string;
    groupPlaceholder: string;
    noGroupOpt: string;
    emptyGroups: string;
    deleteGroupConfirm: string;
  }
> = {
  "es-AR": {
    playerPlaceholder: "Ej: Arquero, Defensor, Base, Pilar…",
    staffPlaceholder: "Ej: Director Técnico, Preparador Físico…",
    addedToast: "Agregado.",
    updatedToast: "Actualizado.",
    deletedToast: "Eliminado.",
    newPlayerAria: "Nueva posición",
    newStaffAria: "Nuevo cargo",
    emptyPlayer: "Todavía no cargaste posiciones para esta disciplina.",
    emptyStaff:
      "Todavía no cargaste cargos de cuerpo técnico para esta disciplina.",
    titlePrefix: "Posiciones y cargos —",
    description:
      "Administrá las posiciones de jugadores y cargos del cuerpo técnico para esta disciplina.",
    tabPlayerPrefix: "Posiciones (Jugadores)",
    tabStaffPrefix: "Cargos (Cuerpo Técnico)",
    deletePlayerTitle: "¿Eliminar esta posición?",
    deleteStaffTitle: "¿Eliminar este cargo?",
    deletePre: "Se eliminará",
    deleteMid: "de",
    deletePost: "Solo se puede eliminar si ningún integrante lo tiene asignado.",
    groupsTitle: "Grupos / Líneas de posiciones",
    groupsHint:
      "Agrupá posiciones (ej: Arqueros, Defensores, Mediocampistas, Delanteros) y ordená cómo se muestran en la web.",
    groupPlaceholder: "Nuevo grupo (ej: Defensores)",
    noGroupOpt: "Sin grupo",
    emptyGroups: "Sin grupos creados todavía (opcional).",
    deleteGroupConfirm:
      "Se eliminará este grupo. Las posiciones quedarán sin grupo asignado.",
  },
  "es-ES": {
    playerPlaceholder: "Ej: Portero, Defensa, Base, Pilar…",
    staffPlaceholder: "Ej: Entrenador, Preparador Físico…",
    addedToast: "Añadido.",
    updatedToast: "Actualizado.",
    deletedToast: "Eliminado.",
    newPlayerAria: "Nueva posición",
    newStaffAria: "Nuevo cargo",
    emptyPlayer: "Todavía no has añadido posiciones para esta disciplina.",
    emptyStaff:
      "Todavía no has añadido cargos del cuerpo técnico para esta disciplina.",
    titlePrefix: "Posiciones y cargos —",
    description:
      "Administra las posiciones de jugadores y cargos del cuerpo técnico para esta disciplina.",
    tabPlayerPrefix: "Posiciones (Jugadores)",
    tabStaffPrefix: "Cargos (Cuerpo Técnico)",
    deletePlayerTitle: "¿Eliminar esta posición?",
    deleteStaffTitle: "¿Eliminar este cargo?",
    deletePre: "Se eliminará",
    deleteMid: "de",
    deletePost: "Solo se puede eliminar si ningún integrante lo tiene asignado.",
    groupsTitle: "Grupos / Líneas de posiciones",
    groupsHint:
      "Agrupa posiciones (ej: Porteros, Defensas, Centrocampistas, Delanteros) y ordena cómo se muestran en la web.",
    groupPlaceholder: "Nuevo grupo (ej: Defensas)",
    noGroupOpt: "Sin grupo",
    emptyGroups: "Sin grupos creados todavía (opcional).",
    deleteGroupConfirm:
      "Se eliminará este grupo. Las posiciones quedarán sin grupo asignado.",
  },
  en: {
    playerPlaceholder: "e.g. Goalkeeper, Defender, Point Guard…",
    staffPlaceholder: "e.g. Head Coach, Fitness Coach…",
    addedToast: "Added.",
    updatedToast: "Updated.",
    deletedToast: "Deleted.",
    newPlayerAria: "New position",
    newStaffAria: "New staff role",
    emptyPlayer: "No positions added for this discipline yet.",
    emptyStaff: "No coaching staff roles added for this discipline yet.",
    titlePrefix: "Positions & roles —",
    description:
      "Manage player positions and coaching staff roles for this discipline.",
    tabPlayerPrefix: "Positions (Players)",
    tabStaffPrefix: "Roles (Coaching Staff)",
    deletePlayerTitle: "Delete this position?",
    deleteStaffTitle: "Delete this role?",
    deletePre: "This will remove",
    deleteMid: "from",
    deletePost: "Can only be deleted if no member is assigned to it.",
    groupsTitle: "Position groups / lines",
    groupsHint:
      "Group positions (e.g. Goalkeepers, Defenders, Midfielders, Forwards) and set their display order.",
    groupPlaceholder: "New group (e.g. Defenders)",
    noGroupOpt: "No group",
    emptyGroups: "No groups created yet (optional).",
    deleteGroupConfirm:
      "This group will be deleted. Positions will remain unassigned.",
  },
};

function GroupsManager({
  clubId,
  disciplineId,
  groups,
}: {
  clubId: string;
  disciplineId: string;
  groups: DisciplineRoleGroup[];
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = ROLES_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData();
    formData.set("discipline_id", disciplineId);
    formData.set("name", newName);
    startTransition(async () => {
      const res = await createDisciplineRoleGroup(clubId, formData);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? t.addedToast);
      setNewName("");
      router.refresh();
    });
  }

  function onSaveEdit(groupId: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    startTransition(async () => {
      const res = await updateDisciplineRoleGroup(clubId, groupId, formData);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? t.updatedToast);
      setEditingId(null);
      setEditingName("");
      router.refresh();
    });
  }

  function onMove(groupId: string, dir: "up" | "down") {
    startTransition(async () => {
      const res = await moveDisciplineRoleGroup(clubId, groupId, dir);
      if (!res.ok) toast.error(res.error);
      else router.refresh();
    });
  }

  function onDelete(groupId: string) {
    startTransition(async () => {
      const res = await deleteDisciplineRoleGroup(clubId, groupId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? t.deletedToast);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-muted/25 p-3">
      <div>
        <p className="text-xs font-semibold text-foreground">{t.groupsTitle}</p>
        <p className="text-[11px] text-muted-foreground">{t.groupsHint}</p>
      </div>
      <form onSubmit={onCreate} className="flex gap-2">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={t.groupPlaceholder}
          disabled={pending}
          className="h-9 text-sm"
        />
        <Button type="submit" size="sm" disabled={pending || !newName.trim()}>
          {pending ? <Loader2 className="animate-spin" /> : <Plus />}
          {copy.common.add}
        </Button>
      </form>
      {groups.length === 0 ? (
        <p className="text-xs text-muted-foreground">{t.emptyGroups}</p>
      ) : (
        <div className="divide-y rounded-lg border bg-background">
          {groups.map((g, idx) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5"
            >
              {editingId === g.id ? (
                <div className="flex flex-1 items-center gap-1.5">
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="h-8 text-sm"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        onSaveEdit(g.id);
                      } else if (e.key === "Escape") {
                        setEditingId(null);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="icon-sm"
                    disabled={pending || !editingName.trim()}
                    onClick={() => onSaveEdit(g.id)}
                  >
                    <Check />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={pending}
                    onClick={() => setEditingId(null)}
                  >
                    <X />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex min-w-0 items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      #{idx + 1}
                    </Badge>
                    <span className="truncate text-xs font-medium">{g.name}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === 0 || pending}
                      onClick={() => onMove(g.id, "up")}
                      aria-label="Subir grupo"
                    >
                      <ArrowUp className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === groups.length - 1 || pending}
                      onClick={() => onMove(g.id, "down")}
                      aria-label="Bajar grupo"
                    >
                      <ArrowDown className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={pending}
                      onClick={() => {
                        setEditingId(g.id);
                        setEditingName(g.name);
                      }}
                      aria-label={`Editar ${g.name}`}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive"
                      disabled={pending}
                      onClick={() => onDelete(g.id)}
                      title={t.deleteGroupConfirm}
                      aria-label={`Eliminar ${g.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RolesListTab({
  clubId,
  disciplineId,
  memberType,
  roles,
  groups,
  onAskDelete,
}: {
  clubId: string;
  disciplineId: string;
  memberType: MemberType;
  roles: DisciplineRole[];
  groups: DisciplineRoleGroup[];
  onAskDelete: (role: DisciplineRole) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = ROLES_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [newGroupId, setNewGroupId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingGroupId, setEditingGroupId] = useState("");

  const isPlayer = memberType === "PLAYER";
  const placeholder = isPlayer ? t.playerPlaceholder : t.staffPlaceholder;
  const groupNameMap = new Map(groups.map((g) => [g.id, g.name]));

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData();
    formData.set("discipline_id", disciplineId);
    formData.set("member_type", memberType);
    formData.set("name", newName);
    if (isPlayer && newGroupId) {
      formData.set("group_id", newGroupId);
    }

    startTransition(async () => {
      const result = await createDisciplineRole(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.addedToast);
      setNewName("");
      router.refresh();
    });
  }

  function onSaveEdit(roleId: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    if (isPlayer) {
      formData.set("group_id", editingGroupId);
    }
    startTransition(async () => {
      const result = await updateDisciplineRole(clubId, roleId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.updatedToast);
      setEditingId(null);
      setEditingName("");
      setEditingGroupId("");
      router.refresh();
    });
  }

  function onMove(roleId: string, dir: "up" | "down") {
    startTransition(async () => {
      const result = await moveDisciplineRole(clubId, roleId, dir);
      if (!result.ok) toast.error(result.error);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-4 pt-2">
      {isPlayer && (
        <GroupsManager
          clubId={clubId}
          disciplineId={disciplineId}
          groups={groups}
        />
      )}

      <form onSubmit={onCreate} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholder}
          disabled={pending}
          aria-label={isPlayer ? t.newPlayerAria : t.newStaffAria}
        />
        {isPlayer && groups.length > 0 && (
          <NativeSelect
            value={newGroupId}
            onChange={(e) => setNewGroupId(e.target.value)}
            disabled={pending}
            className="sm:w-44"
          >
            <option value="">{t.noGroupOpt}</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </NativeSelect>
        )}
        <Button type="submit" disabled={pending || !newName.trim()}>
          {pending ? <Loader2 className="animate-spin" /> : <Plus />}
          {copy.common.add}
        </Button>
      </form>

      <div className="divide-y rounded-xl border">
        {roles.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {isPlayer ? t.emptyPlayer : t.emptyStaff}
          </p>
        ) : (
          roles.map((r, idx) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 px-3 py-2"
            >
              {editingId === r.id ? (
                <div className="flex flex-1 flex-wrap items-center gap-1.5">
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="min-w-36 flex-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        onSaveEdit(r.id);
                      } else if (e.key === "Escape") {
                        setEditingId(null);
                      }
                    }}
                  />
                  {isPlayer && groups.length > 0 && (
                    <NativeSelect
                      value={editingGroupId}
                      onChange={(e) => setEditingGroupId(e.target.value)}
                      className="w-36"
                    >
                      <option value="">{t.noGroupOpt}</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </NativeSelect>
                  )}
                  <Button
                    type="button"
                    size="icon-sm"
                    disabled={pending || !editingName.trim()}
                    onClick={() => onSaveEdit(r.id)}
                    aria-label="Guardar"
                  >
                    <Check />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={pending}
                    onClick={() => setEditingId(null)}
                    aria-label="Cancelar"
                  >
                    <X />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex min-w-0 items-center gap-2">
                    <Badge variant="outline">#{idx + 1}</Badge>
                    <span className="truncate text-sm font-medium">{r.name}</span>
                    {isPlayer && r.group_id && groupNameMap.has(r.group_id) && (
                      <Badge variant="secondary" className="shrink-0 text-[10px]">
                        {groupNameMap.get(r.group_id)}
                      </Badge>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === 0 || pending}
                      onClick={() => onMove(r.id, "up")}
                      aria-label="Subir"
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === roles.length - 1 || pending}
                      onClick={() => onMove(r.id, "down")}
                      aria-label="Bajar"
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={pending}
                      onClick={() => {
                        setEditingId(r.id);
                        setEditingName(r.name);
                        setEditingGroupId(r.group_id ?? "");
                      }}
                      aria-label={`Editar ${r.name}`}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive"
                      disabled={pending}
                      onClick={() => onAskDelete(r)}
                      aria-label={`Eliminar ${r.name}`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DisciplineRolesDialog({
  clubId,
  discipline,
  roles,
  roleGroups,
  open,
  onOpenChange,
}: {
  clubId: string;
  discipline: Discipline;
  roles: DisciplineRole[];
  roleGroups: DisciplineRoleGroup[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = ROLES_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<DisciplineRole | null>(null);

  const inDiscipline = roles.filter((r) => r.discipline_id === discipline.id);
  const groupsInDiscipline = roleGroups
    .filter((g) => g.discipline_id === discipline.id)
    .sort((a, b) => a.display_order - b.display_order || a.id.localeCompare(b.id));
  const playerRoles = inDiscipline.filter((r) => r.member_type === "PLAYER");
  const staffRoles = inDiscipline.filter((r) => r.member_type === "STAFF");

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteDisciplineRole(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        setDeleting(null);
        return;
      }
      toast.success(result.message ?? t.deletedToast);
      setDeleting(null);
      router.refresh();
    });
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {t.titlePrefix} {discipline.name}
            </DialogTitle>
            <DialogDescription>{t.description}</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="PLAYER">
            <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-2">
              <TabsTrigger value="PLAYER" className="min-h-10 sm:min-h-8">
                {t.tabPlayerPrefix} · {playerRoles.length}
              </TabsTrigger>
              <TabsTrigger value="STAFF" className="min-h-10 sm:min-h-8">
                {t.tabStaffPrefix} · {staffRoles.length}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="PLAYER">
              <RolesListTab
                clubId={clubId}
                disciplineId={discipline.id}
                memberType="PLAYER"
                roles={playerRoles}
                groups={groupsInDiscipline}
                onAskDelete={setDeleting}
              />
            </TabsContent>

            <TabsContent value="STAFF">
              <RolesListTab
                clubId={clubId}
                disciplineId={discipline.id}
                memberType="STAFF"
                roles={staffRoles}
                groups={[]}
                onAskDelete={setDeleting}
              />
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleting?.member_type === "PLAYER"
                ? t.deletePlayerTitle
                : t.deleteStaffTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.deletePre}{" "}
              <strong className="text-foreground">{deleting?.name}</strong>{" "}
              {t.deleteMid} {discipline.name}. {t.deletePost}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {copy.common.cancel}
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.delete}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
