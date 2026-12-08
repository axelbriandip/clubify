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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { Discipline, SquadCategory } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const SQUAD_CAT_EXTRA: Record<
  AppLocale,
  {
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
    titlePrefix: string;
    description: string;
    overLimit: (limit: number) => string;
    placeholder: string;
    ariaNew: string;
    emptyPrefix: string;
    deleteTitle: string;
    deletePre: string;
    deletePost: string;
  }
> = {
  "es-AR": {
    createdToast: "Categoría creada.",
    updatedToast: "Categoría actualizada.",
    deletedToast: "Categoría eliminada.",
    titlePrefix: "Categorías de",
    description:
      "Divisiones o planteles dentro de esta disciplina (ej: Primera, Reserva, Sub-17).",
    overLimit: (limit) =>
      `Superás el límite de ${limit} categorías por disciplina de tu plan actual. Podés editar, reordenar y eliminar existentes, pero no agregar nuevas.`,
    placeholder: "Nueva categoría…",
    ariaNew: "Nombre de la nueva categoría",
    emptyPrefix: "Todavía no cargaste categorías en",
    deleteTitle: "¿Eliminar categoría?",
    deletePre: "Se eliminará",
    deletePost: "Solo se puede eliminar si no tiene integrantes asignados.",
  },
  "es-ES": {
    createdToast: "Categoría creada.",
    updatedToast: "Categoría actualizada.",
    deletedToast: "Categoría eliminada.",
    titlePrefix: "Categorías de",
    description:
      "Divisiones o plantillas dentro de esta disciplina (ej: Primera, Filial, Sub-17).",
    overLimit: (limit) =>
      `Superas el límite de ${limit} categorías por disciplina de tu plan actual. Puedes editar, reordenar y eliminar existentes, pero no añadir nuevas.`,
    placeholder: "Nueva categoría…",
    ariaNew: "Nombre de la nueva categoría",
    emptyPrefix: "Todavía no has añadido categorías en",
    deleteTitle: "¿Eliminar categoría?",
    deletePre: "Se eliminará",
    deletePost: "Solo se puede eliminar si no tiene integrantes asignados.",
  },
  en: {
    createdToast: "Category created.",
    updatedToast: "Category updated.",
    deletedToast: "Category deleted.",
    titlePrefix: "Categories in",
    description:
      "Divisions or squads within this discipline (e.g. First Team, Reserve, U-17).",
    overLimit: (limit) =>
      `You exceed the limit of ${limit} categories per discipline on your current plan. You can edit, reorder, and delete existing ones, but cannot add new ones.`,
    placeholder: "New category…",
    ariaNew: "New category name",
    emptyPrefix: "No categories added yet in",
    deleteTitle: "Delete category?",
    deletePre: "This will delete",
    deletePost: "Can only be deleted if it has no assigned members.",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = SQUAD_CAT_EXTRA[adminLocale];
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
      toast.success(result.message ?? t.createdToast);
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
      toast.success(result.message ?? t.updatedToast);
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
      toast.success(result.message ?? t.deletedToast);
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
              <DialogTitle>
                {t.titlePrefix} {discipline.name}
              </DialogTitle>
              <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
                {limit !== null
                  ? `${count} / ${limit}`
                  : `${count} · ${copy.common.unlimited}`}
              </Badge>
            </div>
            <DialogDescription>{t.description}</DialogDescription>
          </DialogHeader>

          {overLimit && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>{t.overLimit(limit!)}</span>
            </div>
          )}

          <form onSubmit={onCreate} className="flex gap-2">
            <Input
              name="name"
              required
              disabled={atOrOverLimit || pending}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.placeholder}
              aria-label={t.ariaNew}
            />
            <Button
              type="submit"
              disabled={atOrOverLimit || pending || !newName.trim()}
            >
              {pending ? <Loader2 className="animate-spin" /> : <Plus />}
              {copy.common.add}
            </Button>
          </form>

          <div className="divide-y rounded-xl border">
            {count === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t.emptyPrefix} {discipline.name}.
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
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deletePre}{" "}
              <strong className="text-foreground">{deleting?.name}</strong>.{" "}
              {t.deletePost}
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
