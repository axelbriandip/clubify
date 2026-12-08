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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { NewsCategory } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const NEWS_CAT_EXTRA: Record<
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
    deleteTitle: string;
    deletePre: string;
    deletePost: string;
  }
> = {
  "es-AR": {
    createdToast: "Categoría creada.",
    updatedToast: "Categoría actualizada.",
    deletedToast: "Categoría eliminada.",
    description:
      "Organizá las novedades del club por sección (ej: Fútbol, Institucional, Sociales).",
    overLimit: (limit) =>
      `Superás el límite de ${limit} categorías de tu plan actual. Podés editar y eliminar existentes, pero no crear nuevas.`,
    placeholder: "Nueva categoría…",
    ariaNew: "Nombre de la nueva categoría",
    empty: "Todavía no cargaste categorías de noticias.",
    deleteTitle: "¿Eliminar categoría?",
    deletePre: "Se eliminará",
    deletePost: "Solo se puede eliminar si no tiene noticias asignadas.",
  },
  "es-ES": {
    createdToast: "Categoría creada.",
    updatedToast: "Categoría actualizada.",
    deletedToast: "Categoría eliminada.",
    description:
      "Organiza las novedades del club por sección (ej: Fútbol, Institucional, Sociales).",
    overLimit: (limit) =>
      `Superas el límite de ${limit} categorías de tu plan actual. Puedes editar y eliminar existentes, pero no crear nuevas.`,
    placeholder: "Nueva categoría…",
    ariaNew: "Nombre de la nueva categoría",
    empty: "Todavía no has añadido categorías de noticias.",
    deleteTitle: "¿Eliminar categoría?",
    deletePre: "Se eliminará",
    deletePost: "Solo se puede eliminar si no tiene noticias asignadas.",
  },
  en: {
    createdToast: "Category created.",
    updatedToast: "Category updated.",
    deletedToast: "Category deleted.",
    description:
      "Organize club news by section (e.g. Soccer, Institutional, Community).",
    overLimit: (limit) =>
      `You exceed the limit of ${limit} categories on your current plan. You can edit and delete existing ones, but cannot create new ones.`,
    placeholder: "New category…",
    ariaNew: "New category name",
    empty: "No news categories added yet.",
    deleteTitle: "Delete category?",
    deletePre: "This will delete",
    deletePost: "Can only be deleted if it has no assigned news articles.",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = NEWS_CAT_EXTRA[adminLocale];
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
      toast.success(result.message ?? t.createdToast);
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
      toast.success(result.message ?? t.updatedToast);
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
              <DialogTitle>{copy.noticiasModule.categoriesTitle}</DialogTitle>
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
