"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";

type ContactMessageFormProps = {
  clubName: string;
  email: string | null;
  locale?: AppLocale;
};

export function ContactMessageForm({
  clubName,
  email,
  locale = DEFAULT_LOCALE,
}: ContactMessageFormProps) {
  const copy = getPublicClubCopy(locale).clubPages.form;
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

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

  function handleMailto(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setError(copy.validationError);
      return;
    }
    setError(null);

    const bodyParts = [
      `${copy.mailGreetingPrefix} ${clubName}, ${copy.mailGreetingMiddle} ${name.trim()}.`,
    ];
    if (subject.trim()) bodyParts.push(`${copy.mailSubjectLabel} ${subject.trim()}`);
    bodyParts.push("", message.trim());

    const mailSubject =
      subject.trim() || `${copy.mailDefaultSubjectPrefix} ${name.trim()}`;
    const mailtoUrl = `mailto:${encodeURIComponent(email!.trim())}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(bodyParts.join("\n"))}`;
    window.location.href = mailtoUrl;
  }

  return (
    <form
      onSubmit={handleMailto}
      className="flex h-full flex-col rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs sm:p-7"
    >
      <div>
        <h2 className="font-club-display text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-[var(--club-fg-muted)]">{copy.subtitle}</p>
      </div>

      <div className="mt-5 flex flex-1 flex-col gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">{copy.nameLabel}</Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={copy.namePlaceholder}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-subject">{copy.subjectLabel}</Label>
          <Input
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={copy.subjectPlaceholder}
          />
        </div>

        <div className="flex flex-1 flex-col space-y-1.5">
          <Label htmlFor="contact-message">{copy.messageLabel}</Label>
          <Textarea
            id="contact-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={copy.messagePlaceholder}
            className="min-h-[160px] flex-1 resize-none overflow-y-auto"
          />
        </div>

        {error && (
          <p className="text-sm font-medium text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="pt-1">
          <Button
            type="submit"
            className="gap-2 rounded-xl font-semibold transition-transform hover:scale-[1.01]"
            style={{
              backgroundColor: "var(--club-primary)",
              color: "var(--club-primary-fg)",
            }}
          >
            <Mail className="h-4 w-4" />
            {copy.submitButton}
          </Button>
        </div>
      </div>
    </form>
  );
}
