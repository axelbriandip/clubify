"use server";

import { revalidatePath } from "next/cache";
import {
  isValidUuid,
  requireClubAccess,
  type ClubAccessContext,
} from "@/lib/auth-guard";
import {
  CLUB_RIVAL_COLUMNS,
  HERO_SLIDE_COLUMNS,
  MATCH_CATEGORY_COLUMNS,
  type ClubRival,
  type HeroSlide,
  type MatchCategory,
} from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { removeManagedAssets } from "@/lib/storage";
import {
  MIN_PASSWORD_LENGTH,
  parseClubRivalForm,
  parseClubSettingsForm,
  parseHeroSlideForm,
  parseMatchCategoryForm,
  parseMatchForm,
  parseProfileFields,
  str,
  translateError,
  validatePassword,
  type ActionResult,
  type TeamSelection,
} from "@/lib/validation";

const HERO_MIN_SLIDES = 3;
const HERO_MAX_SLIDES = 5;

async function getWritableContext(
  clubId: string
): Promise<{ ok: true; ctx: ClubAccessContext } | { ok: false; error: string }> {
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

function refreshClub(clubId: string) {
  revalidatePath(`/admin/club/${clubId}`, "layout");
}

// ---------------------------------------------------------------------
// Mi Usuario
// ---------------------------------------------------------------------

export async function updateOwnProfile(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  // Enviar únicamente las 4 columnas permitidas por `trg_protect_profile_columns`.
  const fields = parseProfileFields(formData);
  const { error } = await ctx.supabase
    .from("profiles")
    .update({
      first_name: fields.first_name,
      last_name: fields.last_name,
      job_title: fields.job_title,
      phone: fields.phone,
    })
    .eq("id", ctx.user.id);

  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Tus datos fueron actualizados." };
}

export async function changeOwnPassword(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const password = str(formData, "password");
  const confirm = str(formData, "confirm_password");

  const passwordError = validatePassword(password);
  if (passwordError) return { ok: false, error: passwordError };

  if (password !== confirm) {
    return { ok: false, error: "Las contraseñas no coinciden." };
  }

  if (password!.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    };
  }

  const { error } = await ctx.supabase.auth.updateUser({
    password: password!,
  });
  if (error) return { ok: false, error: translateError(error) };

  return { ok: true, message: "Contraseña actualizada correctamente." };
}

// ---------------------------------------------------------------------
// Ajustes del Club
// ---------------------------------------------------------------------

