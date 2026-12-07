import { Calendar, Shield } from "lucide-react";
import type { MatchSlot } from "@/lib/clubs";
import { formatArgDateTime, toArgDateTimeLocal } from "@/lib/format";

type MatchCardProps = {
  match: MatchSlot;
};

function TeamCrest({
  name,
  logoUrl,
}: {
  name: string | null;
  logoUrl: string | null;
}) {
  const label = name?.trim() || "Por definir";

  return (
    <div className="flex flex-1 flex-col items-center gap-2 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 p-2 transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={label}
            className="h-full w-full object-contain"
          />
        ) : (
          <Shield className="h-7 w-7 text-slate-300" aria-hidden="true" />
        )}
      </div>
      <span className="line-clamp-2 min-h-[2.25rem] text-xs leading-tight font-semibold text-slate-900 sm:text-sm">
        {label}
      </span>
    </div>
  );
}

export function MatchCard({ match }: MatchCardProps) {
  const isResult = match.match_type === "RESULTADO";
  const hasGoals =
    isResult && match.home_goals !== null && match.away_goals !== null;

  const argLocal = toArgDateTimeLocal(match.match_date);
  const timePart = argLocal ? argLocal.split("T")[1] : null;

  const competitionParts = [
    match.league,
    match.tournament,
    match.stage,
  ].filter((v): v is string => Boolean(v && v.trim()));

  return (
    <article className="group club-card-hover flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 border-t-4 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md" style={{ borderTopColor: "var(--club-primary)" }}>
      {/* Barra superior Match Center */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
          <span
            className={
              isResult
                ? "h-2 w-2 rounded-full bg-slate-900"
                : "h-2 w-2 rounded-full bg-emerald-500"
            }
            aria-hidden="true"
          />
          <span className={isResult ? "text-slate-900" : "text-emerald-700"}>
            {isResult ? "Finalizado" : "Próximo"}
          </span>
        </div>

        {match.category_name && (
          <span
            className="truncate rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase"
            style={{
              backgroundColor: "var(--club-primary-soft)",
              color: "var(--club-accent-ink)",
            }}
          >
            {match.category_name}
          </span>
        )}
      </div>

      <div className="p-5">
        {competitionParts.length > 0 && (
          <p className="mb-4 line-clamp-1 text-center text-xs font-medium text-slate-500">
            {competitionParts.join(" · ")}
          </p>
        )}

        {/* Equipos y marcador: items-start alinea ambos escudos en la misma línea horizontal */}
        <div className="flex items-start justify-between gap-3">
          <TeamCrest name={match.home_name} logoUrl={match.home_logo_url} />

          <div className="flex h-14 shrink-0 flex-col items-center justify-center px-1 sm:h-16">
            {hasGoals ? (
              <div className="font-club-display flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-1.5 text-3xl leading-none font-extrabold tracking-tight text-white tabular-nums">
                <span>{match.home_goals}</span>
                <span className="text-lg font-medium text-slate-400">-</span>
                <span>{match.away_goals}</span>
              </div>
            ) : !isResult && timePart ? (
              <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                <span className="font-club-display text-xl leading-none font-extrabold text-slate-900 tabular-nums">
                  {timePart} HS
                </span>
                <span className="mt-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Hora Arg.
                </span>
              </div>
            ) : (
              <span className="font-club-display rounded-lg bg-slate-100 px-3 py-1 text-base font-extrabold tracking-wider text-slate-500 uppercase">
                VS
              </span>
            )}
          </div>

          <TeamCrest name={match.away_name} logoUrl={match.away_logo_url} />
        </div>
      </div>

      {/* Pie fecha / temporada */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            {match.match_date
              ? formatArgDateTime(match.match_date)
              : "Fecha a confirmar"}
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
