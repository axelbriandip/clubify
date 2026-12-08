"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeOwnPassword } from "@/app/admin/club/[clubId]/actions";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { AppLocale } from "@/lib/i18n/types";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";

const PASSWORD_TEXT: Record<
  AppLocale,
  {
    minLengthError: (min: number) => string;
    mismatchError: string;
    savedToast: string;
    newLabel: string;
    minPlaceholder: (min: number) => string;
    hideAria: string;
    showAria: string;
    confirmLabel: string;
    confirmPlaceholder: string;
    submitBtn: string;
  }
> = {
  "es-AR": {
    minLengthError: (min) =>
      `La contraseña debe tener al menos ${min} caracteres.`,
    mismatchError: "Las contraseñas no coinciden.",
    savedToast: "Contraseña actualizada.",
    newLabel: "Nueva contraseña *",
    minPlaceholder: (min) => `Mínimo ${min} caracteres`,
    hideAria: "Ocultar contraseña",
    showAria: "Mostrar contraseña",
    confirmLabel: "Confirmar nueva contraseña *",
    confirmPlaceholder: "Repetí la nueva contraseña",
    submitBtn: "Actualizar contraseña",
  },
  "es-ES": {
    minLengthError: (min) =>
      `La contraseña debe tener al menos ${min} caracteres.`,
    mismatchError: "Las contraseñas no coinciden.",
    savedToast: "Contraseña actualizada.",
    newLabel: "Nueva contraseña *",
    minPlaceholder: (min) => `Mínimo ${min} caracteres`,
    hideAria: "Ocultar contraseña",
    showAria: "Mostrar contraseña",
    confirmLabel: "Confirmar nueva contraseña *",
    confirmPlaceholder: "Repite la nueva contraseña",
    submitBtn: "Actualizar contraseña",
  },
  en: {
    minLengthError: (min) =>
      `Password must be at least ${min} characters long.`,
    mismatchError: "Passwords do not match.",
    savedToast: "Password updated.",
    newLabel: "New password *",
    minPlaceholder: (min) => `Minimum ${min} characters`,
    hideAria: "Hide password",
    showAria: "Show password",
    confirmLabel: "Confirm new password *",
    confirmPlaceholder: "Repeat new password",
    submitBtn: "Update password",
  },
};

export function ChangePasswordForm({ clubId }: { clubId: string }) {
  const adminLocale = useAdminClubLocale();
  const t = PASSWORD_TEXT[adminLocale];
  const [pending, startTransition] = useTransition();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      toast.error(t.minLengthError(MIN_PASSWORD_LENGTH));
      return;
    }
    if (password !== confirm) {
      toast.error(t.mismatchError);
      return;
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await changeOwnPassword(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.savedToast);
      setPassword("");
      setConfirm("");
      setShowPassword(false);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cp-password">{t.newLabel}</Label>
          <div className="flex gap-2">
            <Input
              id="cp-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.minPlaceholder(MIN_PASSWORD_LENGTH)}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t.hideAria : t.showAria}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cp-confirm">{t.confirmLabel}</Label>
          <Input
            id="cp-confirm"
            name="confirm_password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={t.confirmPlaceholder}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <KeyRound />}
          {t.submitBtn}
        </Button>
      </div>
    </form>
  );
}
