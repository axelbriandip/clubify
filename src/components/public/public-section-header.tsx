import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PublicSectionHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
  headingId?: string;
};

export function PublicSectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionHref,
  headingId,
}: PublicSectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-1.5 w-5 rounded-full"
            style={{ backgroundColor: "var(--club-primary)" }}
            aria-hidden="true"
          />
          <p
            className="text-xs font-bold tracking-[0.16em] uppercase"
            style={{ color: "var(--club-accent)" }}
          >
            {eyebrow}
          </p>
        </div>
        <h2
          id={headingId}
          className="font-club-display text-3xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase sm:text-4xl"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="max-w-2xl text-sm text-[var(--club-fg-muted)]">{subtitle}</p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold transition-colors hover:underline"
          style={{ color: "var(--club-accent)" }}
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
