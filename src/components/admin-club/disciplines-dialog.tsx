"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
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
import {
  createDiscipline,
  deleteDiscipline,
  moveDiscipline,
  updateDiscipline,
} from "@/app/admin/club/[clubId]/planteles-actions";
import type { Discipline } from "@/lib/clubs";

export function DisciplinesDialog({
  clubId,
  disciplines,
  limit,
  open,
  onOpenChange,
  onSelectDiscipline,
}: {
  clubId: string;
  disciplines: Discipline[];
  limit: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectDiscipline?: (id: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleting, setDeleting] = useState<Discipline | null>(null);

  const count = disciplines.length;
  const atOrOverLimit = limit !== null && count >= limit;
  const overLimit = limit !== null && count > limit;

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createDiscipline(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Disciplina creada.");
      setNewName("");
      if (result.data?.id) onSelectDiscipline?.(result.data.id);
      router.refresh();
    });
  }

  function onSaveEdit(id: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    startTransition(async () => {
      const result = await updateDiscipline(clubId, id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Disciplina actualizada.");
      setEditingId(null);
      setEditingName("");
      router.refresh();
    });
  }

  function onMove(id: string, dir: "up" | "down") {
    startTransition(async () => {
      const result = await moveDiscipline(clubId, id, dir);
      if (!result.ok) toast.error(result.error);
      else router.refresh();
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteDiscipline(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        setDeleting(null);
        return;
      }
      toast.success(result.message ?? "Disciplina eliminada.");
      setDeleting(null);
      router.refresh();
    });
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o) {
            setEditingId(null);
            setEditingName("");
          }
          onOpenChange(o);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <DialogTitle>Disciplinas</DialogTitle>
              <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
                {limit !== null
                  ? `${count} / ${limit}`
                  : `${count} · Ilimitadas`}
              </Badge>
            </div>
            <DialogDescription>
              Deportes o áreas del club (ej: Fútbol, Básquet, Hockey).
            </DialogDescription>
          </DialogHeader>

          {overLimit && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Superás el límite de {limit} disciplinas de tu plan actual. Podés
                editar, reordenar y eliminar existentes, pero no agregar nuevas.
              </span>
            </div>
          )}

          <form onSubmit={onCreate} className="flex gap-2">
            <Input
              name="name"
              required
              disabled={atOrOverLimit || pending}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nueva disciplina…"
              aria-label="Nombre de la nueva disciplina"
            />
            <Button
              type="submit"
              disabled={atOrOverLimit || pending || !newName.trim()}
            >
              {pending ? <Loader2 className="animate-spin" /> : <Plus />}
              Agregar
            </Button>
          </form>

          <div className="divide-y rounded-xl border">
            {count === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Todavía no cargaste disciplinas.
              </p>
            ) : (
              disciplines.map((d, idx) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-2 px-3 py-2"
                >
                  {editingId === d.id ? (
                    <div className="flex flex-1 items-center gap-1.5">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            onSaveEdit(d.id);
                          } else if (e.key === "Escape") {
                            setEditingId(null);
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="icon-sm"
                        disabled={pending || !editingName.trim()}
                        onClick={() => onSaveEdit(d.id)}
                        aria-label="Guardar disciplina"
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
                        <span className="truncate text-sm font-medium">
                          {d.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === 0 || pending}
                          onClick={() => onMove(d.id, "up")}
                          aria-label="Subir"
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === count - 1 || pending}
                          onClick={() => onMove(d.id, "down")}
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
                            setEditingId(d.id);
                            setEditingName(d.name);
                          }}
                          aria-label={`Editar ${d.name}`}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive"
                          disabled={pending}
                          onClick={() => setDeleting(d)}
                          aria-label={`Eliminar ${d.name}`}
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
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar disciplina?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará{" "}
              <strong className="text-foreground">{deleting?.name}</strong>.
              Solo se puede eliminar si no tiene categorías asociadas.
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
