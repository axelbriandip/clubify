"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/admin-club/image-upload";
import {
  createClubRival,
  deleteClubRival,
  updateClubRival,
} from "@/app/admin/club/[clubId]/actions";
import type { ClubRival } from "@/lib/clubs";
import { createClient } from "@/lib/supabase/client";
import { removeManagedAssets } from "@/lib/storage";

function RivalAvatar({ rival }: { rival: Pick<ClubRival, "name" | "logo_url"> }) {
  if (rival.logo_url) {
    return (
      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1 dark:border-slate-300/60 dark:bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={rival.logo_url}
          alt={rival.name}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }
  const initials = rival.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-xs font-semibold text-muted-foreground">
      {initials || "RV"}
    </div>
  );
}

export function RivalsDialog({
  clubId,
  rivals,
  open,
  onOpenChange,
}: {
  clubId: string;
  rivals: ClubRival[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<ClubRival | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const sessionUploadsRef = useRef<string[]>([]);

  async function discardSessionUploads() {
    if (sessionUploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        sessionUploadsRef.current,
        clubId,
        "rivals"
      );
      sessionUploadsRef.current = [];
    }
  }

  function startCreate() {
    void discardSessionUploads();
    setEditing(null);
    setName("");
    setLogoUrl(null);
    setFormOpen(true);
  }

  function startEdit(rival: ClubRival) {
    void discardSessionUploads();
    setEditing(rival);
    setName(rival.name);
    setLogoUrl(rival.logo_url);
    setFormOpen(true);
  }

  async function cancelForm() {
    await discardSessionUploads();
    setEditing(null);
    setFormOpen(false);
  }

  async function handleDialogClose(nextOpen: boolean) {
    if (!nextOpen) {
      await discardSessionUploads();
      setEditing(null);
      setFormOpen(false);
    }
    onOpenChange(nextOpen);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = editing
        ? await updateClubRival(clubId, editing.id, formData)
        : await createClubRival(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      sessionUploadsRef.current = [];
      toast.success(result.message ?? "Rival guardado.");
      setEditing(null);
      setFormOpen(false);
      router.refresh();
    });
  }

  function onDelete(rival: ClubRival) {
    startTransition(async () => {
      const result = await deleteClubRival(clubId, rival.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Club rival eliminado.");
      if (editing?.id === rival.id) {
        setEditing(null);
        setFormOpen(false);
      }
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(o) => void handleDialogClose(o)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Clubes rivales</DialogTitle>
          <DialogDescription>
            Cargá los clubes contra los que jugás para reutilizarlos en los
            bloques de partidos. Si editás un rival, se actualiza en los partidos
            asignados.
          </DialogDescription>
        </DialogHeader>

        {formOpen ? (
          <form
            key={editing?.id ?? "new-rival"}
            onSubmit={onSubmit}
            className="space-y-4 rounded-xl border bg-muted/20 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">
                {editing ? `Editar "${editing.name}"` : "Nuevo club rival"}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => void cancelForm()}
                aria-label="Cancelar"
              >
                <X />
              </Button>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rv-name">Nombre del club *</Label>
              <Input
                id="rv-name"
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Atlético Frías"
              />
            </div>

            <ImageUpload
              clubId={clubId}
              module="rivals"
              name="logo_url"
              label="Escudo (opcional)"
              value={logoUrl}
              savedUrl={editing?.logo_url ?? null}
              onChange={setLogoUrl}
              onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
              previewTone="light"
              hint="PNG con fondo transparente recomendado (hasta 5 MB)."
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => void cancelForm()}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {editing ? "Guardar cambios" : "Agregar rival"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={startCreate}>
              <Plus />
              Agregar club rival
            </Button>
          </div>
        )}

        <div className="divide-y rounded-xl border">
          {rivals.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Todavía no cargaste clubes rivales.
            </p>
          ) : (
            rivals.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <RivalAvatar rival={r} />
                  <span className="truncate text-sm font-medium">{r.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="size-10 sm:size-8"
                    disabled={pending}
                    onClick={() => startEdit(r)}
                    title="Editar rival"
                    aria-label={`Editar ${r.name}`}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="size-10 text-destructive sm:size-8"
                    disabled={pending}
                    onClick={() => onDelete(r)}
                    title="Eliminar rival"
                    aria-label={`Eliminar ${r.name}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
