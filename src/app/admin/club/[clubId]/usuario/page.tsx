import { redirect } from "next/navigation";
import { Info } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { ChangePasswordForm } from "@/components/admin-club/change-password-form";
import { UserProfileForm } from "@/components/admin-club/user-profile-form";
import { requireClubAccess } from "@/lib/auth-guard";

export default async function ClubUsuarioPage({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const { profile, club, isSuperAdmin, isSuspended } =
    await requireClubAccess(clubId);

  if (!isSuperAdmin && isSuspended) {
    redirect(`/admin/club/${clubId}/plan`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mi Usuario</h1>
        <p className="text-sm text-muted-foreground">
          Tus datos de contacto y contraseña de acceso.
        </p>
      </div>

      {isSuperAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-100">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-medium">
                Estás viendo y editando tu propio perfil de SuperAdmin.
              </p>
              <p className="text-xs text-blue-800 dark:text-blue-200/85">
                Para editar los datos o restablecer la contraseña del
                administrador de {club.name}, hacelo desde la ficha del club en
                Panel Clubify.
              </p>
            </div>
          </div>
          <LinkButton
            href={`/superadmin/clubes/${clubId}`}
            variant="outline"
            size="sm"
            className="bg-background"
          >
            Ir al admin de {club.short_name || club.name}
          </LinkButton>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Datos personales</CardTitle>
          <CardDescription>
            El email y el rol se muestran en solo lectura.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserProfileForm clubId={clubId} profile={profile} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cambiar contraseña</CardTitle>
          <CardDescription>
            Actualizá la contraseña de tu cuenta actual.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm clubId={clubId} />
        </CardContent>
      </Card>
    </div>
  );
}
