"use server";

import { revalidatePath } from "next/cache";
import {
  getWritableClubContext,
  isValidUuid,
  type ClubAccessContext,
} from "@/lib/auth-guard";
import {
  SPONSOR_CATEGORY_COLUMNS,
  type SponsorCategory,
} from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { removeManagedAssets } from "@/lib/storage";
import {
  parseAboutBlockForm,
  parseAuthorityForm,
  parseClubContactForm,
  parseHistoryMilestoneForm,
  parseMembershipInfoForm,
  parseSponsorCategoryForm,
  parseSponsorForm,
  translateError,
  type ActionResult,
} from "@/lib/validation";

function refreshClub(clubId: string) {
  revalidatePath(`/admin/club/${clubId}`, "layout");
}

type OrderedTable =
  | "club_authorities"
  | "club_about_blocks"
  | "club_history_milestones"
  | "sponsor_categories"
  | "sponsors";

async function normalizeOrder(
  ctx: ClubAccessContext,
  table: OrderedTable,
  rows: { id: string; display_order: number }[]
) {
  for (let i = 0; i < rows.length; i++) {
    const expected = i + 1;
    if (rows[i].display_order !== expected) {
      await ctx.supabase
        .from(table)
        .update({ display_order: expected })
        .eq("id", rows[i].id);
    }
  }
}

async function listOrdered(
  ctx: ClubAccessContext,
  table: OrderedTable,
  clubId: string,
  sponsorCategoryId?: string | null
) {
  let query = ctx.supabase
    .from(table)
    .select("id, display_order")
    .eq("club_id", clubId);

  if (table === "sponsors" && sponsorCategoryId !== undefined) {
    query =
      sponsorCategoryId === null
        ? query.is("sponsor_category_id", null)
        : query.eq("sponsor_category_id", sponsorCategoryId);
  }

  const { data } = await query
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<{ id: string; display_order: number }[]>();

  return data ?? [];
}

async function moveRow(
  clubId: string,
  table: OrderedTable,
  itemId: string,
  direction: "up" | "down",
  sponsorCategoryId?: string | null
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(itemId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const current = await listOrdered(ctx, table, clubId, sponsorCategoryId);
  const idx = current.findIndex((r) => r.id === itemId);
  if (idx === -1) return { ok: false, error: "El registro no existe." };

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= current.length) return { ok: true };

  const reordered = [...current];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(targetIdx, 0, moved);

  await normalizeOrder(ctx, table, reordered);
  refreshClub(clubId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Club — Autoridades
// ---------------------------------------------------------------------

export async function createAuthority(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseAuthorityForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listOrdered(ctx, "club_authorities", clubId);
  const { error } = await ctx.supabase.from("club_authorities").insert({
    club_id: clubId,
    ...parsed.data,
    display_order: current.length + 1,
  });
  if (error) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "club_authorities", current);
  refreshClub(clubId);
  return { ok: true, message: "Autoridad agregada." };
}

export async function updateAuthority(
  clubId: string,
  authorityId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(authorityId)) {
    return { ok: false, error: "Identificador de autoridad inválido." };
  }

  const parsed = parseAuthorityForm(formData);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("club_authorities")
    .select("id, photo_url")
    .eq("id", authorityId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; photo_url: string | null }>();
  if (!existing) return { ok: false, error: "La autoridad no existe." };

  const { error } = await ctx.supabase
    .from("club_authorities")
    .update(parsed.data)
    .eq("id", authorityId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  if (existing.photo_url && existing.photo_url !== parsed.data.photo_url) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.photo_url],
      clubId,
      "authorities"
    );
  }

  refreshClub(clubId);
  return { ok: true, message: "Autoridad actualizada." };
}

