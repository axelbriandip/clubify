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
  createSquadCategory,
  deleteSquadCategory,
  moveSquadCategory,
  updateSquadCategory,
} from "@/app/admin/club/[clubId]/planteles-actions";
import type { Discipline, SquadCategory } from "@/lib/clubs";

export function SquadCategoriesDialog({
  clubId,
  discipline,
  categories,
  limit,
  open,
  onOpenChange,
  onSelectCategory,
}: {
  clubId: string;
  discipline: Discipline;
  categories: SquadCategory[];
  limit: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCategory?: (id: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleting, setDeleting] = useState<SquadCategory | null>(null);

  const count = categories.length;
  const atOrOverLimit = limit !== null && count >= limit;
  const overLimit = limit !== null && count > limit;

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("discipline_id", discipline.id);
    startTransition(async () => {
      const result = await createSquadCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Categoría creada.");
      setNewName("");
      if (result.data?.id) onSelectCategory?.(result.data.id);
      router.refresh();
    });
  }

  function onSaveEdit(id: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    formData.set("discipline_id", discipline.id);
    startTransition(async () => {
      const result = await updateSquadCategory(clubId, id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Categoría actualizada.");
      setEditingId(null);
      setEditingName("");
      router.refresh();
    });
  }

  function onMove(id: string, dir: "up" | "down") {
    startTransition(async () => {
      const result = await moveSquadCategory(clubId, id, dir);
      if (!result.ok) toast.error(result.error);
      else router.refresh();
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteSquadCategory(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        setDeleting(null);
        return;
      }
      toast.success(result.message ?? "Categoría eliminada.");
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
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle>Categorías de {discipline.name}</DialogTitle>
              <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
                {limit !== null
                  ? `${count} / ${limit}`
                  : `${count} · Ilimitadas`}
              </Badge>
            </div>
            <DialogDescription>
              Divisiones o planteles dentro de esta disciplina (ej: Primera,
              Reserva, Sub-17).
            </DialogDescription>
          </DialogHeader>

          {overLimit && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Superás el límite de {limit} categorías por disciplina de tu
                plan actual. Podés editar, reordenar y eliminar existentes, pero
                no agregar nuevas.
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
              placeholder="Nueva categoría…"
              aria-label="Nombre de la nueva categoría"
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
                Todavía no cargaste categorías en {discipline.name}.
              </p>
            ) : (
              categories.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 px-3 py-2"
                >
                  {editingId === c.id ? (
                    <div className="flex flex-1 items-center gap-1.5">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            onSaveEdit(c.id);
                          } else if (e.key === "Escape") {
                            setEditingId(null);
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="icon-sm"
                        disabled={pending || !editingName.trim()}
                        onClick={() => onSaveEdit(c.id)}
                        aria-label="Guardar categoría"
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
                          {c.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === 0 || pending}
                          onClick={() => onMove(c.id, "up")}
                          aria-label="Subir"
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={idx === count - 1 || pending}
                          onClick={() => onMove(c.id, "down")}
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
                            setEditingId(c.id);
                            setEditingName(c.name);
                          }}
                          aria-label={`Editar ${c.name}`}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive"
                          disabled={pending}
                          onClick={() => setDeleting(c)}
                          aria-label={`Eliminar ${c.name}`}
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
            <AlertDialogTitle>¿Eliminar categoría?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará{" "}
              <strong className="text-foreground">{deleting?.name}</strong>.
              Solo se puede eliminar si no tiene integrantes asignados.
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
