"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createAboutBlock,
  deleteAboutBlock,
  moveAboutBlock,
  updateAboutBlock,
} from "@/app/admin/club/[clubId]/phase4-actions";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { CLUB_ABOUT_MAX_BLOCKS, type ClubAboutBlock } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const ABOUT_EXTRA: Record<
  AppLocale,
  {
    savedToast: string;
    deletedToast: string;
    editTitle: string;
    newTitle: string;
    dialogDesc: string;
    subtitleLabel: string;
    subtitlePlaceholder: string;
    paragraphLabel: string;
    paragraphPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    addFirstBtn: string;
    noSubtitle: string;
    moveUp: string;
    moveDown: string;
    deleteTitle: string;
    deleteConfirmPre: string;
    deleteConfirmPost: string;
    thisBlock: string;
    limitReached: (max: number) => string;
  }
> = {
  "es-AR": {
    savedToast: "Bloque guardado.",
    deletedToast: "Bloque eliminado.",
    editTitle: "Editar bloque de texto",
    newTitle: "Nuevo bloque de texto",
    dialogDesc:
      "Presentación institucional del club (misión, valores, identidad).",
    subtitleLabel: "Subtítulo (opcional)",
    subtitlePlaceholder: "Ej: Nuestra misión, Valores…",
    paragraphLabel: "Párrafo *",
    paragraphPlaceholder: "Escribí el texto institucional del bloque…",
    emptyTitle: "Todavía no cargaste bloques de texto",
    emptyDesc:
      "Agregá párrafos para contar la identidad, misión y valores del club.",
    addFirstBtn: "Agregar primer bloque",
    noSubtitle: "Sin subtítulo",
    moveUp: "Subir",
    moveDown: "Bajar",
    deleteTitle: "¿Eliminar bloque de texto?",
    deleteConfirmPre: "Se quitará",
    deleteConfirmPost: "de Quiénes Somos.",
    thisBlock: "este bloque",
    limitReached: (max) => `Máximo de ${max} bloques alcanzado.`,
  },
  "es-ES": {
    savedToast: "Bloque guardado.",
    deletedToast: "Bloque eliminado.",
    editTitle: "Editar bloque de texto",
    newTitle: "Nuevo bloque de texto",
    dialogDesc:
      "Presentación institucional del club (misión, valores, identidad).",
    subtitleLabel: "Subtítulo (opcional)",
    subtitlePlaceholder: "Ej: Nuestra misión, Valores…",
    paragraphLabel: "Párrafo *",
    paragraphPlaceholder: "Escribe el texto institucional del bloque…",
    emptyTitle: "Todavía no has añadido bloques de texto",
    emptyDesc:
      "Añade párrafos para contar la identidad, misión y valores del club.",
    addFirstBtn: "Añadir primer bloque",
    noSubtitle: "Sin subtítulo",
    moveUp: "Subir",
    moveDown: "Bajar",
    deleteTitle: "¿Eliminar bloque de texto?",
    deleteConfirmPre: "Se quitará",
    deleteConfirmPost: "de Quiénes Somos.",
    thisBlock: "este bloque",
    limitReached: (max) => `Máximo de ${max} bloques alcanzado.`,
  },
  en: {
    savedToast: "Block saved.",
    deletedToast: "Block deleted.",
    editTitle: "Edit text block",
    newTitle: "New text block",
    dialogDesc: "Club institutional presentation (mission, values, identity).",
    subtitleLabel: "Subtitle (optional)",
    subtitlePlaceholder: "e.g. Our mission, Values…",
    paragraphLabel: "Paragraph *",
    paragraphPlaceholder: "Write the institutional text for this block…",
    emptyTitle: "No text blocks added yet",
    emptyDesc:
      "Add paragraphs to share your club's identity, mission, and values.",
    addFirstBtn: "Add first block",
    noSubtitle: "No subtitle",
    moveUp: "Move up",
    moveDown: "Move down",
    deleteTitle: "Delete text block?",
    deleteConfirmPre: "This will remove",
    deleteConfirmPost: "from About Us.",
    thisBlock: "this block",
    limitReached: (max) => `Maximum of ${max} blocks reached.`,
  },
};

