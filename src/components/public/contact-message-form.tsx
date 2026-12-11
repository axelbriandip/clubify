"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";

type ContactMessageFormProps = {
  clubId: string;
  email: string | null;
  locale?: AppLocale;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactMessageForm({
  clubId,
  email,
  locale = DEFAULT_LOCALE,
}: ContactMessageFormProps) {
  const copy = getPublicClubCopy(locale).clubPages.form;
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  const hasEmail = Boolean(email && email.trim());

  if (!hasEmail) {
    return (
      <div className="flex h-full flex-col justify-center rounded-2xl border border-dashed border-[var(--club-border)] bg-[var(--club-surface)] p-6 text-center shadow-xs sm:p-7">
        <div
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl"
          style={{
            backgroundColor: "var(--club-soft-active)",
            color: "var(--club-accent)",
          }}
        >
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-club-display mt-4 text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
          {copy.disabledTitle}
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-[var(--club-fg-muted)]">
          {copy.disabledDescription}
        </p>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 text-center shadow-xs sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-club-display mt-4 text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
          {copy.successTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--club-fg-muted)]">
          {copy.successDescription}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6 rounded-xl"
          onClick={() => {
            setSent(false);
            startedAtRef.current = Date.now();
          }}
        >
          {copy.sendAnotherButton}
        </Button>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || !cleanEmail || cleanMessage.length < 10) {
      setError(copy.validationError);
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setError(copy.invalidEmailError);
      return;
    }

    setError(null);
    setPending(true);

    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clubId,
          name: cleanName,
          email: cleanEmail,
          subject: subject.trim(),
          message: cleanMessage,
          website,
          startedAt: startedAtRef.current,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setError(payload.error || copy.sendError);
        return;
      }

      setName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      setSent(true);
    } catch {
      setError(copy.sendError);
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs sm:p-7"
      noValidate
    >
      <div>
        <h2 className="font-club-display text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-[var(--club-fg-muted)]">{copy.subtitle}</p>
      </div>

      {/* Campo honeypot oculto contra bots */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="mt-5 flex flex-1 flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="contact-name">{copy.nameLabel}</Label>
            <Input
              id="contact-name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={copy.namePlaceholder}
              disabled={pending}
              className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/50 text-[var(--club-fg)] placeholder:text-[var(--club-fg-subtle)]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-email">{copy.emailLabel}</Label>
            <Input
              id="contact-email"
              type="email"
              required
              maxLength={160}
              autoComplete="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder={copy.emailPlaceholder}
              disabled={pending}
              className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/50 text-[var(--club-fg)] placeholder:text-[var(--club-fg-subtle)]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-subject">{copy.subjectLabel}</Label>
          <Input
            id="contact-subject"
            maxLength={150}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={copy.subjectPlaceholder}
            disabled={pending}
            className="border-[var(--club-border)] bg-[var(--club-surface-alt)]/50 text-[var(--club-fg)] placeholder:text-[var(--club-fg-subtle)]"
          />
        </div>

        <div className="flex flex-1 flex-col space-y-1.5">
          <Label htmlFor="contact-message">{copy.messageLabel}</Label>
          <Textarea
            id="contact-message"
            required
            maxLength={3000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={copy.messagePlaceholder}
            disabled={pending}
            className="min-h-[160px] flex-1 resize-none overflow-y-auto border-[var(--club-border)] bg-[var(--club-surface-alt)]/50 text-[var(--club-fg)] placeholder:text-[var(--club-fg-subtle)]"
          />
        </div>

        {error && (
          <p className="text-sm font-medium text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}

        <div className="pt-1">
          <Button
            type="submit"
            disabled={pending}
            className="min-h-11 gap-2 rounded-xl font-semibold transition-transform hover:scale-[1.01] sm:min-h-10"
            style={{
              backgroundColor: "var(--club-primary)",
              color: "var(--club-primary-fg)",
            }}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            {pending ? copy.sendingButton : copy.submitButton}
          </Button>
        </div>
      </div>
    </form>
  );
}
