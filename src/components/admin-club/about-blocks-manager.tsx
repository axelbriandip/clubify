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
import type { ClubAboutBlock } from "@/lib/clubs";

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

      toast.success(result.message ?? "Bloque guardado.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {block ? "Editar bloque de texto" : "Nuevo bloque de texto"}
          </DialogTitle>
          <DialogDescription>
            Presentación institucional del club (misión, valores, identidad).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ab-subtitle">Subtítulo (opcional)</Label>
            <Input
              id="ab-subtitle"
              name="subtitle"
              defaultValue={block?.subtitle ?? ""}
              placeholder="Ej: Nuestra misión, Valores…"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ab-paragraph">Párrafo *</Label>
            <Textarea
              id="ab-paragraph"
              name="paragraph"
              required
              rows={5}
              defaultValue={block?.paragraph ?? ""}
              placeholder="Escribí el texto institucional del bloque…"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {block ? "Guardar cambios" : "Agregar bloque"}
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
      toast.success(result.message ?? "Bloque eliminado.");
      setDeleting(null);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>Quiénes Somos — Bloques de texto</CardTitle>
              <Badge variant="secondary">{blocks.length}</Badge>
            </div>
            <CardDescription>
              Párrafos ordenables para contar la identidad institucional del
              club.
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            Agregar bloque
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {blocks.length === 0 ? (
          <AdminEmptyState
            icon={FileText}
            title="Todavía no cargaste bloques de texto"
            description="Agregá párrafos para contar la identidad, misión y valores del club."
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                onClick={() => setEditing("new")}
              >
                <Plus />
                Agregar primer bloque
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
                      {b.subtitle || "Sin subtítulo"}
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
                      title="Subir"
                      aria-label="Subir bloque"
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
                      title="Bajar"
                      aria-label="Bajar bloque"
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
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-11 text-destructive sm:size-8"
                      disabled={pending}
                      onClick={() => setDeleting(b)}
                      title="Eliminar"
                      aria-label="Eliminar bloque"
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
            <AlertDialogTitle>¿Eliminar bloque de texto?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quitará{" "}
              <strong className="text-foreground">
                {deleting?.subtitle || "este bloque"}
              </strong>{" "}
              de Quiénes Somos.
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
    </Card>
  );
}
