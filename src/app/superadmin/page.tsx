import { Suspense } from "react";
import { Building2, CheckCircle2, Clock, PauseCircle, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { StatCard } from "@/components/superadmin/stat-card";
import { ClubsFilters } from "@/components/superadmin/clubs-filters";
import { ClubsTable, type ClubRow } from "@/components/superadmin/clubs-table";
import { PlatformAnalyticsCard } from "@/components/superadmin/platform-analytics-card";
import { getPlatformAnalyticsSummary } from "@/lib/analytics";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createClient } from "@/lib/supabase/server";
import { CLUB_COLUMNS, type Club } from "@/lib/clubs";

type SearchParams = Promise<{ q?: string; plan?: string; status?: string }>;

async function ClubsOverview({ searchParams }: { searchParams: SearchParams }) {
  await requireSuperAdmin();
  const { q, plan, status } = await searchParams;

  const supabase = await createClient();
  const [{ data: clubsData, error }, { data: admins }] = await Promise.all([
    supabase
      .from("clubs")
      .select(CLUB_COLUMNS)
      .order("created_at", { ascending: false })
      .returns<Club[]>(),
    supabase
      .from("profiles")
      .select("club_id, email")
      .eq("role", "ADMIN_CLUB"),
  ]);

  const clubs = clubsData ?? [];
  const analyticsSummary = await getPlatformAnalyticsSummary(supabase, clubs);
  const adminByClub = new Map(
    (admins ?? []).map((a) => [a.club_id as string, a.email as string | null])
  );

  const stats = {
    total: clubs.length,
    active: clubs.filter((c) => c.status === "ACTIVO").length,
    trial: clubs.filter((c) => c.status === "TRIAL").length,
    suspended: clubs.filter((c) => c.status === "SUSPENDIDO").length,
  };

  const term = q?.toLowerCase().trim();
  const rows: ClubRow[] = clubs
    .filter((c) => {
      if (term && !`${c.name} ${c.slug}`.toLowerCase().includes(term)) return false;
      if (plan && c.plan_type !== plan) return false;
      if (status && c.status !== status) return false;
      return true;
    })
    .map((c) => ({ ...c, admin_email: adminByClub.get(c.id) ?? null }));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total de clubes" value={stats.total} icon={Building2} />
        <StatCard label="Activos" value={stats.active} icon={CheckCircle2} tone="green" />
        <StatCard label="En Trial" value={stats.trial} icon={Clock} tone="amber" />
        <StatCard label="Suspendidos" value={stats.suspended} icon={PauseCircle} tone="red" />
      </div>

      <PlatformAnalyticsCard summary={analyticsSummary} />

      <Card>
        <CardContent className="space-y-4">
          <ClubsFilters />
          {error ? (
            <p className="text-sm text-destructive">
              No se pudieron cargar los clubes: {error.message}
            </p>
          ) : (
            <ClubsTable rows={rows} hasClubs={clubs.length > 0} />
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default function SuperAdminHome({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clubes</h1>
          <p className="text-sm text-muted-foreground">
            Gestioná los clubes, sus planes y sus administradores.
          </p>
        </div>
        <LinkButton
          href="/superadmin/clubes/nuevo"
          size="lg"
          className="font-semibold"
        >
          <Plus />
          Nuevo club
        </LinkButton>
      </div>
      <Suspense fallback={null}>
        <ClubsOverview searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