export async function deleteAuthority(
  clubId: string,
  authorityId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(authorityId)) {
    return { ok: false, error: "Identificador de autoridad inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("club_authorities")
    .select("id, photo_url")
    .eq("id", authorityId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; photo_url: string | null }>();
  if (!existing) return { ok: false, error: "La autoridad no existe." };

  const { error } = await ctx.supabase
    .from("club_authorities")
    .delete()
    .eq("id", authorityId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listOrdered(ctx, "club_authorities", clubId);
  await normalizeOrder(ctx, "club_authorities", remaining);
  await removeManagedAssets(
    ctx.supabase,
    [existing.photo_url],
    clubId,
    "authorities"
  );

  refreshClub(clubId);
  return { ok: true, message: "Autoridad eliminada." };
}

export async function moveAuthority(
  clubId: string,
  authorityId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  return moveRow(clubId, "club_authorities", authorityId, direction);
}

// ---------------------------------------------------------------------
// Club — Quiénes Somos (Bloques de texto)
// ---------------------------------------------------------------------

export async function createAboutBlock(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseAboutBlockForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listOrdered(ctx, "club_about_blocks", clubId);
  const { error } = await ctx.supabase.from("club_about_blocks").insert({
    club_id: clubId,
    ...parsed.data,
    display_order: current.length + 1,
  });
  if (error) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "club_about_blocks", current);
  refreshClub(clubId);
  return { ok: true, message: "Bloque agregado." };
}

export async function updateAboutBlock(
  clubId: string,
  blockId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(blockId)) {
    return { ok: false, error: "Identificador de bloque inválido." };
  }

  const parsed = parseAboutBlockForm(formData);
  if (!parsed.ok) return parsed;

  const { error } = await ctx.supabase
    .from("club_about_blocks")
    .update(parsed.data)
    .eq("id", blockId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Bloque actualizado." };
}

export async function deleteAboutBlock(
  clubId: string,
  blockId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(blockId)) {
    return { ok: false, error: "Identificador de bloque inválido." };
  }

  const { error } = await ctx.supabase
    .from("club_about_blocks")
    .delete()
    .eq("id", blockId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listOrdered(ctx, "club_about_blocks", clubId);
  await normalizeOrder(ctx, "club_about_blocks", remaining);

  refreshClub(clubId);
  return { ok: true, message: "Bloque eliminado." };
}

export async function moveAboutBlock(
  clubId: string,
  blockId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  return moveRow(clubId, "club_about_blocks", blockId, direction);
}

// ---------------------------------------------------------------------
// Club — Historia (Hitos cronológicos)
// ---------------------------------------------------------------------

export async function createHistoryMilestone(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseHistoryMilestoneForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listOrdered(ctx, "club_history_milestones", clubId);
  const limit = PLAN_LIMITS[ctx.club.plan_type].historyMilestones;
  if (limit !== null && current.length >= limit) {
    return {
      ok: false,
      error: `Alcanzaste el límite de ${limit} hitos históricos de tu plan actual. Pasá al Plan Pro para cargar hitos ilimitados.`,
    };
  }

  const { error } = await ctx.supabase.from("club_history_milestones").insert({
    club_id: clubId,
    ...parsed.data,
    display_order: current.length + 1,
  });
  if (error) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "club_history_milestones", current);
  refreshClub(clubId);
  return { ok: true, message: "Hito histórico agregado." };
}

export async function updateHistoryMilestone(
  clubId: string,
  milestoneId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(milestoneId)) {
    return { ok: false, error: "Identificador de hito inválido." };
  }

  const parsed = parseHistoryMilestoneForm(formData);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("club_history_milestones")
    .select("id, image_url")
    .eq("id", milestoneId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; image_url: string | null }>();
  if (!existing) return { ok: false, error: "El hito no existe." };

  const { error } = await ctx.supabase
    .from("club_history_milestones")
    .update(parsed.data)
    .eq("id", milestoneId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  if (existing.image_url && existing.image_url !== parsed.data.image_url) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.image_url],
      clubId,
      "history"
    );
  }

  refreshClub(clubId);
  return { ok: true, message: "Hito histórico actualizado." };
}