function AboutBlockDialog({
  clubId,
  block,
  open,
  onOpenChange,
}: {
  clubId: string;
  block: ClubAboutBlock | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = ABOUT_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = block
        ? await updateAboutBlock(clubId, block.id, formData)
        : await createAboutBlock(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(result.message ?? t.savedToast);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{block ? t.editTitle : t.newTitle}</DialogTitle>
          <DialogDescription>{t.dialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ab-subtitle">{t.subtitleLabel}</Label>
            <Input
              id="ab-subtitle"
              name="subtitle"
              defaultValue={block?.subtitle ?? ""}
              placeholder={t.subtitlePlaceholder}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ab-paragraph">{t.paragraphLabel}</Label>
            <Textarea
              id="ab-paragraph"
              name="paragraph"
              required
              rows={5}
              defaultValue={block?.paragraph ?? ""}
              placeholder={t.paragraphPlaceholder}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {copy.common.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AboutBlocksManager({
  clubId,
  blocks,
}: {
  clubId: string;
  blocks: ClubAboutBlock[];
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = ABOUT_EXTRA[adminLocale];
  const [editing, setEditing] = useState<ClubAboutBlock | "new" | null>(null);
  const [deleting, setDeleting] = useState<ClubAboutBlock | null>(null);
  const [pending, startTransition] = useTransition();

  function onMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const result = await moveAboutBlock(clubId, id, direction);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteAboutBlock(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.deletedToast);
      setDeleting(null);
      router.refresh();
    });
  }

  const atLimit = blocks.length >= CLUB_ABOUT_MAX_BLOCKS;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{copy.clubModule.aboutTitle}</CardTitle>
              <Badge variant="secondary">
                {blocks.length} / {CLUB_ABOUT_MAX_BLOCKS}
              </Badge>
            </div>
            <CardDescription>{copy.clubModule.aboutDescription}</CardDescription>
            {atLimit && (
              <p className="mt-1 text-xs text-muted-foreground">
                {t.limitReached(CLUB_ABOUT_MAX_BLOCKS)}
              </p>
            )}
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={pending || atLimit}
            title={atLimit ? t.limitReached(CLUB_ABOUT_MAX_BLOCKS) : undefined}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            {copy.clubModule.addBlockBtn}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {blocks.length === 0 ? (
          <AdminEmptyState
            icon={FileText}
            title={t.emptyTitle}
            description={t.emptyDesc}
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                onClick={() => setEditing("new")}
              >
                <Plus />
                {t.addFirstBtn}
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {blocks.map((b, idx) => (
              <div
                key={b.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">#{idx + 1}</Badge>
                    <p className="truncate font-semibold text-foreground">
                      {b.subtitle || t.noSubtitle}
                    </p>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {b.paragraph}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-11 sm:size-8"
                      disabled={idx === 0 || pending}
                      onClick={() => onMove(b.id, "up")}
                      title={t.moveUp}
                      aria-label={t.moveUp}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-11 sm:size-8"
                      disabled={idx === blocks.length - 1 || pending}
                      onClick={() => onMove(b.id, "down")}
                      title={t.moveDown}
                      aria-label={t.moveDown}
                    >
                      <ArrowDown />
                    </Button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-11 sm:min-h-8"
                      onClick={() => setEditing(b)}
                    >
                      <Pencil />
                      {copy.common.edit}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-11 text-destructive sm:size-8"
                      disabled={pending}
                      onClick={() => setDeleting(b)}
                      title={copy.common.delete}
                      aria-label={copy.common.delete}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {editing && (
        <AboutBlockDialog
          key={editing === "new" ? "new" : editing.id}
          clubId={clubId}
          block={editing === "new" ? null : editing}
          open
          onOpenChange={(o) => !o && setEditing(null)}
        />
      )}

      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteConfirmPre}{" "}
              <strong className="text-foreground">
                {deleting?.subtitle || t.thisBlock}
              </strong>{" "}
              {t.deleteConfirmPost}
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
    </Card>
  );
}
