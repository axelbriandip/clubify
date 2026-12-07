"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOwnProfile } from "@/app/admin/club/[clubId]/actions";
import type { ClubAdminProfile } from "@/lib/clubs";

export function UserProfileForm({
  clubId,
  profile,
}: {
  clubId: string;
  profile: ClubAdminProfile;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateOwnProfile(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Datos actualizados.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="up-email">Email</Label>
          <Input
            id="up-email"
            value={profile.email ?? ""}
            disabled
            readOnly
            className="bg-muted/60"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-role">Rol</Label>
          <Input
            id="up-role"
            value={
              profile.role === "SUPERADMIN"
                ? "SuperAdmin Clubify"
                : "Administrador del Club"
            }
            disabled
            readOnly
            className="bg-muted/60"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-first-name">Nombre</Label>
          <Input
            id="up-first-name"
            name="first_name"
            defaultValue={profile.first_name ?? ""}
            placeholder="Tu nombre"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-last-name">Apellido</Label>
          <Input
            id="up-last-name"
            name="last_name"
            defaultValue={profile.last_name ?? ""}
            placeholder="Tu apellido"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-job-title">Cargo en el club</Label>
          <Input
            id="up-job-title"
            name="job_title"
            defaultValue={profile.job_title ?? ""}
            placeholder="Ej: Presidente, CM, Secretario"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-phone">Teléfono (WhatsApp)</Label>
          <Input
            id="up-phone"
            name="phone"
            type="tel"
            defaultValue={profile.phone ?? ""}
            placeholder="+54 9 11 …"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Guardar datos
        </Button>
      </div>
    </form>
  );
}
