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
import { NativeSelect } from "@/components/ui/native-select";
import { ImageUpload } from "@/components/admin-club/image-upload";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  createAuthority,
  deleteAuthority,
  moveAuthority,
  updateAuthority,
} from "@/app/admin/club/[clubId]/phase4-actions";
import type { ClubAuthority } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import { formatAuthorityName, formatAuthorityRole } from "@/lib/public-helpers";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const AUTH_EXTRA: Record<
  AppLocale,
  {
    savedToast: string;
    deletedToast: string;
    editTitle: string;
    newTitle: string;
    dialogDesc: string;
    firstNameLabel: string;
    lastNameLabel: string;
    roleLabel: string;
    rolePlaceholder: string;
    photoLabel: string;
    photoHint: string;
    emptyTitle: string;
    emptyDesc: string;
    addFirstBtn: string;
    noRole: string;
    moveUp: string;
    moveDown: string;
    deleteTitle: string;
    deleteConfirmPre: string;
    deleteConfirmPost: string;
    genderLabel: string;
    genderM: string;
    genderF: string;
    genderN: string;
  }
> = {
  "es-AR": {
    savedToast: "Autoridad guardada.",
    deletedToast: "Autoridad eliminada.",
    editTitle: "Editar autoridad",
    newTitle: "Nueva autoridad",
    dialogDesc: "Integrante de la comisión directiva o conducción del club.",
    firstNameLabel: "Nombre *",
    lastNameLabel: "Apellido *",
    roleLabel: "Cargo",
    rolePlaceholder: "Ej: Presidente/a, Secretario/a, Tesorero/a",
    photoLabel: "Foto (opcional, formato 1:1)",
    photoHint: "PNG, JPG o WEBP hasta 5 MB.",
    emptyTitle: "Todavía no cargaste autoridades",
    emptyDesc:
      "Sumá a los integrantes de la comisión directiva o conducción del club.",
    addFirstBtn: "Agregar primera autoridad",
    noRole: "Sin cargo especificado",
    moveUp: "Mover antes",
    moveDown: "Mover después",
    deleteTitle: "¿Eliminar autoridad?",
    deleteConfirmPre: "Se quitará a",
    deleteConfirmPost: "de la sección Quiénes Somos.",
    genderLabel: "Género (para adaptar el cargo)",
    genderM: "Masculino (ej. Presidente)",
    genderF: "Femenino (ej. Presidenta)",
    genderN: "Neutro (ej. Presidente/a)",
  },
  "es-ES": {
    savedToast: "Autoridad guardada.",
    deletedToast: "Autoridad eliminada.",
    editTitle: "Editar autoridad",
    newTitle: "Nueva autoridad",
    dialogDesc: "Integrante de la junta directiva o dirección del club.",
    firstNameLabel: "Nombre *",
    lastNameLabel: "Apellidos *",
    roleLabel: "Cargo",
    rolePlaceholder: "Ej: Presidente/a, Secretario/a, Tesorero/a",
    photoLabel: "Foto (opcional, formato 1:1)",
    photoHint: "PNG, JPG o WEBP hasta 5 MB.",
    emptyTitle: "Todavía no has añadido autoridades",
    emptyDesc:
      "Añade a los integrantes de la junta directiva o dirección del club.",
    addFirstBtn: "Añadir primera autoridad",
    noRole: "Sin cargo especificado",
    moveUp: "Mover antes",
    moveDown: "Mover después",
    deleteTitle: "¿Eliminar autoridad?",
    deleteConfirmPre: "Se quitará a",
    deleteConfirmPost: "de la sección Quiénes Somos.",
    genderLabel: "Género (para adaptar el cargo)",
    genderM: "Masculino (ej. Presidente)",
    genderF: "Femenino (ej. Presidenta)",
    genderN: "Neutro (ej. Presidente/a)",
  },
  en: {
    savedToast: "Authority saved.",
    deletedToast: "Authority deleted.",
    editTitle: "Edit authority",
    newTitle: "New authority",
    dialogDesc: "Member of the club's board of directors or leadership.",
    firstNameLabel: "First name *",
    lastNameLabel: "Last name *",
    roleLabel: "Role / Title",
    rolePlaceholder: "e.g. President, Secretary, Treasurer",
    photoLabel: "Photo (optional, 1:1 ratio)",
    photoHint: "PNG, JPG, or WEBP up to 5 MB.",
    emptyTitle: "No authorities added yet",
    emptyDesc: "Add members of the club's board or leadership team.",
    addFirstBtn: "Add first authority",
    noRole: "No role specified",
    moveUp: "Move up",
    moveDown: "Move down",
    deleteTitle: "Delete authority?",
    deleteConfirmPre: "This will remove",
    deleteConfirmPost: "from the About Us section.",
    genderLabel: "Gender (for role inflection)",
    genderM: "Male",
    genderF: "Female",
    genderN: "Neutral",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = AUTH_EXTRA[adminLocale];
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{authority ? t.editTitle : t.newTitle}</DialogTitle>
          <DialogDescription>{t.dialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="au-first">{t.firstNameLabel}</Label>
              <Input
                id="au-first"
                name="first_name"
                required
                defaultValue={authority?.first_name ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="au-last">{t.lastNameLabel}</Label>
              <Input
                id="au-last"
                name="last_name"
                required
                defaultValue={authority?.last_name ?? ""}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="au-role">{t.roleLabel}</Label>
              <Input
                id="au-role"
                name="role"
                defaultValue={authority?.role ?? ""}
                placeholder={t.rolePlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="au-gender">{t.genderLabel}</Label>
              <NativeSelect
                id="au-gender"
                name="gender"
                defaultValue={authority?.gender ?? "M"}
              >
                <option value="M">{t.genderM}</option>
                <option value="F">{t.genderF}</option>
                <option value="N">{t.genderN}</option>
              </NativeSelect>
            </div>
          </div>

          <ImageUpload
            clubId={clubId}
            module="authorities"
            name="photo_url"
            label={t.photoLabel}
            value={photoUrl}
            savedUrl={authority?.photo_url ?? null}
            onChange={setPhotoUrl}
            onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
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

export function AuthoritiesManager({
  clubId,
  authorities,
}: {
  clubId: string;
  authorities: ClubAuthority[];
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = AUTH_EXTRA[adminLocale];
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
            <div className="flex items-center gap-2">
              <CardTitle>{copy.clubModule.authoritiesTitle}</CardTitle>
              <Badge variant="secondary">{authorities.length}</Badge>
            </div>
            <CardDescription>
              {copy.clubModule.authoritiesDescription}
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            {copy.clubModule.addAuthorityBtn}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {authorities.length === 0 ? (
          <AdminEmptyState
            icon={Users}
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
                        {formatAuthorityName(a.first_name, a.last_name)}
                      </p>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatAuthorityRole(a.role, a.gender) || t.noRole}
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
                      title={t.moveUp}
                      aria-label={t.moveUp}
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
                      title={t.moveDown}
                      aria-label={t.moveDown}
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
                      {copy.common.edit}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-10 text-destructive sm:size-8"
                      disabled={pending}
                      onClick={() => setDeleting(a)}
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
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteConfirmPre}{" "}
              <strong className="text-foreground">
                {deleting?.first_name} {deleting?.last_name}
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
