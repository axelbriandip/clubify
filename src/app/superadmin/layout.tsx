import type { Metadata } from "next";
import { AdminScopeVars } from "@/components/admin/admin-scope-vars";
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
      <AdminScopeVars className="admin-super-theme" />
      <div className="admin-super-theme min-h-screen bg-background text-foreground">
        <SuperAdminShell userEmail={user.email ?? undefined}>
          {children}
        </SuperAdminShell>
        <AdminToaster />
      </div>
    </AdminThemeProvider>
  );
}
