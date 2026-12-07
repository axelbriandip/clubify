"use client";

import { useState } from "react";
import { KeyRound, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ResetPasswordForm,
  ToggleActiveButton,
  UserEditForm,
} from "@/components/superadmin/user-forms";
import type { ClubAdminProfile } from "@/lib/clubs";

export function UserRowActions({ user }: { user: ClubAdminProfile }) {
  const [mode, setMode] = useState<"edit" | "password" | null>(null);

  return (
    <div className="flex justify-end gap-1.5">
      <Button variant="outline" size="sm" onClick={() => setMode("edit")}>
        <Pencil />
        Editar
      </Button>
      <Button variant="outline" size="sm" onClick={() => setMode("password")}>
        <KeyRound />
        Contraseña
      </Button>
      <ToggleActiveButton user={user} size="sm" />

      {mode && (
        <Dialog open onOpenChange={(o) => !o && setMode(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {mode === "edit" ? "Editar usuario" : "Restablecer contraseña"}
              </DialogTitle>
              <DialogDescription>{user.email}</DialogDescription>
            </DialogHeader>
            {mode === "edit" ? (
              <UserEditForm user={user} onDone={() => setMode(null)} />
            ) : (
              <ResetPasswordForm userId={user.id} onDone={() => setMode(null)} />
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
