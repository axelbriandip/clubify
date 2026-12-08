"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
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
  createMatchCategory,
  deleteMatchCategory,
  updateMatchCategory,
} from "@/app/admin/club/[clubId]/actions";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { MatchCategory } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const MATCH_CAT_TEXT: Record<
  AppLocale,
  {
    description: string;
    placeholder: string;
    ariaNew: string;
    empty: string;
    createdToast: string;
    updatedToast: string;
    deletedToast: string;
  }
> = {
  "es-AR": {
    description:
      "Creá las categorías (ej: Primera, Reserva, Femenino, Sub-17) para etiquetar los bloques de partidos.",
    placeholder: "Nueva categoría…",
    ariaNew: "Nombre de la nueva categoría",
    empty: "Todavía no creaste categorías.",
    createdToast: "Categoría creada.",
    updatedToast: "Categoría actualizada.",
    deletedToast: "Categoría eliminada.",
  },
  "es-ES": {
    description:
      "Crea las categorías (ej: Primera, Filial, Femenino, Sub-17) para etiquetar los bloques de partidos.",
    placeholder: "Nueva categoría…",
    ariaNew: "Nombre de la nueva categoría",
    empty: "Todavía no has creado categorías.",
    createdToast: "Categoría creada.",
    updatedToast: "Categoría actualizada.",
    deletedToast: "Categoría eliminada.",
  },
  en: {
    description:
      "Create categories (e.g. First Team, Reserve, Women, U-17) to tag match blocks.",
    placeholder: "New category…",
    ariaNew: "New category name",
    empty: "No categories created yet.",
    createdToast: "Category created.",
    updatedToast: "Category updated.",
    deletedToast: "Category deleted.",
  },
};

export function MatchCategoriesDialog({
  clubId,
  categories,
  open,
  onOpenChange,
}: {
  clubId: string;
  categories: MatchCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = MATCH_CAT_TEXT[adminLocale];
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createMatchCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.createdToast);
      setNewName("");
      router.refresh();
    });
  }

  function onSaveEdit(categoryId: string) {
    const formData = new FormData();
    formData.set("name", editingName);
    startTransition(async () => {
      const result = await updateMatchCategory(clubId, categoryId, formData);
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

  function onDelete(category: MatchCategory) {
    startTransition(async () => {
      const result = await deleteMatchCategory(clubId, category.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.deletedToast);
      if (editingId === category.id) setEditingId(null);
      router.refresh();
    });
  }

  return (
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
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{copy.inicio.matchCategoriesTitle}</DialogTitle>
          <DialogDescription>{t.description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onCreate} className="flex gap-2">
          <Input
            name="name"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t.placeholder}
            aria-label={t.ariaNew}
          />
          <Button type="submit" disabled={pending || !newName.trim()}>
            {pending ? <Loader2 className="animate-spin" /> : <Plus />}
            {copy.common.add}
          </Button>
        </form>

        <div className="divide-y rounded-xl border">
          {categories.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t.empty}
            </p>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 px-3 py-2"
              >
                {editingId === cat.id ? (
                  <div className="flex flex-1 items-center gap-1.5">
                    <Input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onSaveEdit(cat.id);
                        } else if (e.key === "Escape") {
                          setEditingId(null);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="icon-sm"
                      disabled={pending || !editingName.trim()}
                      onClick={() => onSaveEdit(cat.id)}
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
                      aria-label="Cancelar edición"
                    >
                      <X />
                    </Button>
                  </div>
                ) : (
                  <>
                    <span className="truncate text-sm font-medium">
                      {cat.name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-10 sm:size-8"
                        disabled={pending}
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditingName(cat.name);
                        }}
                        title="Renombrar"
                        aria-label={`Renombrar ${cat.name}`}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-10 text-destructive sm:size-8"
                        disabled={pending}
                        onClick={() => onDelete(cat)}
                        title="Eliminar"
                        aria-label={`Eliminar ${cat.name}`}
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
  );
}
