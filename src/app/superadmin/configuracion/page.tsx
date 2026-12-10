import { ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  PlatformSettingsForm,
  type DemoClubOption,
} from "@/components/superadmin/platform-settings-form";
import { Button } from "@/components/ui/button";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { getPlatformSettings } from "@/lib/platform-settings";

export default async function SuperAdminConfiguracionPage() {
  const { supabase } = await requireSuperAdmin();

  const [settings, { data: clubs }] = await Promise.all([
    getPlatformSettings(),
    supabase
      .from("clubs")
      .select("id, name, slug, status")
      .neq("status", "SUSPENDIDO")
      .order("name", { ascending: true })
      .returns<DemoClubOption[]>(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Configuración comercial"
        description="Editá los datos de contacto, precios, planes, FAQs y club demo visibles en la landing pública (/) y en /login."
        actions={
          <Button
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-9"
            render={
              <a href="/" target="_blank" rel="noopener noreferrer" />
            }
          >
            Ver landing
            <ExternalLink className="size-3.5" />
          </Button>
        }
      />

      <PlatformSettingsForm
        settings={settings}
        activeClubs={clubs ?? []}
      />
    </div>
  );
}
