import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ShareTrigger } from "@/components/public/share-trigger";
import type { SquadMember } from "@/lib/clubs";
import { calculateAge } from "@/lib/format";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import {
  buildMemberWhatsAppMessage,
  formatSquadRoleForMember,
} from "@/lib/public-helpers";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";
import { cn } from "@/lib/utils";

type SquadMemberCardProps = {
  member: SquadMember;
  slug: string;
  clubId?: string;
  clubName?: string;
  disciplineId?: string | null;
  categoryId?: string | null;
  isPro: boolean;
  fixedWidth?: boolean;
  locale?: AppLocale;
  timezone?: string;
};

function getMemberInitials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "CL";
}

export function SquadMemberCard({
  member,
  slug,
  clubId,
  clubName = "",
  disciplineId,
  categoryId,
  isPro,
  fixedWidth = false,
  locale = DEFAULT_LOCALE,
  timezone = DEFAULT_TIME_ZONE,
}: SquadMemberCardProps) {
  const copy = getPublicClubCopy(locale).squads;
  const age = calculateAge(member.birth_date, timezone);
  const showJersey =
    member.member_type === "PLAYER" && member.jersey_number !== null;

  const params = new URLSearchParams();
  if (disciplineId) params.set("discipline", disciplineId);
  if (categoryId) params.set("category", categoryId);
  const qs = params.toString();
  const detailHref = qs
    ? `/${slug}/planteles/${member.id}?${qs}`
    : `/${slug}/planteles/${member.id}`;
  const sharePath = isPro
    ? detailHref
    : `${qs ? `/${slug}/planteles?${qs}` : `/${slug}/planteles`}#jugador-${member.id}`;
  const fullName = `${member.first_name} ${member.last_name}`.trim();
  const formattedRole = member.position_or_role
    ? formatSquadRoleForMember(member.position_or_role, member.gender)
    : null;

  const cardInner = (
    <article
      id={fixedWidth ? undefined : `jugador-${member.id}`}
      className={cn(
        "flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] shadow-xs",
        fixedWidth && "w-56 shrink-0 sm:w-60",
        isPro &&
          "club-card-hover transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-md"
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[var(--club-surface-alt)]">
        {member.photo_url ? (
          <img
            src={member.photo_url}
            alt={`${member.first_name} ${member.last_name}`}
            className={cn(
              "h-full w-full object-cover",
              isPro &&
                "transition-transform duration-300 group-hover:scale-105"
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--club-surface-alt)] text-3xl font-bold text-[var(--club-fg-subtle)]">
            {getMemberInitials(member.first_name, member.last_name)}
          </div>
        )}

        {/* Degradado inferior sutil (teñido con color del club en hover en PRO) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent transition-opacity duration-300" />
        {isPro && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-0 transition-opacity duration-300 group-hover:opacity-45"
            style={{
              background:
                "linear-gradient(to top, var(--club-primary), transparent)",
            }}
            aria-hidden="true"
          />
        )}

        {showJersey && (
          <>
            <span
              className="font-club-display pointer-events-none absolute right-2.5 bottom-1 text-5xl leading-none font-extrabold text-white/20 select-none tabular-nums"
              aria-hidden="true"
            >
              {member.jersey_number}
            </span>

            <span
              className="font-club-display absolute top-3 left-3 flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-lg leading-none font-extrabold shadow-sm tabular-nums"
              style={{
                backgroundColor: "var(--club-primary)",
                color: "var(--club-primary-fg)",
              }}
            >
              {member.jersey_number}
            </span>
          </>
        )}

        <div className="absolute top-2.5 right-2.5 z-10">
          <ShareTrigger
            pathWithHash={sharePath}
            shareTitle={`${fullName}${clubName ? ` | ${clubName}` : ""}`}
            locale={locale}
            clubId={clubId}
            analyticsSection="planteles"
            timeZone={timezone}
            buttonClassName="h-8 w-8 border-white/25 bg-slate-950/65 text-white backdrop-blur-xs hover:bg-slate-950/85 hover:text-white"
            buildWhatsAppText={(url) =>
              buildMemberWhatsAppMessage({
                clubName: clubName || slug,
                fullName,
                role: formattedRole,
                jerseyNumber: showJersey ? member.jersey_number : null,
                url,
              })
            }
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1">
          <p className="truncate text-xs font-medium text-[var(--club-fg-muted)]">
            {member.first_name}
          </p>
          <p className="font-club-display truncate text-xl leading-tight font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
            {member.last_name}
          </p>
          {member.position_or_role && (
            <span
              className="mt-1.5 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--club-soft-active)",
                color: "var(--club-accent)",
              }}
            >
              {formatSquadRoleForMember(member.position_or_role, member.gender)}
            </span>
          )}
        </div>

        {(age !== null || isPro) && (
          <div className="mt-3 flex items-center justify-between border-t border-[var(--club-border-subtle)] pt-2.5 text-xs text-[var(--club-fg-muted)]">
            <span>{age !== null ? `${age} ${copy.yearsOld}` : ""}</span>
            {isPro && (
              <span
                className="inline-flex items-center gap-1 font-semibold group-hover:underline"
                style={{ color: "var(--club-accent)" }}
              >
                <span>{copy.viewProfile}</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );

  if (isPro) {
    return (
      <Link
        href={detailHref}
        className="group block shrink-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
      >
        {cardInner}
      </Link>
    );
  }

  // En Plan BASICO: tarjeta estrictamente no clickeable y sin hover/cursor interactivo
  return <div className="shrink-0">{cardInner}</div>;
}