export async function deleteHistoryMilestone(
  clubId: string,
  milestoneId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(milestoneId)) {
    return { ok: false, error: "Identificador de hito inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("club_history_milestones")
    .select("id, image_url")
    .eq("id", milestoneId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; image_url: string | null }>();
  if (!existing) return { ok: false, error: "El hito no existe." };

  const { error } = await ctx.supabase
    .from("club_history_milestones")
    .delete()
    .eq("id", milestoneId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listOrdered(ctx, "club_history_milestones", clubId);
  await normalizeOrder(ctx, "club_history_milestones", remaining);
  await removeManagedAssets(
    ctx.supabase,
    [existing.image_url],
    clubId,
    "history"
  );

  refreshClub(clubId);
  return { ok: true, message: "Hito histórico eliminado." };
}

export async function moveHistoryMilestone(
  clubId: string,
  milestoneId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  return moveRow(clubId, "club_history_milestones", milestoneId, direction);
}

// ---------------------------------------------------------------------
// Club — Contacto
// ---------------------------------------------------------------------

export async function upsertClubContact(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseClubContactForm(formData);
  if (!parsed.ok) return parsed;

  const { error } = await ctx.supabase.from("club_contact").upsert(
    {
      club_id: clubId,
      ...parsed.data,
    },
    { onConflict: "club_id" }
  );
  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Datos de contacto guardados." };
}

// ---------------------------------------------------------------------
// Socios (membership_info)
// ---------------------------------------------------------------------

export async function upsertMembershipInfo(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseMembershipInfoForm(formData);
  if (!parsed.ok) return parsed;

  const { error } = await ctx.supabase.from("membership_info").upsert(
    {
      club_id: clubId,
      ...parsed.data,
    },
    { onConflict: "club_id" }
  );
  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Información de socios guardada." };
}

// ---------------------------------------------------------------------
// Sponsors — Categorías
// ---------------------------------------------------------------------

async function hasDuplicateCategoryName(
  ctx: ClubAccessContext,
  clubId: string,
  name: string,
  excludeId?: string
): Promise<boolean> {
  const { data } = await ctx.supabase
    .from("sponsor_categories")
    .select("id, name")
    .eq("club_id", clubId);
  const needle = name.trim().toLowerCase();
  return (data ?? []).some(
    (c) =>
      c.id !== excludeId && String(c.name).trim().toLowerCase() === needle
  );
}

export async function createSponsorCategory(
  clubId: string,
  formData: FormData
): Promise<ActionResult<SponsorCategory>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseSponsorCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listOrdered(ctx, "sponsor_categories", clubId);
  const limit = PLAN_LIMITS[ctx.club.plan_type].sponsorCategories;
  if (current.length >= limit) {
    return {
      ok: false,
      error:
        ctx.club.plan_type === "BASICO"
          ? `Alcanzaste el límite de ${limit} categoría de sponsors del Plan Básico. Pasá al Plan Pro para crear hasta ${PLAN_LIMITS.PRO.sponsorCategories}.`
          : `Alcanzaste el máximo de ${limit} categorías de sponsors.`,
    };
  }

  if (await hasDuplicateCategoryName(ctx, clubId, parsed.data.name)) {
    return {
      ok: false,
      error: "Ya existe una categoría de sponsors con ese nombre.",
    };
  }

  const { data, error } = await ctx.supabase
    .from("sponsor_categories")
    .insert({
      club_id: clubId,
      name: parsed.data.name,
      display_order: current.length + 1,
    })
    .select(SPONSOR_CATEGORY_COLUMNS)
    .single<SponsorCategory>();
  if (error || !data) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "sponsor_categories", current);
  refreshClub(clubId);
  return { ok: true, message: "Categoría de sponsors creada.", data };
}

export async function updateSponsorCategory(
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

  const parsed = parseSponsorCategoryForm(formData);
  if (!parsed.ok) return parsed;

  if (
    await hasDuplicateCategoryName(ctx, clubId, parsed.data.name, categoryId)
  ) {
    return {
      ok: false,
      error: "Ya existe una categoría de sponsors con ese nombre.",
    };
  }

  const { error } = await ctx.supabase
    .from("sponsor_categories")
    .update({ name: parsed.data.name })
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Categoría actualizada." };
}

export async function deleteSponsorCategory(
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
    .from("sponsors")
    .select("id", { count: "exact", head: true })
    .eq("club_id", clubId)
    .eq("sponsor_category_id", categoryId);

  if (count && count > 0) {
    return {
      ok: false,
      error: `No podés eliminar esta categoría porque tiene ${count} ${count === 1 ? "sponsor asignado" : "sponsors asignados"}.`,
    };
  }

  const { error } = await ctx.supabase
    .from("sponsor_categories")
    .delete()
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listOrdered(ctx, "sponsor_categories", clubId);
  await normalizeOrder(ctx, "sponsor_categories", remaining);

  refreshClub(clubId);
  return { ok: true, message: "Categoría eliminada." };
}

export async function moveSponsorCategory(
  clubId: string,
  categoryId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  return moveRow(clubId, "sponsor_categories", categoryId, direction);
}

// ---------------------------------------------------------------------
// Sponsors — Ítems
// ---------------------------------------------------------------------

