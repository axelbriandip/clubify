"use server";

import { revalidatePath } from "next/cache";
import {
  getWritableClubContext,
  isValidUuid,
  type ClubAccessContext,
} from "@/lib/auth-guard";
import { NEWS_CATEGORY_COLUMNS, type NewsCategory } from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { removeManagedAssets } from "@/lib/storage";
import {
  parseNewsCategoryForm,
  parseNewsForm,
  translateError,
  type ActionResult,
} from "@/lib/validation";

function refreshNoticias(clubId: string) {
  revalidatePath(`/admin/club/${clubId}`, "layout");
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

  const { data: existing } = await ctx.supabase
    .from("news_categories")
    .select("id, name, slug")
    .eq("club_id", clubId);

  const list = existing ?? [];
  const limit = PLAN_LIMITS[ctx.club.plan_type].newsCategories;
  if (limit !== null && list.length >= limit) {
    return {
      ok: false,
      error: `Alcanzaste el límite de ${limit} categorías de noticias del Plan Básico. Pasá al Plan Pro para crear categorías ilimitadas.`,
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

  // Tope sobre TODAS las filas de `public.news` del club (publicadas, programadas y borradores).
  const { count } = await ctx.supabase
    .from("news")
    .select("id", { count: "exact", head: true })
    .eq("club_id", clubId);

  const limit = PLAN_LIMITS[ctx.club.plan_type].activeNews;
  if (limit !== null && (count ?? 0) >= limit) {
    return {
      ok: false,
      error: `Alcanzaste el límite de ${limit} noticias del Plan Básico. Eliminá una noticia para crear otra o pasá al Plan Pro.`,
    };
  }

  if (parsed.data.category_id) {
    const { data: cat } = await ctx.supabase
      .from("news_categories")
      .select("id")
      .eq("id", parsed.data.category_id)
      .eq("club_id", clubId)
      .maybeSingle();
    if (!cat) {
      return {
        ok: false,
        error: "La categoría seleccionada no pertenece a este club.",
      };
    }
  }

  const { slugManual, ...rest } = parsed.data;
  const finalSlug = slugManual
    ? rest.slug
    : await resolveUniqueNewsSlug(ctx, clubId, rest.slug);

  const { error } = await ctx.supabase.from("news").insert({
    club_id: clubId,
    ...rest,
    slug: finalSlug,
  });
  if (error) return { ok: false, error: translateError(error) };

  refreshNoticias(clubId);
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
    .select("id, image_url")
    .eq("id", newsId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; image_url: string | null }>();
  if (!existing) return { ok: false, error: "La noticia no existe." };

  if (parsed.data.category_id) {
    const { data: cat } = await ctx.supabase
      .from("news_categories")
      .select("id")
      .eq("id", parsed.data.category_id)
      .eq("club_id", clubId)
      .maybeSingle();
    if (!cat) {
      return {
        ok: false,
        error: "La categoría seleccionada no pertenece a este club.",
      };
    }
  }

  const { slugManual, ...rest } = parsed.data;
  const finalSlug = slugManual
    ? rest.slug
    : await resolveUniqueNewsSlug(ctx, clubId, rest.slug, newsId);

  const { error } = await ctx.supabase
    .from("news")
    .update({ ...rest, slug: finalSlug })
    .eq("id", newsId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  if (existing.image_url && existing.image_url !== rest.image_url) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.image_url],
      clubId,
      "news"
    );
  }

  refreshNoticias(clubId);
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
    .select("id, image_url")
    .eq("id", newsId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; image_url: string | null }>();
  if (!existing) return { ok: false, error: "La noticia no existe." };

  const { error } = await ctx.supabase
    .from("news")
    .delete()
    .eq("id", newsId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  await removeManagedAssets(ctx.supabase, [existing.image_url], clubId, "news");

  refreshNoticias(clubId);
  return { ok: true, message: "Noticia eliminada." };
}
