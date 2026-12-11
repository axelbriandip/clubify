"use server";

import { revalidatePath } from "next/cache";
import {
  getWritableClubContext,
  isValidUuid,
  type ClubAccessContext,
} from "@/lib/auth-guard";
import { NEWS_CATEGORY_COLUMNS, type NewsCategory } from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { resolveNewsPhotos } from "@/lib/public-helpers";
import { removeManagedAssets } from "@/lib/storage";
import {
  parseDefaultNewsCoverForm,
  parseNewsCategoryForm,
  parseNewsForm,
  slugify,
  translateError,
  type ActionResult,
} from "@/lib/validation";

function refreshNoticias(clubId: string, clubSlug?: string) {
  revalidatePath(`/admin/club/${clubId}`, "layout");
  if (clubSlug) revalidatePath(`/${clubSlug}`, "layout");
}

// ---------------------------------------------------------------------
// Categorías de Noticias
// ---------------------------------------------------------------------

export async function createNewsCategory(
  clubId: string,
  formData: FormData
): Promise<ActionResult<NewsCategory>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseNewsCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const limits = PLAN_LIMITS[ctx.club.plan_type];
  if (!limits.canUseNewsCategoriesAndTags) {
    return {
      ok: false,
      error:
        "Las categorías de noticias están disponibles a partir del Plan Club.",
    };
  }

  const { data: existing } = await ctx.supabase
    .from("news_categories")
    .select("id, name, slug")
    .eq("club_id", clubId);

  const list = existing ?? [];
  const limit = limits.newsCategories;
  if (limit !== null && list.length >= limit) {
    return {
      ok: false,
      error: `Alcanzaste el límite de ${limit} categorías de noticias de tu plan actual. Pasá a un plan superior para ampliarlas.`,
    };
  }

  const needleName = parsed.data.name.trim().toLowerCase();
  if (list.some((c) => String(c.name).trim().toLowerCase() === needleName)) {
    return {
      ok: false,
      error: "Ya existe una categoría de noticias con ese nombre.",
    };
  }
  if (list.some((c) => c.slug === parsed.data.slug)) {
    return {
      ok: false,
      error: "Ya existe una categoría de noticias con ese slug.",
    };
  }

  const { data, error } = await ctx.supabase
    .from("news_categories")
    .insert({
      club_id: clubId,
      name: parsed.data.name,
      slug: parsed.data.slug,
    })
    .select(NEWS_CATEGORY_COLUMNS)
    .single<NewsCategory>();
  if (error || !data) return { ok: false, error: translateError(error) };

  refreshNoticias(clubId);
  return { ok: true, message: "Categoría de noticias creada.", data };
}

export async function updateNewsCategory(
  clubId: string,
  categoryId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }

  const parsed = parseNewsCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("news_categories")
    .select("id, name, slug")
    .eq("club_id", clubId);

  const list = existing ?? [];
  const needleName = parsed.data.name.trim().toLowerCase();
  if (
    list.some(
      (c) =>
        c.id !== categoryId && String(c.name).trim().toLowerCase() === needleName
    )
  ) {
    return {
      ok: false,
      error: "Ya existe una categoría de noticias con ese nombre.",
    };
  }
  if (
    list.some((c) => c.id !== categoryId && c.slug === parsed.data.slug)
  ) {
    return {
      ok: false,
      error: "Ya existe una categoría de noticias con ese slug.",
    };
  }

  const { error } = await ctx.supabase
    .from("news_categories")
    .update({ name: parsed.data.name, slug: parsed.data.slug })
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshNoticias(clubId);
  return { ok: true, message: "Categoría actualizada." };
}

export async function deleteNewsCategory(
  clubId: string,
  categoryId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }

  const { count } = await ctx.supabase
    .from("news")
    .select("id", { count: "exact", head: true })
    .eq("club_id", clubId)
    .eq("category_id", categoryId);

  if (count && count > 0) {
    return {
      ok: false,
      error: `No podés eliminar esta categoría porque tiene ${count} ${count === 1 ? "noticia asignada" : "noticias asignadas"}.`,
    };
  }

  const { error } = await ctx.supabase
    .from("news_categories")
    .delete()
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshNoticias(clubId);
  return { ok: true, message: "Categoría eliminada." };
}

// ---------------------------------------------------------------------
// Noticias
// ---------------------------------------------------------------------

