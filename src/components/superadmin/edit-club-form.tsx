"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ClubFields } from "@/components/superadmin/club-fields";
import { updateClub } from "@/app/superadmin/actions";
import type { Club } from "@/lib/clubs";

export function EditClubForm({ club }: { club: Club }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateClub(club.id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      // Aviso destacado si se limpió el dominio propio al pasar a Básico.
      if (result.message?.includes("dominio propio")) {
        toast.warning(result.message, { duration: 10000 });
      } else {
        toast.success(result.message ?? "Guardado.");
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <ClubFields club={club} />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
