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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createDisciplineRole,
  deleteDisciplineRole,
  moveDisciplineRole,
  updateDisciplineRole,
} from "@/app/admin/club/[clubId]/planteles-actions";
import type { Discipline, DisciplineRole, MemberType } from "@/lib/clubs";

function RolesListTab({
  clubId,
  disciplineId,
  memberType,
  roles,
  onAskDelete,
}: {
  clubId: string;
  disciplineId: string;
  memberType: MemberType;
  roles: DisciplineRole[];
  onAskDelete: (role: DisciplineRole) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const isPlayer = memberType === "PLAYER";
  const placeholder = isPlayer
    ? "Ej: Arquero, Defensor, Base, Pilar…"
    : "Ej: Director Técnico, Preparador Físico…";

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData();
    formData.set("discipline_id", disciplineId);
    formData.set("member_type", memberType);
    formData.set("name", newName);

    startTransition(async () => {
      const result = await createDisciplineRole(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Agregado.");
      setNewName("");
      router.refresh();
    });
  }

  function onSaveEdit(roleId: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    startTransition(async () => {
      const result = await updateDisciplineRole(clubId, roleId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Actualizado.");
      setEditingId(null);
      setEditingName("");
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
      <form onSubmit={onCreate} className="flex gap-2">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholder}
          disabled={pending}
          aria-label={isPlayer ? "Nueva posición" : "Nuevo cargo"}
        />
        <Button type="submit" disabled={pending || !newName.trim()}>
          {pending ? <Loader2 className="animate-spin" /> : <Plus />}
          Agregar
        </Button>
      </form>

      <div className="divide-y rounded-xl border">
        {roles.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {isPlayer
              ? "Todavía no cargaste posiciones para esta disciplina."
              : "Todavía no cargaste cargos de cuerpo técnico para esta disciplina."}
          </p>
        ) : (
          roles.map((r, idx) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 px-3 py-2"
            >
              {editingId === r.id ? (
                <div className="flex flex-1 items-center gap-1.5">
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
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
  open,
  onOpenChange,
}: {
  clubId: string;
  discipline: Discipline;
  roles: DisciplineRole[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<DisciplineRole | null>(null);

  const inDiscipline = roles.filter((r) => r.discipline_id === discipline.id);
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
      toast.success(result.message ?? "Eliminado.");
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
              Posiciones y cargos — {discipline.name}
            </DialogTitle>
            <DialogDescription>
              Administrá las posiciones de jugadores y cargos del cuerpo técnico
              para esta disciplina.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="PLAYER">
            <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-2">
              <TabsTrigger value="PLAYER" className="min-h-10 sm:min-h-8">
                Posiciones (Jugadores) · {playerRoles.length}
              </TabsTrigger>
              <TabsTrigger value="STAFF" className="min-h-10 sm:min-h-8">
                Cargos (Cuerpo Técnico) · {staffRoles.length}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="PLAYER">
              <RolesListTab
                clubId={clubId}
                disciplineId={discipline.id}
                memberType="PLAYER"
                roles={playerRoles}
                onAskDelete={setDeleting}
              />
            </TabsContent>

            <TabsContent value="STAFF">
              <RolesListTab
                clubId={clubId}
                disciplineId={discipline.id}
                memberType="STAFF"
                roles={staffRoles}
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
              ¿Eliminar{" "}
              {deleting?.member_type === "PLAYER"
                ? "esta posición"
                : "este cargo"}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará{" "}
              <strong className="text-foreground">{deleting?.name}</strong> de{" "}
              {discipline.name}. Solo se puede eliminar si ningún integrante lo
              tiene asignado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
