"use client";

import { useActionState, useRef, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getLoginCopy, type AppLocale } from "@/lib/i18n";
import { login, type LoginState } from "./actions";

export function LoginForm({
  next,
  initialError,
  locale,
}: {
  next?: string;
  initialError?: string;
  locale: AppLocale;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const [state, action, pending] = useActionState<LoginState, FormData>(
    async (prev, formData) => {
      const result = await login(prev, formData);
      if (result?.error) {
        setPassword("");
        window.setTimeout(() => {
          passwordInputRef.current?.focus();
        }, 0);
      }
      return result;
    },
    undefined
  );
  const [showPassword, setShowPassword] = useState(false);
  const copy = getLoginCopy(locale);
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
        <Label htmlFor="email" className="text-[var(--plat-fg)]">
          {copy.emailLabel}
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={copy.emailPlaceholder}
          className="min-h-11 border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg)] placeholder:text-[var(--plat-fg-subtle)] focus-visible:border-[var(--plat-accent)] focus-visible:ring-[var(--plat-accent-border)]"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-[var(--plat-fg)]">
          {copy.passwordLabel}
        </Label>
        <div className="flex gap-2">
          <Input
            ref={passwordInputRef}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-11 border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg)] placeholder:text-[var(--plat-fg-subtle)] focus-visible:border-[var(--plat-accent)] focus-visible:ring-[var(--plat-accent-border)]"
            required
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 shrink-0 border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg-muted)] hover:bg-[var(--plat-surface-alt)]"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? copy.hidePassword : copy.showPassword}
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
        className="min-h-11 w-full bg-[var(--plat-accent)] text-sm font-semibold text-[var(--plat-accent-fg)] hover:bg-[var(--plat-accent-hover)]"
        disabled={pending}
      >
        {pending && <Loader2 className="animate-spin" />}
        {pending ? copy.submitPending : copy.submitIdle}
      </Button>
    </form>
  );
}