async function resolveUniqueNewsSlug(
  ctx: ClubAccessContext,
  clubId: string,
  baseSlug: string,
  excludeId?: string
): Promise<string> {
  const { data } = await ctx.supabase
    .from("news")
    .select("id, slug")
    .eq("club_id", clubId);

  const taken = new Set(
    (data ?? []).filter((n) => n.id !== excludeId).map((n) => n.slug)
  );
  if (!taken.has(baseSlug)) return baseSlug;

  let suffix = 2;
  while (taken.has(`${baseSlug}-${suffix}`)) suffix++;
  return `${baseSlug}-${suffix}`;
}

export async function createNews(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseNewsForm(formData, ctx.club.timezone);
  if (!parsed.ok) return parsed;

  const limits = PLAN_LIMITS[ctx.club.plan_type];
  const { slugManual: _ignoredSlugManual, ...rawRest } = parsed.data;
  void _ignoredSlugManual;

  const photoCount = rawRest.gallery_images?.length ?? 0;
  if (photoCount > limits.newsPhotosPerNews) {
    return {
      ok: false,
      error: `Tu plan actual permite hasta ${limits.newsPhotosPerNews} ${limits.newsPhotosPerNews === 1 ? "foto" : "fotos"} por noticia.`,
    };
  }

  // Tope sobre TODAS las filas de `public.news` del club (publicadas, programadas y borradores).
  const newsLimit = limits.activeNews;
  if (newsLimit !== null) {
    const { count } = await ctx.supabase
      .from("news")
      .select("id", { count: "exact", head: true })
      .eq("club_id", clubId);
    if ((count ?? 0) >= newsLimit) {
      return {
        ok: false,
        error: `Alcanzaste el límite de ${newsLimit} noticias de tu plan actual. Eliminá una noticia para crear otra o pasá a un plan superior.`,
      };
    }
  }

  // En Plan Base desactivamos destacar y programación a futuro.
  const rest = {
    ...rawRest,
    category_id: limits.canUseNewsCategoriesAndTags
      ? rawRest.category_id
      : null,
    tags: limits.canUseNewsCategoriesAndTags ? rawRest.tags : [],
    is_featured: limits.canFeatureNews ? rawRest.is_featured : false,
    published_at:
      !limits.canScheduleNews &&
      rawRest.published_at &&
      Date.parse(rawRest.published_at) > Date.now() + 60_000
        ? rawRest.is_published
          ? new Date().toISOString()
          : null
        : rawRest.published_at,
  };

  if (rest.category_id) {
    const { data: cat } = await ctx.supabase
      .from("news_categories")
      .select("id")
      .eq("id", rest.category_id)
      .eq("club_id", clubId)
      .maybeSingle();
    if (!cat) {
      return {
        ok: false,
        error: "La categoría seleccionada no pertenece a este club.",
      };
    }
  }

  const baseSlug = slugify(rest.title) || "noticia";
  const finalSlug = await resolveUniqueNewsSlug(ctx, clubId, baseSlug);

  const { error } = await ctx.supabase.from("news").insert({
    club_id: clubId,
    ...rest,
    slug: finalSlug,
  });
  if (error) return { ok: false, error: translateError(error) };

  refreshNoticias(clubId, ctx.club.slug);
  return { ok: true, message: "Noticia creada." };
}

