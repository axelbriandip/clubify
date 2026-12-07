"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, type LoginState } from "./actions";

export function LoginForm({
  next,
  initialError,
}: {
  next?: string;
  initialError?: string;
}) {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    login,
    undefined
  );
  const [showPassword, setShowPassword] = useState(false);
  const error = state?.error ?? initialError;

  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      {error && (
        <Alert
          variant="destructive"
          className="border-red-200 bg-red-50 text-red-800"
        >
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-slate-800">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tu@club.com"
          className="min-h-11 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-slate-800">
          Contraseña
        </Label>
        <div className="flex gap-2">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="min-h-11 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
            required
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 shrink-0 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </Button>
        </div>
      </div>

      <Button
        type="submit"
        className="min-h-11 w-full bg-slate-950 text-sm font-semibold text-white hover:bg-slate-800"
        disabled={pending}
      >
        {pending && <Loader2 className="animate-spin" />}
        {pending ? "Ingresando..." : "Ingresar"}
      </Button>
    </form>
  );
}
