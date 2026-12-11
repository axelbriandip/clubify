import Link from "next/link";
import { BarChart3, ExternalLink, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PlatformAnalyticsSummary } from "@/lib/analytics";

function formatShortDay(dayIso: string): string {
  const parts = dayIso.split("-");
  if (parts.length !== 3) return dayIso;
  return `${parts[2]}/${parts[1]}`;
}

export function PlatformAnalyticsCard({
  summary,
}: {
  summary: PlatformAnalyticsSummary;
}) {
  const maxVisits = Math.max(1, ...summary.dailySeries.map((d) => d.visits));

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="size-4 text-muted-foreground" />
              Tráfico global de GREX:Club
            </CardTitle>
            <CardDescription>
              Visitas públicas agregadas de todos los clubes (últimos 30 días).
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">Hoy</p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {summary.todayVisits}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">
              Últimos 7 días
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {summary.last7Visits}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">
              Últimos 30 días
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {summary.last30Visits}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">
              Interacciones (30d)
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {summary.interactions30}
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-2.5 rounded-xl border border-border bg-muted/15 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Evolución diaria (14 días)
            </p>
            {summary.last30Visits === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                Todavía no hay visitas registradas en la plataforma.
              </p>
            ) : (
              <div className="flex h-32 items-end gap-1.5 pt-3">
                {summary.dailySeries.map((pt) => {
                  const pct =
                    pt.visits > 0
                      ? Math.max(8, Math.round((pt.visits / maxVisits) * 100))
                      : 3;
                  return (
                    <div
                      key={pt.day}
                      className="flex min-w-0 flex-1 flex-col items-center gap-1"
                      title={`${formatShortDay(pt.day)}: ${pt.visits}`}
                    >
                      <div className="flex h-20 w-full items-end justify-center">
                        <div
                          className="w-full max-w-5 rounded-t-sm"
                          style={{
                            height: `${pct}%`,
                            backgroundColor:
                              pt.visits > 0 ? "var(--primary)" : "var(--border)",
                            opacity: pt.visits > 0 ? 0.9 : 0.45,
                          }}
                        />
                      </div>
                      <span className="truncate text-[10px] text-muted-foreground tabular-nums">
                        {formatShortDay(pt.day)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-border bg-muted/15 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <TrendingUp className="size-3.5" />
              Top 5 clubes (30 días)
            </p>
            {summary.topClubs.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                Sin tráfico registrado todavía.
              </p>
            ) : (
              <div className="space-y-2">
                {summary.topClubs.map((c, idx) => (
                  <div
                    key={c.club_id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono font-bold text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <Link
                        href={`/superadmin/clubes/${c.club_id}`}
                        className="truncate font-semibold text-foreground hover:underline"
                      >
                        {c.name}
                      </Link>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        {c.visits}
                      </span>
                      {c.slug && (
                        <a
                          href={`/${c.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={c.name}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
