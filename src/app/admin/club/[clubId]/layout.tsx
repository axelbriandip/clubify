import type { CSSProperties } from "react";
import { AdminScopeVars } from "@/components/admin/admin-scope-vars";
import {
  AdminThemeProvider,
  AdminToaster,
} from "@/components/admin/admin-theme-provider";
import { AdminClubLocaleProvider } from "@/components/admin-club/admin-club-locale-context";
import { ClubShell } from "@/components/admin-club/club-sidebar";
import { getAdminClubCssVarMap } from "@/lib/admin-theme";
import { requireClubAccess } from "@/lib/auth-guard";
import { resolveAdminClubLocale } from "@/lib/i18n/server-prefs";

export default async function ClubAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const { club, profile, isSuperAdmin, isSuspended } =
    await requireClubAccess(clubId);

  const adminLocale = await resolveAdminClubLocale(club.locale);
  const clubVarMap = getAdminClubCssVarMap(club.primary_color, club.secondary_color);

  return (
    <AdminThemeProvider>
      <AdminScopeVars className="admin-club-theme" vars={clubVarMap} />
      <AdminClubLocaleProvider locale={adminLocale}>
        <div
          style={clubVarMap as CSSProperties}
          className="admin-club-theme min-h-screen bg-background text-foreground"
        >
          <ClubShell
            club={club}
            adminLocale={adminLocale}
            userEmail={profile.email}
            isSuperAdmin={isSuperAdmin}
            isSuspended={isSuspended}
          >
            {children}
          </ClubShell>
          <AdminToaster />
        </div>
      </AdminClubLocaleProvider>
    </AdminThemeProvider>
  );
}