export async function updateNews(
  clubId: string,
  newsId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(newsId)) {
    return { ok: false, error: "Identificador de noticia inválido." };
  }

  const parsed = parseNewsForm(formData, ctx.club.timezone);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("news")
    .select(
      "id, slug, image_url, gallery_images, category_id, tags, is_featured, published_at"
    )
    .eq("id", newsId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      slug: string;
      image_url: string | null;
      gallery_images: string[] | null;
      category_id: string | null;
      tags: string[] | null;
      is_featured: boolean;
      published_at: string | null;
    }>();
  if (!existing) return { ok: false, error: "La noticia no existe." };

  const limits = PLAN_LIMITS[ctx.club.plan_type];
  const { slugManual: _ignoredSlugManual, ...rawRest } = parsed.data;
  void _ignoredSlugManual;

  const existingPhotos = resolveNewsPhotos(existing);
  const newPhotos = rawRest.gallery_images ?? [];
  const allowedMax = Math.max(limits.newsPhotosPerNews, existingPhotos.length);
  if (newPhotos.length > allowedMax) {
    return {
      ok: false,
      error: `Tu plan actual permite hasta ${limits.newsPhotosPerNews} ${limits.newsPhotosPerNews === 1 ? "foto" : "fotos"} por noticia.`,
    };
  }

  // En downgrade a Plan Base preservamos categorías, etiquetas, destacado y fecha programada previos.
  const rest = {
    ...rawRest,
    category_id: limits.canUseNewsCategoriesAndTags
      ? rawRest.category_id
      : existing.category_id,
    tags: limits.canUseNewsCategoriesAndTags
      ? rawRest.tags
      : (existing.tags ?? []),
    is_featured: limits.canFeatureNews
      ? rawRest.is_featured
      : existing.is_featured,
    published_at: limits.canScheduleNews
      ? rawRest.published_at
      : rawRest.published_at &&
          Date.parse(rawRest.published_at) > Date.now() + 60_000
        ? existing.published_at ??
          (rawRest.is_published ? new Date().toISOString() : null)
        : rawRest.published_at,
  };

  if (rest.category_id) {
    const { data: cat } = await ctx.supabase
      .from("news_categories")
      .select("id")
      .eq("id", rest.category_id)
      .eq("club_id", clubId)
      .maybeSingle();
    if (!cat) {
      return {
        ok: false,
        error: "La categoría seleccionada no pertenece a este club.",
      };
    }
  }

  // Al editar, preservamos el slug publicado para no romper enlaces compartidos.
  const { error } = await ctx.supabase
    .from("news")
    .update({ ...rest, slug: existing.slug })
    .eq("id", newsId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const newPhotoSet = new Set(newPhotos);
  const removedUrls = existingPhotos.filter((u) => !newPhotoSet.has(u));
  if (removedUrls.length > 0) {
    await removeManagedAssets(ctx.supabase, removedUrls, clubId, "news");
  }

  refreshNoticias(clubId, ctx.club.slug);
  return { ok: true, message: "Noticia actualizada." };
}

export async function toggleNewsPublished(
  clubId: string,
  newsId: string,
  publish: boolean
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(newsId)) {
    return { ok: false, error: "Identificador de noticia inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("news")
    .select("id, published_at")
    .eq("id", newsId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; published_at: string | null }>();
  if (!existing) return { ok: false, error: "La noticia no existe." };

  const patch: { is_published: boolean; published_at?: string } = {
    is_published: publish,
  };
  if (publish && !existing.published_at) {
    patch.published_at = new Date().toISOString();
  }

  const { error } = await ctx.supabase
    .from("news")
    .update(patch)
    .eq("id", newsId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshNoticias(clubId);
  return {
    ok: true,
    message: publish ? "Noticia publicada." : "Noticia pasada a borrador.",
  };
}

export async function deleteNews(
  clubId: string,
  newsId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(newsId)) {
    return { ok: false, error: "Identificador de noticia inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("news")
    .select("id, image_url, gallery_images")
    .eq("id", newsId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      image_url: string | null;
      gallery_images: string[] | null;
    }>();
  if (!existing) return { ok: false, error: "La noticia no existe." };

  const { error } = await ctx.supabase
    .from("news")
    .delete()
    .eq("id", newsId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const allImages = resolveNewsPhotos(existing);
  if (allImages.length > 0) {
    await removeManagedAssets(ctx.supabase, allImages, clubId, "news");
  }

  refreshNoticias(clubId, ctx.club.slug);
  return { ok: true, message: "Noticia eliminada." };
}

export async function updateDefaultNewsCover(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseDefaultNewsCoverForm(formData);
  if (!parsed.ok) return parsed;

  const { error } = await ctx.supabase
    .from("clubs")
    .update({
      default_news_image_mode: parsed.data.mode,
      default_news_image_url: parsed.data.url,
    })
    .eq("id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  if (
    ctx.club.default_news_image_url &&
    ctx.club.default_news_image_url !== parsed.data.url
  ) {
    await removeManagedAssets(
      ctx.supabase,
      [ctx.club.default_news_image_url],
      clubId,
      "news"
    );
  }

  refreshNoticias(clubId, ctx.club.slug);
  return { ok: true, message: "Portada por defecto actualizada." };
}
