import { Calendar, Shield } from "lucide-react";
import { ShareTrigger } from "@/components/public/share-trigger";
import type { MatchSlot } from "@/lib/clubs";
import { formatClubDateTime, toClubDateTimeLocal } from "@/lib/format";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import { buildMatchWhatsAppMessage } from "@/lib/public-helpers";
import { DEFAULT_TIME_ZONE, getTimeZoneShortLabel } from "@/lib/timezones";

type MatchCardProps = {
  match: MatchSlot;
  slug?: string;
  clubId?: string;
  clubName?: string;
  locale?: AppLocale;
  timezone?: string;
};

function TeamCrest({
  name,
  logoUrl,
  tbdLabel,
}: {
  name: string | null;
  logoUrl: string | null;
  tbdLabel: string;
}) {
  const label = name?.trim() || tbdLabel;

  return (
    <div className="flex flex-1 flex-col items-center gap-2 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] p-2 transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={label}
            className="h-full w-full object-contain"
          />
        ) : (
          <Shield className="h-7 w-7 text-[var(--club-fg-subtle)]" aria-hidden="true" />
        )}
      </div>
      <span className="line-clamp-2 min-h-[2.25rem] text-xs leading-tight font-semibold text-[var(--club-fg)] sm:text-sm">
        {label}
      </span>
    </div>
  );
}

export function MatchCard({
  match,
  slug,
  clubId,
  clubName,
  locale = DEFAULT_LOCALE,
  timezone = DEFAULT_TIME_ZONE,
}: MatchCardProps) {
  const copy = getPublicClubCopy(locale).match;
  const isResult = match.match_type === "RESULTADO";
  const hasGoals =
    isResult && match.home_goals !== null && match.away_goals !== null;

  const clubLocal = toClubDateTimeLocal(match.match_date, timezone);
  const timePart = clubLocal ? clubLocal.split("T")[1] : null;
  const tzShort = getTimeZoneShortLabel(
    timezone,
    locale,
    match.match_date ? new Date(match.match_date) : new Date()
  );

  const competitionParts = [
    match.league,
    match.tournament,
    match.stage,
  ].filter((v): v is string => Boolean(v && v.trim()));

  return (
    <article className="group club-card-hover flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--club-border)] border-t-4 bg-[var(--club-surface)] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md" style={{ borderTopColor: "var(--club-primary)" }}>
      {/* Barra superior Match Center */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--club-border-subtle)] bg-[var(--club-surface-alt)] px-4 py-2.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
          <span
            className={
              isResult
                ? "h-2 w-2 rounded-full bg-[var(--club-fg)]"
                : "h-2 w-2 rounded-full bg-emerald-500"
            }
            aria-hidden="true"
          />
          <span className={isResult ? "text-[var(--club-fg)]" : "text-emerald-600 dark:text-emerald-400"}>
            {isResult ? copy.finished : copy.upcoming}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {match.category_name && (
            <span
              className="truncate rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase"
              style={{
                backgroundColor: "var(--club-soft-active)",
                color: "var(--club-accent)",
              }}
            >
              {match.category_name}
            </span>
          )}
          {slug && (
            <ShareTrigger
              pathWithHash={`/${slug}#partidos`}
              shareTitle={`${match.home_name?.trim() || copy.tbd} vs ${match.away_name?.trim() || copy.tbd}`}
              locale={locale}
              clubId={clubId}
              analyticsSection="inicio"
              timeZone={timezone}
              buttonClassName="h-7 w-7"
              buildWhatsAppText={(url) =>
                buildMatchWhatsAppMessage({
                  clubName: clubName || slug,
                  isResult,
                  categoryName: match.category_name,
                  homeName: match.home_name?.trim() || copy.tbd,
                  awayName: match.away_name?.trim() || copy.tbd,
                  homeGoals: match.home_goals,
                  awayGoals: match.away_goals,
                  dateLabel: match.match_date
                    ? formatClubDateTime(match.match_date, timezone, locale)
                    : copy.dateTbd,
                  url,
                  locale,
                })
              }
            />
          )}
        </div>
      </div>

      <div className="p-5">
        {competitionParts.length > 0 && (
          <p className="mb-4 line-clamp-1 text-center text-xs font-medium text-[var(--club-fg-muted)]">
            {competitionParts.join(" · ")}
          </p>
        )}

        {/* Equipos y marcador: items-start alinea ambos escudos en la misma línea horizontal */}
        <div className="flex items-start justify-between gap-3">
          <TeamCrest name={match.home_name} logoUrl={match.home_logo_url} tbdLabel={copy.tbd} />

          <div className="flex h-14 shrink-0 flex-col items-center justify-center px-1 sm:h-16">
            {hasGoals ? (
              <div
                className="font-club-display flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-3xl leading-none font-extrabold tracking-tight tabular-nums shadow-xs"
                style={{
                  backgroundColor: "var(--club-primary)",
                  color: "var(--club-primary-fg)",
                }}
              >
                <span>{match.home_goals}</span>
                <span className="text-lg font-medium opacity-75">-</span>
                <span>{match.away_goals}</span>
              </div>
            ) : !isResult && timePart ? (
              <div className="flex flex-col items-center rounded-xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] px-3 py-1.5">
                <span className="font-club-display text-xl leading-none font-extrabold text-[var(--club-fg)] tabular-nums">
                  {timePart} {copy.timeSuffix}
                </span>
                <span className="mt-0.5 text-[10px] font-bold tracking-wider text-[var(--club-fg-subtle)] uppercase">
                  {tzShort}
                </span>
              </div>
            ) : (
              <span className="font-club-display rounded-lg bg-[var(--club-surface-alt)] px-3 py-1 text-base font-extrabold tracking-wider text-[var(--club-fg-muted)] uppercase">
                {copy.vs}
              </span>
            )}
          </div>

          <TeamCrest name={match.away_name} logoUrl={match.away_logo_url} tbdLabel={copy.tbd} />
        </div>
      </div>

      {/* Pie fecha / temporada */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--club-border-subtle)] px-4 py-2.5 text-xs text-[var(--club-fg-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--club-fg-subtle)]" />
          <span>
            {match.match_date
              ? formatClubDateTime(match.match_date, timezone, locale)
              : copy.dateTbd}
          </span>
        </span>
        {match.season && (
          <span className="truncate font-medium text-slate-400">
            {match.season}
          </span>
        )}
      </div>
    </article>
  );
}
