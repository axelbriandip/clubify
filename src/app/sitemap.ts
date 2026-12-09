import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getSiteBaseUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

type SitemapClub = {
  id: string;
  slug: string;
  updated_at: string | null;
};

type SitemapNews = {
  club_id: string;
  slug: string;
  published_at: string | null;
  updated_at: string | null;
  created_at: string | null;
};

const CLUB_SUBPATHS = [
  "",
  "/club/quienes-somos",
  "/club/historia",
  "/club/contacto",
  "/planteles",
  "/noticias",
  "/socios",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/terminos`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacidad`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return entries;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: clubs, error: clubsError } = await supabase
      .from("clubs")
      .select("id, slug, updated_at")
      .in("status", ["ACTIVO", "TRIAL"])
      .returns<SitemapClub[]>();

    if (clubsError || !clubs || clubs.length === 0) {
      return entries;
    }

    const clubById = new Map<string, SitemapClub>();
    for (const club of clubs) {
      if (!club.slug) continue;
      clubById.set(club.id, club);

      const clubLastMod = club.updated_at ? new Date(club.updated_at) : now;
      for (const subpath of CLUB_SUBPATHS) {
        entries.push({
          url: `${baseUrl}/${club.slug}${subpath}`,
          lastModified: clubLastMod,
          changeFrequency: subpath === "" || subpath === "/noticias" ? "daily" : "weekly",
          priority: subpath === "" ? 0.9 : 0.7,
        });
      }
    }

    const clubIds = Array.from(clubById.keys());
    if (clubIds.length > 0) {
      const nowIso = now.toISOString();
      const { data: newsItems, error: newsError } = await supabase
        .from("news")
        .select("club_id, slug, published_at, updated_at, created_at")
        .in("club_id", clubIds)
        .eq("is_published", true)
        .or(`published_at.is.null,published_at.lte.${nowIso}`)
        .returns<SitemapNews[]>();

      if (!newsError && newsItems) {
        for (const item of newsItems) {
          const club = clubById.get(item.club_id);
          if (!club || !item.slug) continue;

          const lastModRaw = item.updated_at ?? item.published_at ?? item.created_at;
          entries.push({
            url: `${baseUrl}/${club.slug}/noticias/${item.slug}`,
            lastModified: lastModRaw ? new Date(lastModRaw) : now,
            changeFrequency: "weekly",
            priority: 0.65,
          });
        }
      }
    }
  } catch {
    // Fallback defensivo: devolver al menos las rutas estáticas si Supabase no responde.
  }

  return entries;
}
