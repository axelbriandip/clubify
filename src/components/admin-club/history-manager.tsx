"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  History,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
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
import { ImageUpload } from "@/components/admin-club/image-upload";
import {
  createHistoryMilestone,
  deleteHistoryMilestone,
  moveHistoryMilestone,
  updateHistoryMilestone,
} from "@/app/admin/club/[clubId]/phase4-actions";
import type { ClubHistoryMilestone } from "@/lib/clubs";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

function MilestoneDialog({
  clubId,
  milestone,
  open,
  onOpenChange,
}: {
  clubId: string;
  milestone: ClubHistoryMilestone | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState<string | null>(
    milestone?.image_url ?? null
  );
  const sessionUploadsRef = useRef<string[]>([]);

  async function handleCancel() {
    if (sessionUploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        sessionUploadsRef.current,
        clubId,
        "history"
      );
      sessionUploadsRef.current = [];
    }
    onOpenChange(false);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = milestone
        ? await updateHistoryMilestone(clubId, milestone.id, formData)
        : await createHistoryMilestone(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      sessionUploadsRef.current = [];
      toast.success(result.message ?? "Hito guardado.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) void handleCancel();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {milestone ? "Editar hito histórico" : "Nuevo hito histórico"}
          </DialogTitle>
          <DialogDescription>
            Momento clave de la línea de tiempo del club.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="hm-date">Fecha o año *</Label>
              <Input
                id="hm-date"
                name="date_label"
                required
                defaultValue={milestone?.date_label ?? ""}
                placeholder="Ej: 1924 o 14 de mayo de 1985"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hm-title">Título *</Label>
              <Input
                id="hm-title"
                name="title"
                required
                defaultValue={milestone?.title ?? ""}
                placeholder="Ej: Fundación del club"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hm-subtitle">Subtítulo (opcional)</Label>
            <Input
              id="hm-subtitle"
              name="subtitle"
              defaultValue={milestone?.subtitle ?? ""}
              placeholder="Ej: Los primeros pasos en el barrio"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hm-content">Relato (opcional)</Label>
            <Textarea
              id="hm-content"
              name="content"
              rows={4}
              defaultValue={milestone?.content ?? ""}
              placeholder="Contá qué pasó en ese momento…"
            />
          </div>

          <ImageUpload
            clubId={clubId}
            module="history"
            name="image_url"
            label="Foto histórica (opcional)"
            value={imageUrl}
            savedUrl={milestone?.image_url ?? null}
            onChange={setImageUrl}
            onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
            aspect="wide"
            hint="PNG, JPG o WEBP hasta 5 MB."
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void handleCancel()}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {milestone ? "Guardar cambios" : "Agregar hito"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function HistoryManager({
  clubId,
  milestones,
  limit,
}: {
  clubId: string;
  milestones: ClubHistoryMilestone[];
  limit: number | null;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<ClubHistoryMilestone | "new" | null>(
    null
  );
  const [deleting, setDeleting] = useState<ClubHistoryMilestone | null>(null);
  const [pending, startTransition] = useTransition();

  const count = milestones.length;
  const atOrOverLimit = limit !== null && count >= limit;
  const overLimit = limit !== null && count > limit;

  function onMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const result = await moveHistoryMilestone(clubId, id, direction);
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
      const result = await deleteHistoryMilestone(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Hito eliminado.");
      setDeleting(null);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Historia (Hitos cronológicos)</CardTitle>
              <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
                {limit !== null
                  ? `${count} / ${limit}`
                  : `${count} ${count === 1 ? "hito" : "hitos"} · Ilimitados`}
              </Badge>
            </div>
            <CardDescription>
              Hitos cronológicos visibles en la línea de tiempo del sitio
              público.
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={atOrOverLimit || pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            Agregar hito
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {overLimit ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Tenés <strong>{count}</strong> hitos cargados y tu plan actual
              permite hasta <strong>{limit}</strong>. Podés ver, editar,
              reordenar y eliminar los existentes, pero no agregar nuevos hasta
              quedar debajo del límite o pasar al Plan Pro.
            </span>
          </div>
        ) : atOrOverLimit ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Alcanzaste el límite de <strong>{limit}</strong> hitos históricos
              de tu plan actual. Eliminá uno para cargar otro o pasá al Plan Pro
              para hitos ilimitados.
            </span>
          </div>
        ) : null}

        {count === 0 ? (
          <AdminEmptyState
            icon={History}
            title="Todavía no cargaste hitos históricos"
            description="Armá la línea de tiempo con la fundación, ascensos, títulos o inauguraciones del club."
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                disabled={atOrOverLimit || pending}
                onClick={() => setEditing("new")}
              >
                <Plus />
                Agregar primer hito
              </Button>
            }
          />
        ) : (
          <div className="relative space-y-4 pl-5 before:absolute before:top-3 before:bottom-3 before:left-1.5 before:w-0.5 before:bg-border">
            {milestones.map((m, idx) => (
              <div
                key={m.id}
                className="relative flex flex-col gap-4 rounded-xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-6 -left-[19px] size-2.5 rounded-full border-2 border-card bg-primary"
                />

                {m.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.image_url}
                    alt={m.title}
                    className="h-24 w-full shrink-0 rounded-lg border border-border object-cover sm:w-36"
                  />
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">#{idx + 1}</Badge>
                    <Badge variant="secondary" className="font-semibold">
                      {m.date_label}
                    </Badge>
                    <p className="truncate font-semibold text-foreground">
                      {m.title}
                    </p>
                  </div>
                  {m.subtitle && (
                    <p className="text-xs font-medium text-muted-foreground">
                      {m.subtitle}
                    </p>
                  )}
                  {m.content && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {m.content}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === 0 || pending}
                      onClick={() => onMove(m.id, "up")}
                      title="Subir"
                      aria-label="Subir hito"
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === count - 1 || pending}
                      onClick={() => onMove(m.id, "down")}
                      title="Bajar"
                      aria-label="Bajar hito"
                    >
                      <ArrowDown />
                    </Button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-10 sm:min-h-8"
                      onClick={() => setEditing(m)}
                    >
                      <Pencil />
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-10 text-destructive sm:size-8"
                      disabled={pending}
                      onClick={() => setDeleting(m)}
                      title="Eliminar"
                      aria-label="Eliminar hito"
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
        <MilestoneDialog
          key={editing === "new" ? "new" : editing.id}
          clubId={clubId}
          milestone={editing === "new" ? null : editing}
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
            <AlertDialogTitle>¿Eliminar este hito histórico?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrará{" "}
              <strong className="text-foreground">
                {deleting?.date_label} — {deleting?.title}
              </strong>
              .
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