export async function updateClubSettings(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseClubSettingsForm(formData, {
    canEditSlug: ctx.isSuperAdmin,
  });
  if (!parsed.ok) return parsed;

  const payload = parsed.data;
  const nextVisibleSections = {
    ...(payload.visible_sections ?? {}),
  };
  delete nextVisibleSections.sponsors;

  const updateData: Record<string, unknown> = {
    name: payload.name,
    short_name: payload.short_name,
    logo_original_url: payload.logo_original_url,
    logo_white_url: payload.logo_white_url,
    logo_black_url: payload.logo_black_url,
    section_banner_url: payload.section_banner_url,
    section_banners: payload.section_banners,
    primary_color: payload.primary_color,
    secondary_color: payload.secondary_color,
    locale: payload.locale,
    timezone: payload.timezone,
    default_theme: payload.default_theme,
    logo_on_light: payload.logo_on_light,
    logo_on_dark: payload.logo_on_dark,
    footer_tagline: payload.footer_tagline,
    visible_sections: nextVisibleSections,
  };
  // Crítico por `trg_protect_club_columns`: solo SUPERADMIN envía `slug`.
  if (ctx.isSuperAdmin && payload.slug !== undefined) {
    updateData.slug = payload.slug;
  }

  const { error } = await ctx.supabase
    .from("clubs")
    .update(updateData)
    .eq("id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const newUrls = new Set(
    [
      payload.logo_original_url,
      payload.logo_white_url,
      payload.logo_black_url,
    ].filter((u): u is string => Boolean(u))
  );
  const oldUrls = [
    ctx.club.logo_original_url,
    ctx.club.logo_white_url,
    ctx.club.logo_black_url,
  ]
    .filter((u): u is string => Boolean(u))
    .filter((u) => !newUrls.has(u));

  await removeManagedAssets(ctx.supabase, oldUrls, clubId, "logos");

  // Limpieza segura en `{clubId}/banners/`: solo borrar URLs que ya no se usen
  // en ningún slot de `section_banners` ni en `section_banner_url`.
  const oldBannerUrls = new Set<string>();
  if (ctx.club.section_banner_url) {
    oldBannerUrls.add(ctx.club.section_banner_url);
  }
  if (ctx.club.section_banners && typeof ctx.club.section_banners === "object") {
    for (const slot of Object.values(ctx.club.section_banners)) {
      if (slot?.url) oldBannerUrls.add(slot.url);
    }
  }

  const stillUsedBannerUrls = new Set<string>();
  if (payload.section_banner_url) {
    stillUsedBannerUrls.add(payload.section_banner_url);
  }
  for (const slot of Object.values(payload.section_banners)) {
    if (slot?.url) stillUsedBannerUrls.add(slot.url);
  }

  const unusedBannerUrls = Array.from(oldBannerUrls).filter(
    (u) => !stillUsedBannerUrls.has(u)
  );
  if (unusedBannerUrls.length > 0) {
    await removeManagedAssets(ctx.supabase, unusedBannerUrls, clubId, "banners");
  }

  // Sincroniza snapshots en `matches` donde jugó el propio club si cambió nombre o escudo principal.
  const prevOwnNames = Array.from(
    new Set([ctx.club.short_name, ctx.club.name].filter((v): v is string => Boolean(v)))
  );
  const newOwnName = payload.short_name || payload.name;
  const ownNameChanged = newOwnName !== (ctx.club.short_name || ctx.club.name);
  const ownLogoChanged = payload.logo_original_url !== ctx.club.logo_original_url;

  if ((ownNameChanged || ownLogoChanged) && prevOwnNames.length > 0) {
    await Promise.all([
      ctx.supabase
        .from("matches")
        .update({
          home_name: newOwnName,
          home_logo_url: payload.logo_original_url,
        })
        .eq("club_id", clubId)
        .is("home_rival_id", null)
        .in("home_name", prevOwnNames),
      ctx.supabase
        .from("matches")
        .update({
          away_name: newOwnName,
          away_logo_url: payload.logo_original_url,
        })
        .eq("club_id", clubId)
        .is("away_rival_id", null)
        .in("away_name", prevOwnNames),
    ]);
  }

  refreshClub(clubId);
  revalidatePath(`/${payload.slug ?? ctx.club.slug}`, "layout");
  if (ctx.isSuperAdmin) revalidatePath("/superadmin", "layout");
  return { ok: true, message: "Ajustes del club guardados." };
}

// ---------------------------------------------------------------------
// Inicio — Hero Slides (mínimo 3, máximo 5)
// ---------------------------------------------------------------------

async function listHeroSlides(ctx: ClubAccessContext, clubId: string) {
  const { data } = await ctx.supabase
    .from("hero_slides")
    .select(HERO_SLIDE_COLUMNS)
    .eq("club_id", clubId)
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<HeroSlide[]>();
  return data ?? [];
}

async function normalizeHeroOrders(
  ctx: ClubAccessContext,
  slides: { id: string; display_order: number }[]
) {
  for (let i = 0; i < slides.length; i++) {
    const expected = i + 1;
    if (slides[i].display_order !== expected) {
      await ctx.supabase
        .from("hero_slides")
        .update({ display_order: expected })
        .eq("id", slides[i].id);
    }
  }
}

export async function createHeroSlide(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseHeroSlideForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listHeroSlides(ctx, clubId);
  if (current.length >= HERO_MAX_SLIDES) {
    return {
      ok: false,
      error: `Ya alcanzaste el máximo permitido de ${HERO_MAX_SLIDES} slides.`,
    };
  }

  const nextOrder = current.length + 1;
  const { error } = await ctx.supabase.from("hero_slides").insert({
    club_id: clubId,
    ...parsed.data,
    display_order: nextOrder,
  });
  if (error) return { ok: false, error: translateError(error) };

  await normalizeHeroOrders(ctx, current);
  refreshClub(clubId);
  return { ok: true, message: "Slide agregado." };
}

export async function updateHeroSlide(
  clubId: string,
  slideId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(slideId)) {
    return { ok: false, error: "Identificador de slide inválido." };
  }

  const parsed = parseHeroSlideForm(formData);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("hero_slides")
    .select("id, image_url")
    .eq("id", slideId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; image_url: string | null }>();
  if (!existing) return { ok: false, error: "El slide no existe." };

  const { error } = await ctx.supabase
    .from("hero_slides")
    .update(parsed.data)
    .eq("id", slideId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  if (existing.image_url && existing.image_url !== parsed.data.image_url) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.image_url],
      clubId,
      "hero"
    );
  }

  refreshClub(clubId);
  return { ok: true, message: "Slide actualizado." };
}

