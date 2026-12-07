"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Power } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/superadmin/club-fields";
import { PasswordField } from "@/components/superadmin/password-field";
import {
  createClubAdmin,
  resetUserPassword,
  setUserActive,
  updateUserProfile,
} from "@/app/superadmin/actions";
import type { ClubAdminProfile } from "@/lib/clubs";

/** Edición de datos de un ADMIN_CLUB (nombre, cargo, teléfono, email). */
export function UserEditForm({
  user,
  onDone,
}: {
  user: ClubAdminProfile;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateUserProfile(user.id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Guardado.");
      onDone?.();
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" htmlFor={`fn-${user.id}`}>
          <Input id={`fn-${user.id}`} name="first_name" defaultValue={user.first_name ?? ""} />
        </Field>
        <Field label="Apellido" htmlFor={`ln-${user.id}`}>
          <Input id={`ln-${user.id}`} name="last_name" defaultValue={user.last_name ?? ""} />
        </Field>
        <Field label="Cargo" htmlFor={`jt-${user.id}`}>
          <Input id={`jt-${user.id}`} name="job_title" defaultValue={user.job_title ?? ""} />
        </Field>
        <Field label="Teléfono" htmlFor={`ph-${user.id}`}>
          <Input id={`ph-${user.id}`} name="phone" type="tel" defaultValue={user.phone ?? ""} />
        </Field>
        <Field
          label="Email *"
          htmlFor={`em-${user.id}`}
          hint="Si lo cambiás, se actualiza también el email de acceso."
          className="sm:col-span-2"
        >
          <Input
            id={`em-${user.id}`}
            name="email"
            type="email"
            required
            defaultValue={user.email ?? ""}
          />
        </Field>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}

export function ResetPasswordForm({
  userId,
  onDone,
}: {
  userId: string;
  onDone?: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [password, setPassword] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const result = await resetUserPassword(userId, password);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Contraseña restablecida.", {
        description: `Nueva contraseña: ${password}`,
        duration: 15000,
      });
      setPassword("");
      onDone?.();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Field label="Nueva contraseña" htmlFor={`pw-${userId}`}>
        <PasswordField
          id={`pw-${userId}`}
          value={password}
          onChange={setPassword}
          required
        />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <KeyRound />}
          Restablecer contraseña
        </Button>
      </div>
    </form>
  );
}

export function ToggleActiveButton({
  user,
  size = "default",
}: {
  user: Pick<ClubAdminProfile, "id" | "is_active">;
  size?: "default" | "sm";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const result = await setUserActive(user.id, !user.is_active);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Listo.");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant={user.is_active ? "destructive" : "outline"}
      size={size}
      onClick={toggle}
      disabled={pending}
    >
      {pending ? <Loader2 className="animate-spin" /> : <Power />}
      {user.is_active ? "Desactivar" : "Activar"}
    </Button>
  );
}

/** Alta del administrador cuando el club todavía no tiene uno. */
export function CreateAdminForm({ clubId }: { clubId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [password, setPassword] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createClubAdmin(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Usuario creado.", {
        description: `Contraseña temporal: ${password}`,
        duration: 15000,
      });
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email *" htmlFor="ca-email">
          <Input id="ca-email" name="email" type="email" required autoComplete="off" />
        </Field>
        <Field label="Contraseña temporal *" htmlFor="ca-password">
          <PasswordField id="ca-password" value={password} onChange={setPassword} required />
        </Field>
        <Field label="Nombre" htmlFor="ca-fn">
          <Input id="ca-fn" name="first_name" />
        </Field>
        <Field label="Apellido" htmlFor="ca-ln">
          <Input id="ca-ln" name="last_name" />
        </Field>
        <Field label="Cargo" htmlFor="ca-jt">
          <Input id="ca-jt" name="job_title" />
        </Field>
        <Field label="Teléfono" htmlFor="ca-ph">
          <Input id="ca-ph" name="phone" type="tel" />
        </Field>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Crear administrador
        </Button>
      </div>
    </form>
  );
}