export async function createSponsor(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseSponsorForm(formData);
  if (!parsed.ok) return parsed;

  const { count: totalCount } = await ctx.supabase
    .from("sponsors")
    .select("id", { count: "exact", head: true })
    .eq("club_id", clubId);

  const limit = PLAN_LIMITS[ctx.club.plan_type].sponsorsTotal;
  if ((totalCount ?? 0) >= limit) {
    return {
      ok: false,
      error:
        ctx.club.plan_type === "BASICO"
          ? `Alcanzaste el límite de ${limit} sponsors del Plan Básico. Pasá al Plan Pro para cargar hasta ${PLAN_LIMITS.PRO.sponsorsTotal}.`
          : `Alcanzaste el máximo de ${limit} sponsors.`,
    };
  }

  const { data: category } = await ctx.supabase
    .from("sponsor_categories")
    .select("id")
    .eq("id", parsed.data.sponsor_category_id)
    .eq("club_id", clubId)
    .maybeSingle();
  if (!category) {
    return {
      ok: false,
      error: "La categoría seleccionada no pertenece a este club.",
    };
  }

  const inCategory = await listOrdered(
    ctx,
    "sponsors",
    clubId,
    parsed.data.sponsor_category_id
  );

  const { error } = await ctx.supabase.from("sponsors").insert({
    club_id: clubId,
    ...parsed.data,
    display_order: inCategory.length + 1,
  });
  if (error) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "sponsors", inCategory);
  refreshClub(clubId);
  return { ok: true, message: "Sponsor agregado." };
}

export async function updateSponsor(
  clubId: string,
  sponsorId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(sponsorId)) {
    return { ok: false, error: "Identificador de sponsor inválido." };
  }

  const parsed = parseSponsorForm(formData);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("sponsors")
    .select("id, sponsor_category_id, logo_url")
    .eq("id", sponsorId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      sponsor_category_id: string | null;
      logo_url: string | null;
    }>();
  if (!existing) return { ok: false, error: "El sponsor no existe." };

  const { data: category } = await ctx.supabase
    .from("sponsor_categories")
    .select("id")
    .eq("id", parsed.data.sponsor_category_id)
    .eq("club_id", clubId)
    .maybeSingle();
  if (!category) {
    return {
      ok: false,
      error: "La categoría seleccionada no pertenece a este club.",
    };
  }

  const categoryChanged =
    existing.sponsor_category_id !== parsed.data.sponsor_category_id;

  const updatePayload: Record<string, string | number | null> = {
    ...parsed.data,
  };
  if (categoryChanged) {
    const destRows = await listOrdered(
      ctx,
      "sponsors",
      clubId,
      parsed.data.sponsor_category_id
    );
    updatePayload.display_order = destRows.length + 1;
  }

  const { error } = await ctx.supabase
    .from("sponsors")
    .update(updatePayload)
    .eq("id", sponsorId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  if (categoryChanged) {
    const prevRows = await listOrdered(
      ctx,
      "sponsors",
      clubId,
      existing.sponsor_category_id
    );
    await normalizeOrder(ctx, "sponsors", prevRows);
  }

  if (existing.logo_url && existing.logo_url !== parsed.data.logo_url) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.logo_url],
      clubId,
      "sponsors"
    );
  }

  refreshClub(clubId);
  return { ok: true, message: "Sponsor actualizado." };
}

export async function deleteSponsor(
  clubId: string,
  sponsorId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(sponsorId)) {
    return { ok: false, error: "Identificador de sponsor inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("sponsors")
    .select("id, sponsor_category_id, logo_url")
    .eq("id", sponsorId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      sponsor_category_id: string | null;
      logo_url: string | null;
    }>();
  if (!existing) return { ok: false, error: "El sponsor no existe." };

  const { error } = await ctx.supabase
    .from("sponsors")
    .delete()
    .eq("id", sponsorId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listOrdered(
    ctx,
    "sponsors",
    clubId,
    existing.sponsor_category_id
  );
  await normalizeOrder(ctx, "sponsors", remaining);
  await removeManagedAssets(
    ctx.supabase,
    [existing.logo_url],
    clubId,
    "sponsors"
  );

  refreshClub(clubId);
  return { ok: true, message: "Sponsor eliminado." };
}

export async function moveSponsor(
  clubId: string,
  sponsorId: string,
  sponsorCategoryId: string | null,
  direction: "up" | "down"
): Promise<ActionResult> {
  return moveRow(clubId, "sponsors", sponsorId, direction, sponsorCategoryId);
}
