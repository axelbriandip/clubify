import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanBadge, StatusBadge } from "@/components/superadmin/status-badges";
import { EditClubForm } from "@/components/superadmin/edit-club-form";
import {
  CreateAdminForm,
  ResetPasswordForm,
  ToggleActiveButton,
  UserEditForm,
} from "@/components/superadmin/user-forms";
import { PaymentsTable } from "@/components/superadmin/payments-table";
import { NewPaymentButton } from "@/components/superadmin/new-payment-button";
import { DeleteClubSection } from "@/components/superadmin/delete-club-section";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createClient } from "@/lib/supabase/server";
import {
  CLUB_COLUMNS,
  PAYMENT_COLUMNS,
  PROFILE_COLUMNS,
  type Club,
  type ClubAdminProfile,
  type Payment,
} from "@/lib/clubs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ClubDetail({ params }: { params: Promise<{ clubId: string }> }) {
  await requireSuperAdmin();
  const { clubId } = await params;
  if (!UUID.test(clubId)) notFound();

  const supabase = await createClient();
  const [{ data: club }, { data: admin }, { data: payments }] =
    await Promise.all([
      supabase
        .from("clubs")
        .select(CLUB_COLUMNS)
        .eq("id", clubId)
        .maybeSingle<Club>(),
      supabase
        .from("profiles")
        .select(PROFILE_COLUMNS)
        .eq("club_id", clubId)
        .eq("role", "ADMIN_CLUB")
        .maybeSingle<ClubAdminProfile>(),
      supabase
        .from("payments")
        .select(PAYMENT_COLUMNS)
        .eq("club_id", clubId)
        .order("payment_date", { ascending: false })
        .returns<Payment[]>(),
    ]);

  if (!club) notFound();

  return (
    <div className="space-y-6">
      <div>
        <LinkButton href="/superadmin" variant="ghost" size="sm" className="-ml-2.5">
          <ArrowLeft />
          Volver a clubes
        </LinkButton>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">{club.name}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <PlanBadge plan={club.plan_type} />
              <StatusBadge status={club.status} />
              <span className="text-sm text-muted-foreground">/{club.slug}</span>
            </div>
          </div>
          <LinkButton href={`/admin/club/${club.id}`} size="lg">
            <ShieldCheck />
            Administrar este club
          </LinkButton>
        </div>
      </div>

      <Tabs defaultValue="datos">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-fit">
          <TabsTrigger value="datos">Datos y Plan</TabsTrigger>
          <TabsTrigger value="admin">Usuario Admin</TabsTrigger>
          <TabsTrigger value="pagos">Historial de Pagos</TabsTrigger>
          <TabsTrigger value="peligro">Zona de peligro</TabsTrigger>
        </TabsList>

        <TabsContent value="datos">
          <Card>
            <CardHeader>
              <CardTitle>Datos y plan</CardTitle>
            </CardHeader>
            <CardContent>
              <EditClubForm club={club} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admin">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Usuario administrador</CardTitle>
                {admin && (
                  <Badge variant={admin.is_active ? "secondary" : "destructive"}>
                    {admin.is_active ? "Activo" : "Desactivado"}
                  </Badge>
                )}
              </div>
              <CardDescription>
                {admin
                  ? "Cada club tiene un único usuario administrador."
                  : "Este club todavía no tiene administrador. Creá uno."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {admin ? (
                <>
                  <UserEditForm user={admin} />
                  <div className="space-y-3 border-t pt-6">
                    <h3 className="font-medium">Restablecer contraseña</h3>
                    <ResetPasswordForm userId={admin.id} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
                    <div>
                      <h3 className="font-medium">Acceso al panel</h3>
                      <p className="text-sm text-muted-foreground">
                        Un usuario desactivado no puede iniciar sesión.
                      </p>
                    </div>
                    <ToggleActiveButton user={admin} />
                  </div>
                </>
              ) : (
                <CreateAdminForm clubId={club.id} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pagos">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>Historial de pagos</CardTitle>
                  <CardDescription>
                    Pagos manuales registrados para este club.
                  </CardDescription>
                </div>
                <NewPaymentButton
                  clubs={[{ id: club.id, name: club.name }]}
                  fixedClubId={club.id}
                />
              </div>
            </CardHeader>
            <CardContent>
              <PaymentsTable payments={payments ?? []} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="peligro">
          <Card className="border-destructive/40">
            <CardHeader>
              <CardTitle className="text-destructive">Zona de peligro</CardTitle>
            </CardHeader>
            <CardContent>
              <DeleteClubSection
                clubId={club.id}
                slug={club.slug}
                name={club.name}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function ClubDetailPage({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ClubDetail params={params} />
    </Suspense>
  );
}
