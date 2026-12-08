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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  createHistoryMilestone,
  deleteHistoryMilestone,
  moveHistoryMilestone,
  updateHistoryMilestone,
} from "@/app/admin/club/[clubId]/phase4-actions";
import type { ClubHistoryMilestone } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const HISTORY_EXTRA: Record<
  AppLocale,
  {
    savedToast: string;
    deletedToast: string;
    editTitle: string;
    newTitle: string;
    dialogDesc: string;
    dateLabel: string;
    datePlaceholder: string;
    titleLabel: string;
    titlePlaceholder: string;
    subtitleLabel: string;
    subtitlePlaceholder: string;
    contentLabel: string;
    contentPlaceholder: string;
    photoLabel: string;
    photoHint: string;
    milestoneSingular: string;
    milestonePlural: string;
    overLimitNotice: (count: number, limit: number) => string;
    atLimitNotice: (limit: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    addFirstBtn: string;
    moveUp: string;
    moveDown: string;
    deleteTitle: string;
    deleteConfirmPre: string;
  }
> = {
  "es-AR": {
    savedToast: "Hito guardado.",
    deletedToast: "Hito eliminado.",
    editTitle: "Editar hito histórico",
    newTitle: "Nuevo hito histórico",
    dialogDesc: "Momento clave de la línea de tiempo del club.",
    dateLabel: "Fecha o año *",
    datePlaceholder: "Ej: 1924 o 14 de mayo de 1985",
    titleLabel: "Título *",
    titlePlaceholder: "Ej: Fundación del club",
    subtitleLabel: "Subtítulo (opcional)",
    subtitlePlaceholder: "Ej: Los primeros pasos en el barrio",
    contentLabel: "Relato (opcional)",
    contentPlaceholder: "Contá qué pasó en ese momento…",
    photoLabel: "Foto histórica (opcional)",
    photoHint: "PNG, JPG o WEBP hasta 5 MB.",
    milestoneSingular: "hito",
    milestonePlural: "hitos",
    overLimitNotice: (count, limit) =>
      `Tenés ${count} hitos cargados y tu plan actual permite hasta ${limit}. Podés ver, editar, reordenar y eliminar los existentes, pero no agregar nuevos hasta quedar debajo del límite o pasar al Plan Pro.`,
    atLimitNotice: (limit) =>
      `Alcanzaste el límite de ${limit} hitos históricos de tu plan actual. Eliminá uno para cargar otro o pasá al Plan Pro para hitos ilimitados.`,
    emptyTitle: "Todavía no cargaste hitos históricos",
    emptyDesc:
      "Armá la línea de tiempo con la fundación, ascensos, títulos o inauguraciones del club.",
    addFirstBtn: "Agregar primer hito",
    moveUp: "Subir",
    moveDown: "Bajar",
    deleteTitle: "¿Eliminar este hito histórico?",
    deleteConfirmPre: "Se borrará",
  },
  "es-ES": {
    savedToast: "Hito guardado.",
    deletedToast: "Hito eliminado.",
    editTitle: "Editar hito histórico",
    newTitle: "Nuevo hito histórico",
    dialogDesc: "Momento clave de la línea temporal del club.",
    dateLabel: "Fecha o año *",
    datePlaceholder: "Ej: 1924 o 14 de mayo de 1985",
    titleLabel: "Título *",
    titlePlaceholder: "Ej: Fundación del club",
    subtitleLabel: "Subtítulo (opcional)",
    subtitlePlaceholder: "Ej: Los primeros pasos en el barrio",
    contentLabel: "Relato (opcional)",
    contentPlaceholder: "Cuenta qué ocurrió en ese momento…",
    photoLabel: "Foto histórica (opcional)",
    photoHint: "PNG, JPG o WEBP hasta 5 MB.",
    milestoneSingular: "hito",
    milestonePlural: "hitos",
    overLimitNotice: (count, limit) =>
      `Tienes ${count} hitos cargados y tu plan actual permite hasta ${limit}. Puedes ver, editar, reordenar y eliminar los existentes, pero no añadir nuevos hasta quedar por debajo del límite o pasar al Plan Pro.`,
    atLimitNotice: (limit) =>
      `Has alcanzado el límite de ${limit} hitos históricos de tu plan actual. Elimina uno para añadir otro o pasa al Plan Pro para hitos ilimitados.`,
    emptyTitle: "Todavía no has añadido hitos históricos",
    emptyDesc:
      "Crea la línea temporal con la fundación, ascensos, títulos o inauguraciones del club.",
    addFirstBtn: "Añadir primer hito",
    moveUp: "Subir",
    moveDown: "Bajar",
    deleteTitle: "¿Eliminar este hito histórico?",
    deleteConfirmPre: "Se borrará",
  },
  en: {
    savedToast: "Milestone saved.",
    deletedToast: "Milestone deleted.",
    editTitle: "Edit historical milestone",
    newTitle: "New historical milestone",
    dialogDesc: "Key moment on the club's timeline.",
    dateLabel: "Date or year *",
    datePlaceholder: "e.g. 1924 or May 14, 1985",
    titleLabel: "Title *",
    titlePlaceholder: "e.g. Club founded",
    subtitleLabel: "Subtitle (optional)",
    subtitlePlaceholder: "e.g. First steps in the neighborhood",
    contentLabel: "Story (optional)",
    contentPlaceholder: "Tell what happened at that moment…",
    photoLabel: "Historical photo (optional)",
    photoHint: "PNG, JPG, or WEBP up to 5 MB.",
    milestoneSingular: "milestone",
    milestonePlural: "milestones",
    overLimitNotice: (count, limit) =>
      `You have ${count} milestones and your current plan allows up to ${limit}. You can view, edit, reorder, and delete existing ones, but cannot add new ones until below the limit or upgraded to Pro.`,
    atLimitNotice: (limit) =>
      `You reached the limit of ${limit} historical milestones for your current plan. Delete one to add another or upgrade to Pro for unlimited milestones.`,
    emptyTitle: "No historical milestones added yet",
    emptyDesc:
      "Build the timeline with your club's founding, promotions, titles, or stadium openings.",
    addFirstBtn: "Add first milestone",
    moveUp: "Move up",
    moveDown: "Move down",
    deleteTitle: "Delete this historical milestone?",
    deleteConfirmPre: "This will delete",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = HISTORY_EXTRA[adminLocale];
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
      toast.success(result.message ?? t.savedToast);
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
          <DialogTitle>{milestone ? t.editTitle : t.newTitle}</DialogTitle>
          <DialogDescription>{t.dialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="hm-date">{t.dateLabel}</Label>
              <Input
                id="hm-date"
                name="date_label"
                required
                defaultValue={milestone?.date_label ?? ""}
                placeholder={t.datePlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hm-title">{t.titleLabel}</Label>
              <Input
                id="hm-title"
                name="title"
                required
                defaultValue={milestone?.title ?? ""}
                placeholder={t.titlePlaceholder}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hm-subtitle">{t.subtitleLabel}</Label>
            <Input
              id="hm-subtitle"
              name="subtitle"
              defaultValue={milestone?.subtitle ?? ""}
              placeholder={t.subtitlePlaceholder}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hm-content">{t.contentLabel}</Label>
            <Textarea
              id="hm-content"
              name="content"
              rows={4}
              defaultValue={milestone?.content ?? ""}
              placeholder={t.contentPlaceholder}
            />
          </div>

          <ImageUpload
            clubId={clubId}
            module="history"
            name="image_url"
            label={t.photoLabel}
            value={imageUrl}
            savedUrl={milestone?.image_url ?? null}
            onChange={setImageUrl}
            onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
            aspect="wide"
            hint={t.photoHint}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void handleCancel()}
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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = HISTORY_EXTRA[adminLocale];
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
      toast.success(result.message ?? t.deletedToast);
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
              <CardTitle>{copy.clubModule.historyTitle}</CardTitle>
              <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
                {limit !== null
                  ? `${count} / ${limit}`
                  : `${count} ${count === 1 ? t.milestoneSingular : t.milestonePlural} · ${copy.common.unlimited}`}
              </Badge>
            </div>
            <CardDescription>
              {copy.clubModule.historyDescription}
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={atOrOverLimit || pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            {copy.clubModule.addMilestoneBtn}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {overLimit ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{t.overLimitNotice(count, limit!)}</span>
          </div>
        ) : atOrOverLimit ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{t.atLimitNotice(limit!)}</span>
          </div>
        ) : null}

        {count === 0 ? (
          <AdminEmptyState
            icon={History}
            title={t.emptyTitle}
            description={t.emptyDesc}
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                disabled={atOrOverLimit || pending}
                onClick={() => setEditing("new")}
              >
                <Plus />
                {t.addFirstBtn}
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
                      title={t.moveUp}
                      aria-label={t.moveUp}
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
                      className="min-h-10 sm:min-h-8"
                      onClick={() => setEditing(m)}
                    >
                      <Pencil />
                      {copy.common.edit}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-10 text-destructive sm:size-8"
                      disabled={pending}
                      onClick={() => setDeleting(m)}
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
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteConfirmPre}{" "}
              <strong className="text-foreground">
                {deleting?.date_label} — {deleting?.title}
              </strong>
              .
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
