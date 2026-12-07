import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";

type PublicEmptyStateProps = {
  icon: LucideIcon;
  title?: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  locale?: AppLocale;
};

export function PublicEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  locale = DEFAULT_LOCALE,
}: PublicEmptyStateProps) {
  const resolvedTitle =
    title ?? getPublicClubCopy(locale).common.emptyDefaultTitle;
  return (
    <div className="rounded-2xl border border-dashed border-[var(--club-border)] bg-[var(--club-surface)] px-6 py-12 text-center shadow-xs">
      <div
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl"
        style={{
          backgroundColor: "var(--club-soft-active)",
          color: "var(--club-accent)",
        }}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="font-club-display mt-4 text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
        {resolvedTitle}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--club-fg-muted)]">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold shadow-xs transition-opacity hover:opacity-90"
          style={{
            backgroundColor: "var(--club-primary)",
            color: "var(--club-primary-fg)",
          }}
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
