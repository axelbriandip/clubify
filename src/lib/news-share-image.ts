import "server-only";
import {
  NEWS_CATEGORY_COLUMNS,
  NEWS_COLUMNS,
  type NewsCategory,
  type NewsItem,
} from "@/lib/clubs";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  getClubTheme,
  isDarkHexColor,
  isSectionVisible,
  pickClubCrest,
  resolveNewsPhotos,
  sanitizeExternalHttpUrl,
  type ClubTheme,
  type PublicClub,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

let cachedBarlowFont: ArrayBuffer | null = null;

export async function loadBarlowCondensedFont(): Promise<ArrayBuffer | undefined> {
  if (cachedBarlowFont) return cachedBarlowFont;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);

  try {
    // User-Agent antiguo fuerza a Google Fonts a devolver .ttf (Satori no soporta woff2)
    const cssRes = await fetch(
      "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&display=swap",
      {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.1; Trident/6.0)",
        },
        cache: "force-cache",
      }
    );
    if (!cssRes.ok) return undefined;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\((https:\/\/[^)]+\.ttf)\)/i);
    if (!match?.[1]) return undefined;

    const fontRes = await fetch(match[1], {
      signal: controller.signal,
      cache: "force-cache",
    });
    if (!fontRes.ok) return undefined;
    const buf = await fontRes.arrayBuffer();
    cachedBarlowFont = buf;
    return buf;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOgImageDataUri(
  rawUrl: string | null | undefined,
  maxWidth: number
): Promise<string | null> {
  const safe = sanitizeExternalHttpUrl(rawUrl);
  if (!safe) return null;

  let targetUrl = safe;
  try {
    const parsed = new URL(safe);
    if (parsed.hostname === "images.unsplash.com") {
      parsed.searchParams.delete("auto");
      parsed.searchParams.set("fm", "jpg");
      parsed.searchParams.set("w", String(maxWidth));
      parsed.searchParams.set("q", "80");
      targetUrl = parsed.toString();
    }
  } catch {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);

  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;

    const ct = (res.headers.get("content-type") ?? "").toLowerCase();
    let mime: "image/jpeg" | "image/png" | null = null;
    if (ct.includes("image/jpeg") || ct.includes("image/jpg")) {
      mime = "image/jpeg";
    } else if (ct.includes("image/png")) {
      mime = "image/png";
    }
    if (!mime) return null;

    const buf = await res.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > 4 * 1024 * 1024) return null;
    return `data:${mime};base64,${Buffer.from(buf).toString("base64")}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type PublicNewsShareContext =
  | { status: "not_found" }
  | { status: "suspended"; club: PublicClub }
  | {
      status: "ok";
      club: PublicClub;
      item: NewsItem;
      category: NewsCategory | null;
      coverDataUri: string | null;
      crestDataUri: string | null;
      barlowFont: ArrayBuffer | undefined;
      theme: ClubTheme;
      accentBarColor: string;
    };

export async function resolvePublicNewsShareContext(
  slug: string,
  newsSlug: string,
  coverWidth: number,
  photoIndex?: number | null
): Promise<PublicNewsShareContext> {
  const club = await getPublicClubBySlug(slug);
  if (!club) return { status: "not_found" };

  if (club.status === "SUSPENDIDO") {
    return { status: "suspended", club };
  }

  if (!isSectionVisible(club, "noticias")) {
    return { status: "not_found" };
  }

  const supabase = await createClient();
  const nowIso = new Date().toISOString();
  const { data: item } = await supabase
    .from("news")
    .select(NEWS_COLUMNS)
    .eq("club_id", club.id)
    .eq("slug", newsSlug)
    .eq("is_published", true)
    .or(`published_at.is.null,published_at.lte.${nowIso}`)
    .maybeSingle<NewsItem>();

  if (!item) return { status: "not_found" };

  const categoryPromise = item.category_id
    ? supabase
        .from("news_categories")
        .select(NEWS_CATEGORY_COLUMNS)
        .eq("id", item.category_id)
        .eq("club_id", club.id)
        .maybeSingle<NewsCategory>()
    : Promise.resolve({ data: null });

  const crestRaw = pickClubCrest(club, "dark");
  const photos = resolveNewsPhotos(item);
  const idx =
    typeof photoIndex === "number" &&
    Number.isInteger(photoIndex) &&
    photoIndex >= 1 &&
    photoIndex <= photos.length
      ? photoIndex - 1
      : 0;
  const activePhotoUrl =
    photos[idx] ??
    (club.default_news_image_mode === "CUSTOM"
      ? sanitizeExternalHttpUrl(club.default_news_image_url)
      : null);

  const [{ data: category }, coverDataUri, crestDataUri, barlowFont] =
    await Promise.all([
      categoryPromise,
      fetchOgImageDataUri(activePhotoUrl, coverWidth),
      fetchOgImageDataUri(crestRaw, 256),
      loadBarlowCondensedFont(),
    ]);

  const theme = getClubTheme(club.primary_color, club.secondary_color);
  const accentBarColor =
    club.secondary_color && !isDarkHexColor(club.secondary_color)
      ? club.secondary_color
      : !isDarkHexColor(theme.primary)
        ? theme.primary
        : "#f8fafc";

  return {
    status: "ok",
    club,
    item,
    category: category ?? null,
    coverDataUri,
    crestDataUri,
    barlowFont,
    theme,
    accentBarColor,
  };
}
