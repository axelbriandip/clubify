import { Suspense } from "react";
import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LinkButton } from "@/components/ui/link-button";
import { UserRowActions } from "@/components/superadmin/user-row-actions";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createClient } from "@/lib/supabase/server";
import { PROFILE_COLUMNS, type ClubAdminProfile } from "@/lib/clubs";

async function UsersList() {
  const { user: me } = await requireSuperAdmin();
  const supabase = await createClient();

  const [{ data: profiles, error }, { data: clubs }] = await Promise.all([
    supabase
      .from("profiles")
      .select(PROFILE_COLUMNS)
      .order("role", { ascending: false })
      .order("created_at", { ascending: false })
      .returns<ClubAdminProfile[]>(),
    supabase.from("clubs").select("id, name"),
  ]);

  const clubNames = new Map((clubs ?? []).map((c) => [c.id as string, c.name as string]));
  const users = profiles ?? [];

  if (error) {
    return (
      <p className="text-sm text-destructive">
        No se pudieron cargar los usuarios: {error.message}
      </p>
    );
  }

  return (
    <Card>
      <CardContent>
        {/* Vista móvil */}
        <div className="space-y-3 md:hidden">
          {users.map((u) => {
            const fullName =
              [u.first_name, u.last_name].filter(Boolean).join(" ") || "Sin nombre";
            const isSuper = u.role === "SUPERADMIN";
            return (
              <div
                key={u.id}
                className="space-y-3 rounded-xl border border-border bg-card p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {fullName}
                      {u.id === me.id && (
                        <span className="ml-1.5 text-xs text-muted-foreground">
                          (vos)
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {u.email ?? "—"}
                    </p>
                  </div>
                  <Badge variant={u.is_active ? "secondary" : "destructive"}>
                    {u.is_active ? "Activo" : "Desactivado"}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Badge variant={isSuper ? "default" : "secondary"}>
                    {isSuper ? "SuperAdmin" : "Admin de club"}
                  </Badge>
                  {u.club_id && (
                    <LinkButton
                      href={`/superadmin/clubes/${u.club_id}`}
                      variant="link"
                      size="sm"
                      className="h-auto p-0 text-xs"
                    >
                      {clubNames.get(u.club_id) ?? "Club"}
                    </LinkButton>
                  )}
                </div>

                <div className="border-t border-border/60 pt-2">
                  {isSuper ? (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Lock className="size-3.5" />
                      Protegido
                    </div>
                  ) : (
                    <UserRowActions user={u} />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Vista desktop */}
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Club</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const fullName =
                  [u.first_name, u.last_name].filter(Boolean).join(" ") || "Sin nombre";
                const isSuper = u.role === "SUPERADMIN";
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="font-medium">
                        {fullName}
                        {u.id === me.id && (
                          <span className="ml-2 text-xs text-muted-foreground">(vos)</span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{u.email ?? "—"}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={isSuper ? "default" : "secondary"}>
                        {isSuper ? "SuperAdmin" : "Admin de club"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {u.club_id ? (
                        <LinkButton
                          href={`/superadmin/clubes/${u.club_id}`}
                          variant="link"
                          size="sm"
                          className="px-0"
                        >
                          {clubNames.get(u.club_id) ?? "Club"}
                        </LinkButton>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.is_active ? "secondary" : "destructive"}>
                        {u.is_active ? "Activo" : "Desactivado"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {isSuper ? (
                        <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                          <Lock className="size-3.5" />
                          Protegido
                        </div>
                      ) : (
                        <UserRowActions user={u} />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Usuarios</h1>
        <p className="text-sm text-muted-foreground">
          Todos los usuarios de la plataforma y el club al que pertenecen.
        </p>
      </div>
      <Suspense fallback={null}>
        <UsersList />
      </Suspense>
    </div>
  );
}