export async function deleteHeroSlide(
  clubId: string,
  slideId: string
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(slideId)) {
    return { ok: false, error: "Identificador de slide inválido." };
  }

  const current = await listHeroSlides(ctx, clubId);
  if (current.length <= HERO_MIN_SLIDES) {
    return {
      ok: false,
      error: `El Hero debe tener al menos ${HERO_MIN_SLIDES} slides. Podés editarlo o reemplazar su imagen.`,
    };
  }

  const target = current.find((s) => s.id === slideId);
  if (!target) return { ok: false, error: "El slide no existe." };

  const { error } = await ctx.supabase
    .from("hero_slides")
    .delete()
    .eq("id", slideId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = current.filter((s) => s.id !== slideId);
  await normalizeHeroOrders(ctx, remaining);
  await removeManagedAssets(ctx.supabase, [target.image_url], clubId, "hero");

  refreshClub(clubId);
  return { ok: true, message: "Slide eliminado." };
}

export async function moveHeroSlide(
  clubId: string,
  slideId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(slideId)) {
    return { ok: false, error: "Identificador de slide inválido." };
  }

  const current = await listHeroSlides(ctx, clubId);
  const index = current.findIndex((s) => s.id === slideId);
  if (index === -1) return { ok: false, error: "El slide no existe." };

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= current.length) {
    return { ok: true };
  }

  const reordered = [...current];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(swapWith, 0, moved);

  await normalizeHeroOrders(ctx, reordered);
  refreshClub(clubId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Inicio — Catálogo de Clubes Rivales
// ---------------------------------------------------------------------

export async function createClubRival(
  clubId: string,
  formData: FormData
): Promise<ActionResult<ClubRival>> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseClubRivalForm(formData);
  if (!parsed.ok) return parsed;

  const { data, error } = await ctx.supabase
    .from("club_rivals")
    .insert({ club_id: clubId, ...parsed.data })
    .select(CLUB_RIVAL_COLUMNS)
    .single<ClubRival>();
  if (error || !data) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Club rival agregado.", data };
}

export async function updateClubRival(
  clubId: string,
  rivalId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(rivalId)) {
    return { ok: false, error: "Identificador de club rival inválido." };
  }

  const parsed = parseClubRivalForm(formData);
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("club_rivals")
    .select("id, logo_url")
    .eq("id", rivalId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; logo_url: string | null }>();
  if (!existing) return { ok: false, error: "El club rival no existe." };

  const { error } = await ctx.supabase
    .from("club_rivals")
    .update(parsed.data)
    .eq("id", rivalId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  // Sincronizar snapshots en matches que referencian a este rival.
  await Promise.all([
    ctx.supabase
      .from("matches")
      .update({
        home_name: parsed.data.name,
        home_logo_url: parsed.data.logo_url,
      })
      .eq("club_id", clubId)
      .eq("home_rival_id", rivalId),
    ctx.supabase
      .from("matches")
      .update({
        away_name: parsed.data.name,
        away_logo_url: parsed.data.logo_url,
      })
      .eq("club_id", clubId)
      .eq("away_rival_id", rivalId),
  ]);

  if (existing.logo_url && existing.logo_url !== parsed.data.logo_url) {
    await removeManagedAssets(ctx.supabase, [existing.logo_url], clubId, "rivals");
  }

  refreshClub(clubId);
  return { ok: true, message: "Club rival actualizado." };
}

export async function deleteClubRival(
  clubId: string,
  rivalId: string
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(rivalId)) {
    return { ok: false, error: "Identificador de club rival inválido." };
  }

  const { data: usedIn } = await ctx.supabase
    .from("matches")
    .select("display_order")
    .eq("club_id", clubId)
    .or(`home_rival_id.eq.${rivalId},away_rival_id.eq.${rivalId}`)
    .order("display_order", { ascending: true });

  if (usedIn && usedIn.length > 0) {
    const blocks = usedIn.map((m) => `#${m.display_order}`).join(", ");
    return {
      ok: false,
      error: `No podés eliminar este club porque está asignado en el Bloque ${blocks}.`,
    };
  }

  const { data: existing } = await ctx.supabase
    .from("club_rivals")
    .select("id, logo_url")
    .eq("id", rivalId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; logo_url: string | null }>();
  if (!existing) return { ok: false, error: "El club rival no existe." };

  const { error } = await ctx.supabase
    .from("club_rivals")
    .delete()
    .eq("id", rivalId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  await removeManagedAssets(ctx.supabase, [existing.logo_url], clubId, "rivals");

  refreshClub(clubId);
  return { ok: true, message: "Club rival eliminado." };
}

