import {
  AdminThemeProvider,
  AdminToaster,
} from "@/components/admin/admin-theme-provider";
import { ClubShell } from "@/components/admin-club/club-sidebar";
import { getAdminClubCssVars } from "@/lib/admin-theme";
import { requireClubAccess } from "@/lib/auth-guard";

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

  const clubVars = getAdminClubCssVars(club.primary_color, club.secondary_color);

  return (
    <AdminThemeProvider>
      <div
        style={clubVars}
        className="admin-club-theme min-h-screen bg-muted/30 text-foreground dark:bg-background"
      >
        <ClubShell
          club={club}
          userEmail={profile.email}
          isSuperAdmin={isSuperAdmin}
          isSuspended={isSuspended}
        >
          {children}
        </ClubShell>
        <AdminToaster />
      </div>
    </AdminThemeProvider>
  );
}
