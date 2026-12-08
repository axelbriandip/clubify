import type { Metadata } from "next";
import {
  AdminThemeProvider,
  AdminToaster,
} from "@/components/admin/admin-theme-provider";
import { SuperAdminShell } from "@/components/superadmin/sidebar";
import { requireSuperAdmin } from "@/lib/auth-guard";

export const metadata: Metadata = { title: "Panel Grex Club" };

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireSuperAdmin();

  return (
    <AdminThemeProvider>
      <div className="min-h-screen bg-muted/30 text-foreground dark:bg-background">
        <SuperAdminShell userEmail={user.email ?? undefined}>
          {children}
        </SuperAdminShell>
        <AdminToaster />
      </div>
    </AdminThemeProvider>
  );
}