// ---------------------------------------------------------------------
// Inicio — Catálogo de Categorías de Partidos
// ---------------------------------------------------------------------

export async function createMatchCategory(
  clubId: string,
  formData: FormData
): Promise<ActionResult<MatchCategory>> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseMatchCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const { data, error } = await ctx.supabase
    .from("match_categories")
    .insert({ club_id: clubId, name: parsed.data.name })
    .select(MATCH_CATEGORY_COLUMNS)
    .single<MatchCategory>();
  if (error || !data) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Categoría creada.", data };
}

export async function updateMatchCategory(
  clubId: string,
  categoryId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }

  const parsed = parseMatchCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const { error } = await ctx.supabase
    .from("match_categories")
    .update({ name: parsed.data.name })
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  await ctx.supabase
    .from("matches")
    .update({ category_name: parsed.data.name })
    .eq("club_id", clubId)
    .eq("match_category_id", categoryId);

  refreshClub(clubId);
  return { ok: true, message: "Categoría actualizada." };
}

export async function deleteMatchCategory(
  clubId: string,
  categoryId: string
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }

  const { data: usedIn } = await ctx.supabase
    .from("matches")
    .select("display_order")
    .eq("club_id", clubId)
    .eq("match_category_id", categoryId)
    .order("display_order", { ascending: true });

  if (usedIn && usedIn.length > 0) {
    const blocks = usedIn.map((m) => `#${m.display_order}`).join(", ");
    return {
      ok: false,
      error: `No podés eliminar esta categoría porque está asignada en el Bloque ${blocks}.`,
    };
  }

  const { error } = await ctx.supabase
    .from("match_categories")
    .delete()
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return { ok: true, message: "Categoría eliminada." };
}

// ---------------------------------------------------------------------
// Inicio — Partidos (3 slots independientes: 1, 2, 3)
// ---------------------------------------------------------------------

function isValidSlot(slot: number): slot is 1 | 2 | 3 {
  return slot === 1 || slot === 2 || slot === 3;
}

type ResolvedTeam = {
  rival_id: string | null;
  name: string;
  logo_url: string | null;
};

async function resolveTeamSnapshot(
  ctx: ClubAccessContext,
  clubId: string,
  selection: TeamSelection,
  legacyFallback: { name: string | null; logo_url: string | null } | null
): Promise<{ ok: true; team: ResolvedTeam } | { ok: false; error: string }> {
  if (selection.kind === "self") {
    return {
      ok: true,
      team: {
        rival_id: null,
        name: ctx.club.short_name || ctx.club.name,
        logo_url: ctx.club.logo_original_url,
      },
    };
  }
  if (selection.kind === "legacy") {
    if (!legacyFallback?.name) {
      return {
        ok: false,
        error: "Seleccioná un club válido para completar el partido.",
      };
    }
    return {
      ok: true,
      team: {
        rival_id: null,
        name: legacyFallback.name,
        logo_url: legacyFallback.logo_url,
      },
    };
  }

  const { data: rival } = await ctx.supabase
    .from("club_rivals")
    .select("id, name, logo_url")
    .eq("id", selection.rivalId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; name: string; logo_url: string | null }>();
  if (!rival) {
    return {
      ok: false,
      error: "El club rival seleccionado no pertenece a este club.",
    };
  }
  return {
    ok: true,
    team: {
      rival_id: rival.id,
      name: rival.name,
      logo_url: rival.logo_url,
    },
  };
}

