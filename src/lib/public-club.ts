import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  CLUB_CONTACT_COLUMNS,
  DISCIPLINE_COLUMNS,
  NEWS_COLUMNS,
  SPONSOR_CATEGORY_COLUMNS,
  SPONSOR_COLUMNS,
  SQUAD_CATEGORY_COLUMNS,
  type ClubContact,
  type Discipline,
  type NewsItem,
  type Sponsor,
  type SponsorCategory,
  type SquadCategory,
} from "@/lib/clubs";
import {
  PUBLIC_CLUB_COLUMNS,
  type PublicClub,
} from "@/lib/public-helpers";
import { SLUG_REGEX } from "@/lib/validation";

/**
 * Carga la información pública mínima de un club por su slug.
 * Usa `React.cache` para deduplicar entre `generateMetadata`, `layout.tsx` y `page.tsx`.
 */
export const getPublicClubBySlug = cache(
  async (slug: string): Promise<PublicClub | null> => {
    const normalized = slug.trim().toLowerCase();
    if (!SLUG_REGEX.test(normalized)) return null;

    const supabase = await createClient();
    const { data } = await supabase
      .from("clubs")
      .select(PUBLIC_CLUB_COLUMNS)
      .eq("slug", normalized)
      .maybeSingle<PublicClub>();

    return data ?? null;
  }
);

export const getPublicClubSponsors = cache(
  async (
    clubId: string
  ): Promise<{ categories: SponsorCategory[]; sponsors: Sponsor[] }> => {
    const supabase = await createClient();
    const [{ data: categories }, { data: sponsors }] = await Promise.all([
      supabase
        .from("sponsor_categories")
        .select(SPONSOR_CATEGORY_COLUMNS)
        .eq("club_id", clubId)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<SponsorCategory[]>(),
      supabase
        .from("sponsors")
        .select(SPONSOR_COLUMNS)
        .eq("club_id", clubId)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<Sponsor[]>(),
    ]);

    return {
      categories: categories ?? [],
      sponsors: sponsors ?? [],
    };
  }
);

export const getPublicClubContact = cache(
  async (clubId: string): Promise<ClubContact | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("club_contact")
      .select(CLUB_CONTACT_COLUMNS)
      .eq("club_id", clubId)
      .maybeSingle<ClubContact>();

    return data ?? null;
  }
);

/**
 * Consulta explícita de noticias públicas.
 * Aunque RLS filtra para anónimos, un admin/SuperAdmin logueado cumple `can_read_club`,
 * por lo que aplicamos siempre `.eq("is_published", true)` y `.or(published_at <= now)`
 * para nunca exponer borradores ni noticias programadas a futuro.
 */
export async function fetchPublishedNewsForClub(
  clubId: string,
  options: { limit?: number } = {}
): Promise<NewsItem[]> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  let query = supabase
    .from("news")
    .select(NEWS_COLUMNS)
    .eq("club_id", clubId)
    .eq("is_published", true)
    .or(`published_at.is.null,published_at.lte.${nowIso}`)
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data } = await query.returns<NewsItem[]>();
  return data ?? [];
}

export const getPublicClubNavigationData = cache(
  async (
    clubId: string
  ): Promise<{ disciplines: Discipline[]; categories: SquadCategory[] }> => {
    const supabase = await createClient();
    const [{ data: disciplines }, { data: categories }] = await Promise.all([
      supabase
        .from("disciplines")
        .select(DISCIPLINE_COLUMNS)
        .eq("club_id", clubId)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<Discipline[]>(),
      supabase
        .from("categories")
        .select(SQUAD_CATEGORY_COLUMNS)
        .eq("club_id", clubId)
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .returns<SquadCategory[]>(),
    ]);

    return {
      disciplines: disciplines ?? [],
      categories: categories ?? [],
    };
  }
);

/**
 * Resuelve el enlace de "Acceso Admin" en el Footer sin exponer datos de sesión:
 * si hay sesión activa de SUPERADMIN o ADMIN_CLUB de este mismo club, apunta
 * directo a `/admin/club/${clubId}`; en cualquier otro caso, a `/login`.
 */
export async function getPublicAdminHref(clubId: string): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "/login";

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, club_id, is_active")
    .eq("id", user.id)
    .maybeSingle<{
      role: "SUPERADMIN" | "ADMIN_CLUB";
      club_id: string | null;
      is_active: boolean;
    }>();

  if (!profile || !profile.is_active) return "/login";
  if (profile.role === "SUPERADMIN" || profile.club_id === clubId) {
    return `/admin/club/${clubId}`;
  }
  return "/login";
}
