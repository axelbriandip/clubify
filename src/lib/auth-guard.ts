import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homeForProfile, type Profile } from "@/lib/auth";
import { CLUB_COLUMNS, type Club, type ClubAdminProfile } from "@/lib/clubs";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

/**
 * Verifica la sesión real (getUser) y que el perfil sea SUPERADMIN activo.
 * Debe ejecutarse al inicio de toda Server Action y página de /superadmin.
 */
export async function requireSuperAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, club_id, is_active")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  if (!profile || !profile.is_active) redirect("/login");
  if (profile.role !== "SUPERADMIN") redirect("/login");

  // `supabase` usa la sesión del SuperAdmin: las tablas public.* se operan con
  // él (RLS + triggers dependen de auth.uid()). `createAdminClient` solo para auth.admin.*.
  return { user, profile, supabase };
}

export type ClubAccessContext = {
  user: NonNullable<
    Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["auth"]["getUser"]>>["data"]["user"]
  >;
  profile: ClubAdminProfile;
  club: Club;
  isSuperAdmin: boolean;
  isSuspended: boolean;
  supabase: Awaited<ReturnType<typeof createClient>>;
};

/**
 * Guard unificado para páginas y Server Actions del Panel Club (`/admin/club/[clubId]`).
 * - Valida UUID de clubId (notFound si inválido).
 * - Valida sesión activa y perfil activo (redirect a /login si no).
 * - Si es ADMIN_CLUB con club distinto, redirige a su propio club.
 * - Si requireWrite = true y es ADMIN_CLUB de un club SUSPENDIDO, lanza un Error controlado
 *   o puede usarse `assertClubWritable(ctx)` en Server Actions para devolver `{ ok: false }`.
 */
export async function requireClubAccess(
  clubId: string,
  options: { requireWrite?: boolean } = {}
): Promise<ClubAccessContext> {
  if (!isValidUuid(clubId)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, club_id, role, first_name, last_name, job_title, phone, email, is_active, created_at"
    )
    .eq("id", user.id)
    .maybeSingle<ClubAdminProfile>();

  if (!profile || !profile.is_active) redirect("/login");

  const isSuperAdmin = profile.role === "SUPERADMIN";
  if (!isSuperAdmin && profile.club_id !== clubId) {
    redirect(homeForProfile(profile));
  }

  const { data: club } = await supabase
    .from("clubs")
    .select(CLUB_COLUMNS)
    .eq("id", clubId)
    .maybeSingle<Club>();

  if (!club) notFound();

  const isSuspended = club.status === "SUSPENDIDO";
  if (options.requireWrite && !isSuperAdmin && isSuspended) {
    throw new Error(
      "El club está suspendido. Solo podés consultar el estado de tu plan."
    );
  }

  return {
    user,
    profile,
    club,
    isSuperAdmin,
    isSuspended,
    supabase,
  };
}

/**
 * Helper para Server Actions de Panel Club: devuelve el contexto si el usuario
 * puede escribir en el club, o `{ ok: false, error }` si el club está suspendido.
 */
export async function getWritableClubContext(
  clubId: string
): Promise<
  { ok: true; ctx: ClubAccessContext } | { ok: false; error: string }
> {
  const ctx = await requireClubAccess(clubId);
  if (!ctx.isSuperAdmin && ctx.isSuspended) {
    return {
      ok: false,
      error:
        "El club está suspendido. Solo podés consultar el estado de tu plan.",
    };
  }
  return { ok: true, ctx };
}