export async function upsertMatchSlot(
  clubId: string,
  slotOrder: number,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidSlot(slotOrder)) {
    return { ok: false, error: "El bloque de partido debe ser 1, 2 o 3." };
  }

  const parsed = parseMatchForm(formData, ctx.club.timezone);
  if (!parsed.ok) return parsed;
  const input = parsed.data;

  const { data: existing } = await ctx.supabase
    .from("matches")
    .select("home_name, home_logo_url, away_name, away_logo_url")
    .eq("club_id", clubId)
    .eq("display_order", slotOrder)
    .maybeSingle<{
      home_name: string | null;
      home_logo_url: string | null;
      away_name: string | null;
      away_logo_url: string | null;
    }>();

  let categoryName: string | null = null;
  if (input.match_category_id) {
    const { data: category } = await ctx.supabase
      .from("match_categories")
      .select("id, name")
      .eq("id", input.match_category_id)
      .eq("club_id", clubId)
      .maybeSingle<{ id: string; name: string }>();
    if (!category) {
      return {
        ok: false,
        error: "La categoría seleccionada no pertenece a este club.",
      };
    }
    categoryName = category.name;
  }

  const [homeRes, awayRes] = await Promise.all([
    resolveTeamSnapshot(
      ctx,
      clubId,
      input.home,
      existing
        ? { name: existing.home_name, logo_url: existing.home_logo_url }
        : null
    ),
    resolveTeamSnapshot(
      ctx,
      clubId,
      input.away,
      existing
        ? { name: existing.away_name, logo_url: existing.away_logo_url }
        : null
    ),
  ]);
  if (!homeRes.ok) return homeRes;
  if (!awayRes.ok) return awayRes;

  const { error } = await ctx.supabase.from("matches").upsert(
    {
      club_id: clubId,
      display_order: slotOrder,
      match_type: input.match_type,
      match_category_id: input.match_category_id,
      category_name: categoryName,
      season: input.season,
      league: input.league,
      tournament: input.tournament,
      stage: input.stage,
      match_date: input.match_date,
      home_rival_id: homeRes.team.rival_id,
      home_name: homeRes.team.name,
      home_logo_url: homeRes.team.logo_url,
      home_goals: input.home_goals,
      away_rival_id: awayRes.team.rival_id,
      away_name: awayRes.team.name,
      away_logo_url: awayRes.team.logo_url,
      away_goals: input.away_goals,
    },
    { onConflict: "club_id,display_order" }
  );
  if (error) return { ok: false, error: translateError(error) };

  const keptUrls = new Set(
    [homeRes.team.logo_url, awayRes.team.logo_url].filter(
      (u): u is string => Boolean(u)
    )
  );
  const removedUrls = [existing?.home_logo_url, existing?.away_logo_url]
    .filter((u): u is string => Boolean(u))
    .filter((u) => !keptUrls.has(u));

  // Solo borra archivos legacy si pertenecen estrictamente a `{clubId}/matches/`
  await removeManagedAssets(ctx.supabase, removedUrls, clubId, "matches");

  refreshClub(clubId);
  return { ok: true, message: `Partido ${slotOrder} guardado.` };
}

export async function clearMatchSlot(
  clubId: string,
  slotOrder: number
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidSlot(slotOrder)) {
    return { ok: false, error: "El bloque de partido debe ser 1, 2 o 3." };
  }

  const { data: existing } = await ctx.supabase
    .from("matches")
    .select("home_logo_url, away_logo_url")
    .eq("club_id", clubId)
    .eq("display_order", slotOrder)
    .maybeSingle<{
      home_logo_url: string | null;
      away_logo_url: string | null;
    }>();

  const { error } = await ctx.supabase
    .from("matches")
    .delete()
    .eq("club_id", clubId)
    .eq("display_order", slotOrder);
  if (error) return { ok: false, error: translateError(error) };

  if (existing) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.home_logo_url, existing.away_logo_url],
      clubId,
      "matches"
    );
  }

  refreshClub(clubId);
  return { ok: true, message: `Bloque ${slotOrder} vaciado.` };
}

// ---------------------------------------------------------------------
// Inicio — Plantel destacado
// ---------------------------------------------------------------------

export async function updateFeaturedCategory(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!PLAN_LIMITS[ctx.club.plan_type].canShowFeaturedSquadOnHome) {
    return {
      ok: false,
      error:
        "El Plantel Destacado en el inicio está disponible a partir del Plan Club.",
    };
  }

  const rawCategoryId = str(formData, "featured_category_id");
  let featuredCategoryId: string | null = null;

  if (rawCategoryId) {
    if (!isValidUuid(rawCategoryId)) {
      return { ok: false, error: "La categoría seleccionada no es válida." };
    }
    const { data: category } = await ctx.supabase
      .from("categories")
      .select("id")
      .eq("id", rawCategoryId)
      .eq("club_id", clubId)
      .maybeSingle<{ id: string }>();

    if (!category) {
      return {
        ok: false,
        error: "La categoría elegida no existe o no pertenece al club.",
      };
    }
    featuredCategoryId = category.id;
  }

  const { error } = await ctx.supabase
    .from("clubs")
    .update({ featured_category_id: featuredCategoryId })
    .eq("id", clubId);

  if (error) return { ok: false, error: translateError(error) };

  refreshClub(clubId);
  return {
    ok: true,
    message: "Categoría destacada del inicio actualizada.",
  };
}
