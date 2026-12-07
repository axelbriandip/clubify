"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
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
import { ImageUpload } from "@/components/admin-club/image-upload";
import {
  createAuthority,
  deleteAuthority,
  moveAuthority,
  updateAuthority,
} from "@/app/admin/club/[clubId]/phase4-actions";
import type { ClubAuthority } from "@/lib/clubs";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

function AuthorityAvatar({
  authority,
}: {
  authority: Pick<ClubAuthority, "first_name" | "last_name" | "photo_url">;
}) {
  if (authority.photo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={authority.photo_url}
        alt={`${authority.first_name} ${authority.last_name}`}
        className="size-12 shrink-0 rounded-full border object-cover"
      />
    );
  }
  const initials = `${authority.first_name[0] ?? ""}${authority.last_name[0] ?? ""}`.toUpperCase();
  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-semibold text-muted-foreground">
      {initials || "AU"}
    </div>
  );
}

function AuthorityDialog({
  clubId,
  authority,
  open,
  onOpenChange,
}: {
  clubId: string;
  authority: ClubAuthority | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [photoUrl, setPhotoUrl] = useState<string | null>(
    authority?.photo_url ?? null
  );
  const sessionUploadsRef = useRef<string[]>([]);

  async function handleCancel() {
    if (sessionUploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        sessionUploadsRef.current,
        clubId,
        "authorities"
      );
      sessionUploadsRef.current = [];
    }
    onOpenChange(false);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = authority
        ? await updateAuthority(clubId, authority.id, formData)
        : await createAuthority(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      sessionUploadsRef.current = [];
      toast.success(result.message ?? "Autoridad guardada.");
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {authority ? "Editar autoridad" : "Nueva autoridad"}
          </DialogTitle>
          <DialogDescription>
            Integrante de la comisión directiva o conducción del club.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="au-first">Nombre *</Label>
              <Input
                id="au-first"
                name="first_name"
                required
                defaultValue={authority?.first_name ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="au-last">Apellido *</Label>
              <Input
                id="au-last"
                name="last_name"
                required
                defaultValue={authority?.last_name ?? ""}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="au-role">Cargo</Label>
            <Input
              id="au-role"
              name="role"
              defaultValue={authority?.role ?? ""}
              placeholder="Ej: Presidente/a, Secretario/a, Tesorero/a"
            />
          </div>

          <ImageUpload
            clubId={clubId}
            module="authorities"
            name="photo_url"
            label="Foto (opcional, formato 1:1)"
            value={photoUrl}
            savedUrl={authority?.photo_url ?? null}
            onChange={setPhotoUrl}
            onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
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
              {authority ? "Guardar cambios" : "Agregar autoridad"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AuthoritiesManager({
  clubId,
  authorities,
}: {
  clubId: string;
  authorities: ClubAuthority[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<ClubAuthority | "new" | null>(null);
  const [deleting, setDeleting] = useState<ClubAuthority | null>(null);
  const [pending, startTransition] = useTransition();

  function onMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const result = await moveAuthority(clubId, id, direction);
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
      const result = await deleteAuthority(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Autoridad eliminada.");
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
              <CardTitle>Autoridades</CardTitle>
              <Badge variant="secondary">{authorities.length}</Badge>
            </div>
            <CardDescription>
              Listado ordenado de dirigentes y referentes institucionales.
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            Agregar autoridad
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {authorities.length === 0 ? (
          <AdminEmptyState
            icon={Users}
            title="Todavía no cargaste autoridades"
            description="Sumá a los integrantes de la comisión directiva o conducción del club."
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                onClick={() => setEditing("new")}
              >
                <Plus />
                Agregar primera autoridad
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {authorities.map((a, idx) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <AuthorityAvatar authority={a} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="shrink-0">
                        #{idx + 1}
                      </Badge>
                      <p className="truncate font-semibold text-foreground">
                        {a.first_name} {a.last_name}
                      </p>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.role || "Sin cargo especificado"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-border/60 pt-3">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === 0 || pending}
                      onClick={() => onMove(a.id, "up")}
                      title="Mover antes"
                      aria-label="Mover autoridad antes"
                    >
                      <ArrowLeft />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === authorities.length - 1 || pending}
                      onClick={() => onMove(a.id, "down")}
                      title="Mover después"
                      aria-label="Mover autoridad después"
                    >
                      <ArrowRight />
                    </Button>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-10 sm:min-h-8"
                      onClick={() => setEditing(a)}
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
                      onClick={() => setDeleting(a)}
                      title="Eliminar"
                      aria-label="Eliminar autoridad"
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
        <AuthorityDialog
          key={editing === "new" ? "new" : editing.id}
          clubId={clubId}
          authority={editing === "new" ? null : editing}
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
            <AlertDialogTitle>¿Eliminar autoridad?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quitará a{" "}
              <strong className="text-foreground">
                {deleting?.first_name} {deleting?.last_name}
              </strong>{" "}
              de la sección Quiénes Somos.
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
