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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { Discipline } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const DISC_EXTRA: Record<
  AppLocale,
  {
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
    description: string;
    overLimit: (limit: number) => string;
    placeholder: string;
    ariaNew: string;
    empty: string;
    saveAria: string;
    moveUp: string;
    moveDown: string;
    editAria: string;
    deleteAria: string;
    deleteTitle: string;
    deletePre: string;
    deletePost: string;
  }
> = {
  "es-AR": {
    createdToast: "Disciplina creada.",
    updatedToast: "Disciplina actualizada.",
    deletedToast: "Disciplina eliminada.",
    description: "Deportes o áreas del club (ej: Fútbol, Básquet, Hockey).",
    overLimit: (limit) =>
      `Superás el límite de ${limit} disciplinas de tu plan actual. Podés editar, reordenar y eliminar existentes, pero no agregar nuevas.`,
    placeholder: "Nueva disciplina…",
    ariaNew: "Nombre de la nueva disciplina",
    empty: "Todavía no cargaste disciplinas.",
    saveAria: "Guardar disciplina",
    moveUp: "Subir",
    moveDown: "Bajar",
    editAria: "Editar",
    deleteAria: "Eliminar",
    deleteTitle: "¿Eliminar disciplina?",
    deletePre: "Se eliminará",
    deletePost: "Solo se puede eliminar si no tiene categorías asociadas.",
  },
  "es-ES": {
    createdToast: "Disciplina creada.",
    updatedToast: "Disciplina actualizada.",
    deletedToast: "Disciplina eliminada.",
    description: "Deportes o áreas del club (ej: Fútbol, Baloncesto, Hockey).",
    overLimit: (limit) =>
      `Superas el límite de ${limit} disciplinas de tu plan actual. Puedes editar, reordenar y eliminar existentes, pero no añadir nuevas.`,
    placeholder: "Nueva disciplina…",
    ariaNew: "Nombre de la nueva disciplina",
    empty: "Todavía no has añadido disciplinas.",
    saveAria: "Guardar disciplina",
    moveUp: "Subir",
    moveDown: "Bajar",
    editAria: "Editar",
    deleteAria: "Eliminar",
    deleteTitle: "¿Eliminar disciplina?",
    deletePre: "Se eliminará",
    deletePost: "Solo se puede eliminar si no tiene categorías asociadas.",
  },
  en: {
    createdToast: "Discipline created.",
    updatedToast: "Discipline updated.",
    deletedToast: "Discipline deleted.",
    description: "Club sports or areas (e.g. Soccer, Basketball, Hockey).",
    overLimit: (limit) =>
      `You exceed the limit of ${limit} disciplines on your current plan. You can edit, reorder, and delete existing ones, but cannot add new ones.`,
    placeholder: "New discipline…",
    ariaNew: "New discipline name",
    empty: "No disciplines added yet.",
    saveAria: "Save discipline",
    moveUp: "Move up",
    moveDown: "Move down",
    editAria: "Edit",
    deleteAria: "Delete",
    deleteTitle: "Delete discipline?",
    deletePre: "This will delete",
    deletePost: "Can only be deleted if it has no associated categories.",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = DISC_EXTRA[adminLocale];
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
      toast.success(result.message ?? t.createdToast);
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
      toast.success(result.message ?? t.updatedToast);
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
            <div className="flex items-center gap-2">
              <DialogTitle>{copy.plantelesModule.disciplinesTitle}</DialogTitle>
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
                {t.empty}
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
