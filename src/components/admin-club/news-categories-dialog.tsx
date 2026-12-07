"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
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
  createNewsCategory,
  deleteNewsCategory,
  updateNewsCategory,
} from "@/app/admin/club/[clubId]/noticias-actions";
import type { NewsCategory } from "@/lib/clubs";

export function NewsCategoriesDialog({
  clubId,
  categories,
  limit,
  open,
  onOpenChange,
}: {
  clubId: string;
  categories: NewsCategory[];
  limit: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleting, setDeleting] = useState<NewsCategory | null>(null);

  const count = categories.length;
  const atOrOverLimit = limit !== null && count >= limit;
  const overLimit = limit !== null && count > limit;

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createNewsCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Categoría creada.");
      setNewName("");
      router.refresh();
    });
  }

  function onSaveEdit(id: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    startTransition(async () => {
      const result = await updateNewsCategory(clubId, id, formData);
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

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteNewsCategory(clubId, id);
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
            <div className="flex items-center gap-2">
              <DialogTitle>Categorías de noticias</DialogTitle>
              <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
                {limit !== null
                  ? `${count} / ${limit}`
                  : `${count} · Ilimitadas`}
              </Badge>
            </div>
            <DialogDescription>
              Organizá las novedades del club por sección (ej: Fútbol,
              Institucional, Sociales).
            </DialogDescription>
          </DialogHeader>

          {overLimit && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Superás el límite de {limit} categorías de tu plan actual. Podés
                editar y eliminar existentes, pero no crear nuevas.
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
                Todavía no cargaste categorías de noticias.
              </p>
            ) : (
              categories.map((c) => (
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
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{c.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          /{c.slug}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="size-10 sm:size-8"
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
                          className="size-10 text-destructive sm:size-8"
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
              Solo se puede eliminar si no tiene noticias asignadas.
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
