import { redirect } from "next/navigation";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ClubTabs } from "@/components/admin-club/club-tabs";
import { Button } from "@/components/ui/button";
import { normalizeClubTab } from "@/lib/club-tabs";
import { requireClubAccess } from "@/lib/auth-guard";
import {
  CLUB_ABOUT_BLOCK_COLUMNS,
  CLUB_AUTHORITY_COLUMNS,
  CLUB_CONTACT_COLUMNS,
  CLUB_HISTORY_COLUMNS,
  type ClubAboutBlock,
  type ClubAuthority,
  type ClubContact,
  type ClubHistoryMilestone,
} from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";

export default async function ClubInstitutionalPage({
  params,
  searchParams,
}: {
  params: Promise<{ clubId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ clubId }, { tab }] = await Promise.all([params, searchParams]);
  const { club, isSuperAdmin, isSuspended, supabase } =
    await requireClubAccess(clubId);

  if (!isSuperAdmin && isSuspended) {
    redirect(`/admin/club/${clubId}/plan`);
  }

  const [
    { data: authorities },
    { data: aboutBlocks },
    { data: milestones },
    { data: contact },
  ] = await Promise.all([
    supabase
      .from("club_authorities")
      .select(CLUB_AUTHORITY_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<ClubAuthority[]>(),
    supabase
      .from("club_about_blocks")
      .select(CLUB_ABOUT_BLOCK_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<ClubAboutBlock[]>(),
    supabase
      .from("club_history_milestones")
      .select(CLUB_HISTORY_COLUMNS)
      .eq("club_id", clubId)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<ClubHistoryMilestone[]>(),
    supabase
      .from("club_contact")
      .select(CLUB_CONTACT_COLUMNS)
      .eq("club_id", clubId)
      .maybeSingle<ClubContact>(),
  ]);

  const historyLimit = PLAN_LIMITS[club.plan_type].historyMilestones;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Club"
        description={`Autoridades, Quiénes Somos, Historia y datos de Contacto de ${club.short_name || club.name}.`}
        actions={
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-9"
              render={
                <a
                  href={`/${club.slug}/club/quienes-somos`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              Quiénes Somos
              <ExternalLink className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-9"
              render={
                <a
                  href={`/${club.slug}/club/historia`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              Historia
              <ExternalLink className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-9"
              render={
                <a
                  href={`/${club.slug}/club/contacto`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              Contacto
              <ExternalLink className="size-3.5" />
            </Button>
          </div>
        }
      />

      {isSuperAdmin && isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Este club está <strong>suspendido</strong>. Como SuperAdmin podés
            editar su información institucional normalmente.
          </span>
        </div>
      )}

      <ClubTabs
        clubId={club.id}
        initialTab={normalizeClubTab(tab)}
        authorities={authorities ?? []}
        aboutBlocks={aboutBlocks ?? []}
        milestones={milestones ?? []}
        historyLimit={historyLimit}
        contact={contact ?? null}
      />
    </div>
  );
}
