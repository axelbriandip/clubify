"use server";

import { revalidatePath } from "next/cache";
import {
  getWritableClubContext,
  isValidUuid,
  type ClubAccessContext,
} from "@/lib/auth-guard";
import {
  DISCIPLINE_ROLE_COLUMNS,
  DISCIPLINE_ROLE_GROUP_COLUMNS,
  type CareerHistoryItem,
  type DisciplineRole,
  type DisciplineRoleGroup,
  type MemberType,
  type SquadMemberGender,
} from "@/lib/clubs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import type { SquadImportRowPayload } from "@/lib/squad-excel";
import { removeManagedAssets } from "@/lib/storage";
import {
  parseDisciplineForm,
  parseDisciplineRoleForm,
  parseDisciplineRoleGroupForm,
  parseSquadCategoryForm,
  parseSquadMemberForm,
  translateError,
  type ActionResult,
  type RoleSelection,
} from "@/lib/validation";

function refreshPlanteles(clubId: string) {
  revalidatePath(`/admin/club/${clubId}`, "layout");
}

async function normalizeOrder(
  ctx: ClubAccessContext,
  table:
    | "disciplines"
    | "categories"
    | "discipline_roles"
    | "discipline_role_groups",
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

async function listDisciplines(ctx: ClubAccessContext, clubId: string) {
  const { data } = await ctx.supabase
    .from("disciplines")
    .select("id, name, display_order")
    .eq("club_id", clubId)
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<{ id: string; name: string; display_order: number }[]>();
  return data ?? [];
}

async function listCategoriesInDiscipline(
  ctx: ClubAccessContext,
  clubId: string,
  disciplineId: string
) {
  const { data } = await ctx.supabase
    .from("categories")
    .select("id, name, display_order")
    .eq("club_id", clubId)
    .eq("discipline_id", disciplineId)
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<{ id: string; name: string; display_order: number }[]>();
  return data ?? [];
}

// ---------------------------------------------------------------------
// Disciplinas
// ---------------------------------------------------------------------

export async function createDiscipline(
  clubId: string,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseDisciplineForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listDisciplines(ctx, clubId);
  const limit = PLAN_LIMITS[ctx.club.plan_type].disciplines;
  if (limit !== null && current.length >= limit) {
    return {
      ok: false,
      error: `Alcanzaste el límite de ${limit} ${limit === 1 ? "disciplina" : "disciplinas"} de tu plan actual. Pasá a un plan superior para crear más.`,
    };
  }

  const needle = parsed.data.name.trim().toLowerCase();
  if (current.some((d) => d.name.trim().toLowerCase() === needle)) {
    return { ok: false, error: "Ya existe una disciplina con ese nombre." };
  }

  const { data, error } = await ctx.supabase
    .from("disciplines")
    .insert({
      club_id: clubId,
      name: parsed.data.name,
      display_order: current.length + 1,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "disciplines", current);
  refreshPlanteles(clubId);
  return { ok: true, message: "Disciplina creada.", data: { id: data.id } };
}

export async function updateDiscipline(
  clubId: string,
  disciplineId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(disciplineId)) {
    return { ok: false, error: "Identificador de disciplina inválido." };
  }

  const parsed = parseDisciplineForm(formData);
  if (!parsed.ok) return parsed;

  const current = await listDisciplines(ctx, clubId);
  const needle = parsed.data.name.trim().toLowerCase();
  if (
    current.some(
      (d) => d.id !== disciplineId && d.name.trim().toLowerCase() === needle
    )
  ) {
    return { ok: false, error: "Ya existe una disciplina con ese nombre." };
  }

  const { error } = await ctx.supabase
    .from("disciplines")
    .update({ name: parsed.data.name })
    .eq("id", disciplineId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshPlanteles(clubId);
  return { ok: true, message: "Disciplina actualizada." };
}

export async function deleteDiscipline(
  clubId: string,
  disciplineId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(disciplineId)) {
    return { ok: false, error: "Identificador de disciplina inválido." };
  }

  const { count } = await ctx.supabase
    .from("categories")
    .select("id", { count: "exact", head: true })
    .eq("club_id", clubId)
    .eq("discipline_id", disciplineId);

  if (count && count > 0) {
    return {
      ok: false,
      error: `No podés eliminar esta disciplina porque tiene ${count} ${count === 1 ? "categoría asociada" : "categorías asociadas"}.`,
    };
  }

  const { error } = await ctx.supabase
    .from("disciplines")
    .delete()
    .eq("id", disciplineId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listDisciplines(ctx, clubId);
  await normalizeOrder(ctx, "disciplines", remaining);

  refreshPlanteles(clubId);
  return { ok: true, message: "Disciplina eliminada." };
}

export async function moveDiscipline(
  clubId: string,
  disciplineId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(disciplineId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const current = await listDisciplines(ctx, clubId);
  const idx = current.findIndex((d) => d.id === disciplineId);
  if (idx === -1) return { ok: false, error: "La disciplina no existe." };

  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= current.length) return { ok: true };

  const reordered = [...current];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(target, 0, moved);

  await normalizeOrder(ctx, "disciplines", reordered);
  refreshPlanteles(clubId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Categorías por Disciplina
// ---------------------------------------------------------------------

export async function createSquadCategory(
  clubId: string,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseSquadCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const { data: discipline } = await ctx.supabase
    .from("disciplines")
    .select("id")
    .eq("id", parsed.data.discipline_id)
    .eq("club_id", clubId)
    .maybeSingle();
  if (!discipline) {
    return {
      ok: false,
      error: "La disciplina seleccionada no pertenece a este club.",
    };
  }

  const current = await listCategoriesInDiscipline(
    ctx,
    clubId,
    parsed.data.discipline_id
  );
  const limit = PLAN_LIMITS[ctx.club.plan_type].categoriesPerDiscipline;
  if (limit !== null && current.length >= limit) {
    return {
      ok: false,
      error: `Alcanzaste el límite de ${limit} ${limit === 1 ? "categoría" : "categorías"} por disciplina de tu plan actual. Pasá a un plan superior para crear más.`,
    };
  }

  const needle = parsed.data.name.trim().toLowerCase();
  if (current.some((c) => c.name.trim().toLowerCase() === needle)) {
    return {
      ok: false,
      error: "Ya existe una categoría con ese nombre en esta disciplina.",
    };
  }

  const { data, error } = await ctx.supabase
    .from("categories")
    .insert({
      club_id: clubId,
      discipline_id: parsed.data.discipline_id,
      name: parsed.data.name,
      display_order: current.length + 1,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "categories", current);
  refreshPlanteles(clubId);
  return { ok: true, message: "Categoría creada.", data: { id: data.id } };
}

export async function updateSquadCategory(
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

  const { data: existing } = await ctx.supabase
    .from("categories")
    .select("id, discipline_id")
    .eq("id", categoryId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!existing) return { ok: false, error: "La categoría no existe." };

  const parsed = parseSquadCategoryForm(formData);
  if (!parsed.ok) return parsed;

  const inDisc = await listCategoriesInDiscipline(
    ctx,
    clubId,
    existing.discipline_id
  );
  const needle = parsed.data.name.trim().toLowerCase();
  if (
    inDisc.some(
      (c) => c.id !== categoryId && c.name.trim().toLowerCase() === needle
    )
  ) {
    return {
      ok: false,
      error: "Ya existe una categoría con ese nombre en esta disciplina.",
    };
  }

  const { error } = await ctx.supabase
    .from("categories")
    .update({ name: parsed.data.name })
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshPlanteles(clubId);
  return { ok: true, message: "Categoría actualizada." };
}

export async function deleteSquadCategory(
  clubId: string,
  categoryId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("categories")
    .select("id, discipline_id")
    .eq("id", categoryId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!existing) return { ok: false, error: "La categoría no existe." };

  const { count } = await ctx.supabase
    .from("squad_member_categories")
    .select("member_id", { count: "exact", head: true })
    .eq("club_id", clubId)
    .eq("category_id", categoryId);

  if (count && count > 0) {
    return {
      ok: false,
      error: `No podés eliminar esta categoría porque tiene ${count} ${count === 1 ? "integrante asignado" : "integrantes asignados"}.`,
    };
  }

  const { error } = await ctx.supabase
    .from("categories")
    .delete()
    .eq("id", categoryId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listCategoriesInDiscipline(
    ctx,
    clubId,
    existing.discipline_id
  );
  await normalizeOrder(ctx, "categories", remaining);

  refreshPlanteles(clubId);
  return { ok: true, message: "Categoría eliminada." };
}

export async function moveSquadCategory(
  clubId: string,
  categoryId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("categories")
    .select("id, discipline_id")
    .eq("id", categoryId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!existing) return { ok: false, error: "La categoría no existe." };

  const current = await listCategoriesInDiscipline(
    ctx,
    clubId,
    existing.discipline_id
  );
  const idx = current.findIndex((c) => c.id === categoryId);
  if (idx === -1) return { ok: false, error: "La categoría no existe." };

  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= current.length) return { ok: true };

  const reordered = [...current];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(target, 0, moved);

  await normalizeOrder(ctx, "categories", reordered);
  refreshPlanteles(clubId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Grupos de Posiciones por Disciplina (discipline_role_groups)
// ---------------------------------------------------------------------

async function listGroupsForDiscipline(
  ctx: ClubAccessContext,
  clubId: string,
  disciplineId: string
) {
  const { data } = await ctx.supabase
    .from("discipline_role_groups")
    .select("id, name, display_order")
    .eq("club_id", clubId)
    .eq("discipline_id", disciplineId)
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<{ id: string; name: string; display_order: number }[]>();
  return data ?? [];
}

export async function createDisciplineRoleGroup(
  clubId: string,
  formData: FormData
): Promise<ActionResult<DisciplineRoleGroup>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseDisciplineRoleGroupForm(formData);
  if (!parsed.ok) return parsed;

  const { data: discipline } = await ctx.supabase
    .from("disciplines")
    .select("id")
    .eq("id", parsed.data.discipline_id)
    .eq("club_id", clubId)
    .maybeSingle();
  if (!discipline) {
    return {
      ok: false,
      error: "La disciplina seleccionada no pertenece a este club.",
    };
  }

  const current = await listGroupsForDiscipline(
    ctx,
    clubId,
    parsed.data.discipline_id
  );
  const needle = parsed.data.name.trim().toLowerCase();
  if (current.some((g) => g.name.trim().toLowerCase() === needle)) {
    return {
      ok: false,
      error: "Ya existe un grupo con ese nombre en esta disciplina.",
    };
  }

  const { data, error } = await ctx.supabase
    .from("discipline_role_groups")
    .insert({
      club_id: clubId,
      discipline_id: parsed.data.discipline_id,
      name: parsed.data.name,
      display_order: current.length + 1,
    })
    .select(DISCIPLINE_ROLE_GROUP_COLUMNS)
    .single<DisciplineRoleGroup>();
  if (error || !data) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "discipline_role_groups", current);
  refreshPlanteles(clubId);
  return { ok: true, message: "Grupo agregado.", data };
}

export async function updateDisciplineRoleGroup(
  clubId: string,
  groupId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(groupId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("discipline_role_groups")
    .select("id, discipline_id")
    .eq("id", groupId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!existing) return { ok: false, error: "El grupo no existe." };

  const clone = new FormData();
  clone.set("discipline_id", existing.discipline_id);
  clone.set("name", String(formData.get("name") ?? ""));
  const parsed = parseDisciplineRoleGroupForm(clone);
  if (!parsed.ok) return parsed;

  const current = await listGroupsForDiscipline(
    ctx,
    clubId,
    existing.discipline_id
  );
  const needle = parsed.data.name.trim().toLowerCase();
  if (
    current.some(
      (g) => g.id !== groupId && g.name.trim().toLowerCase() === needle
    )
  ) {
    return {
      ok: false,
      error: "Ya existe un grupo con ese nombre en esta disciplina.",
    };
  }

  const { error } = await ctx.supabase
    .from("discipline_role_groups")
    .update({ name: parsed.data.name })
    .eq("id", groupId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refreshPlanteles(clubId);
  return { ok: true, message: "Grupo actualizado." };
}

export async function deleteDisciplineRoleGroup(
  clubId: string,
  groupId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(groupId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("discipline_role_groups")
    .select("id, discipline_id")
    .eq("id", groupId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!existing) return { ok: false, error: "El grupo no existe." };

  const { error } = await ctx.supabase
    .from("discipline_role_groups")
    .delete()
    .eq("id", groupId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listGroupsForDiscipline(
    ctx,
    clubId,
    existing.discipline_id
  );
  await normalizeOrder(ctx, "discipline_role_groups", remaining);

  refreshPlanteles(clubId);
  return { ok: true, message: "Grupo eliminado." };
}

export async function moveDisciplineRoleGroup(
  clubId: string,
  groupId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(groupId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("discipline_role_groups")
    .select("id, discipline_id")
    .eq("id", groupId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!existing) return { ok: false, error: "El grupo no existe." };

  const current = await listGroupsForDiscipline(
    ctx,
    clubId,
    existing.discipline_id
  );
  const idx = current.findIndex((g) => g.id === groupId);
  if (idx === -1) return { ok: false, error: "El grupo no existe." };

  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= current.length) return { ok: true };

  const reordered = [...current];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(target, 0, moved);

  await normalizeOrder(ctx, "discipline_role_groups", reordered);
  refreshPlanteles(clubId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Posiciones y Cargos por Disciplina (discipline_roles)
// ---------------------------------------------------------------------

async function listRolesForDisciplineType(
  ctx: ClubAccessContext,
  clubId: string,
  disciplineId: string,
  memberType: MemberType
) {
  const { data } = await ctx.supabase
    .from("discipline_roles")
    .select("id, name, display_order")
    .eq("club_id", clubId)
    .eq("discipline_id", disciplineId)
    .eq("member_type", memberType)
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<{ id: string; name: string; display_order: number }[]>();
  return data ?? [];
}

export async function createDisciplineRole(
  clubId: string,
  formData: FormData
): Promise<ActionResult<DisciplineRole>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const parsed = parseDisciplineRoleForm(formData);
  if (!parsed.ok) return parsed;

  const { data: discipline } = await ctx.supabase
    .from("disciplines")
    .select("id")
    .eq("id", parsed.data.discipline_id)
    .eq("club_id", clubId)
    .maybeSingle();
  if (!discipline) {
    return {
      ok: false,
      error: "La disciplina seleccionada no pertenece a este club.",
    };
  }

  const current = await listRolesForDisciplineType(
    ctx,
    clubId,
    parsed.data.discipline_id,
    parsed.data.member_type
  );

  const needle = parsed.data.name.trim().toLowerCase();
  if (current.some((r) => r.name.trim().toLowerCase() === needle)) {
    return {
      ok: false,
      error:
        parsed.data.member_type === "PLAYER"
          ? "Ya existe una posición con ese nombre en esta disciplina."
          : "Ya existe un cargo con ese nombre en esta disciplina.",
    };
  }

  if (parsed.data.group_id) {
    const { data: grp } = await ctx.supabase
      .from("discipline_role_groups")
      .select("id, discipline_id")
      .eq("id", parsed.data.group_id)
      .eq("club_id", clubId)
      .maybeSingle<{ id: string; discipline_id: string }>();
    if (!grp || grp.discipline_id !== parsed.data.discipline_id) {
      return {
        ok: false,
        error: "El grupo seleccionado no pertenece a esta disciplina.",
      };
    }
  }

  const { data, error } = await ctx.supabase
    .from("discipline_roles")
    .insert({
      club_id: clubId,
      discipline_id: parsed.data.discipline_id,
      group_id: parsed.data.group_id,
      member_type: parsed.data.member_type,
      name: parsed.data.name,
      display_order: current.length + 1,
    })
    .select(DISCIPLINE_ROLE_COLUMNS)
    .single<DisciplineRole>();
  if (error || !data) return { ok: false, error: translateError(error) };

  await normalizeOrder(ctx, "discipline_roles", current);
  refreshPlanteles(clubId);
  return {
    ok: true,
    message:
      parsed.data.member_type === "PLAYER"
        ? "Posición agregada."
        : "Cargo agregado.",
    data,
  };
}

export async function updateDisciplineRole(
  clubId: string,
  roleId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(roleId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("discipline_roles")
    .select("id, discipline_id, member_type")
    .eq("id", roleId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string; member_type: MemberType }>();
  if (!existing) return { ok: false, error: "El registro no existe." };

  const formClone = new FormData();
  formClone.set("discipline_id", existing.discipline_id);
  formClone.set("member_type", existing.member_type);
  formClone.set("name", String(formData.get("name") ?? ""));
  if (formData.has("group_id")) {
    formClone.set("group_id", String(formData.get("group_id") ?? ""));
  }

  const parsed = parseDisciplineRoleForm(formClone);
  if (!parsed.ok) return parsed;

  if (parsed.data.group_id) {
    const { data: grp } = await ctx.supabase
      .from("discipline_role_groups")
      .select("id, discipline_id")
      .eq("id", parsed.data.group_id)
      .eq("club_id", clubId)
      .maybeSingle<{ id: string; discipline_id: string }>();
    if (!grp || grp.discipline_id !== existing.discipline_id) {
      return {
        ok: false,
        error: "El grupo seleccionado no pertenece a esta disciplina.",
      };
    }
  }

  const current = await listRolesForDisciplineType(
    ctx,
    clubId,
    existing.discipline_id,
    existing.member_type
  );
  const needle = parsed.data.name.trim().toLowerCase();
  if (
    current.some(
      (r) => r.id !== roleId && r.name.trim().toLowerCase() === needle
    )
  ) {
    return {
      ok: false,
      error:
        existing.member_type === "PLAYER"
          ? "Ya existe una posición con ese nombre en esta disciplina."
          : "Ya existe un cargo con ese nombre en esta disciplina.",
    };
  }

  const updatePayload: { name: string; group_id?: string | null } = {
    name: parsed.data.name,
  };
  if (formData.has("group_id") && existing.member_type === "PLAYER") {
    updatePayload.group_id = parsed.data.group_id;
  }

  const { error } = await ctx.supabase
    .from("discipline_roles")
    .update(updatePayload)
    .eq("id", roleId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  // Sincroniza el snapshot `position_or_role` en los integrantes vinculados.
  await ctx.supabase
    .from("squad_members")
    .update({ position_or_role: parsed.data.name })
    .eq("club_id", clubId)
    .eq("role_id", roleId);

  refreshPlanteles(clubId);
  return { ok: true, message: "Nombre actualizado." };
}

export async function deleteDisciplineRole(
  clubId: string,
  roleId: string
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(roleId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("discipline_roles")
    .select("id, discipline_id, member_type")
    .eq("id", roleId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string; member_type: MemberType }>();
  if (!existing) return { ok: false, error: "El registro no existe." };

  const { count } = await ctx.supabase
    .from("squad_members")
    .select("id", { count: "exact", head: true })
    .eq("club_id", clubId)
    .eq("role_id", roleId);

  if (count && count > 0) {
    const label = existing.member_type === "PLAYER" ? "esta posición" : "este cargo";
    return {
      ok: false,
      error: `No podés eliminar ${label} porque está asignado a ${count} ${count === 1 ? "integrante" : "integrantes"}.`,
    };
  }

  const { error } = await ctx.supabase
    .from("discipline_roles")
    .delete()
    .eq("id", roleId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const remaining = await listRolesForDisciplineType(
    ctx,
    clubId,
    existing.discipline_id,
    existing.member_type
  );
  await normalizeOrder(ctx, "discipline_roles", remaining);

  refreshPlanteles(clubId);
  return {
    ok: true,
    message:
      existing.member_type === "PLAYER"
        ? "Posición eliminada."
        : "Cargo eliminado.",
  };
}

export async function moveDisciplineRole(
  clubId: string,
  roleId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(roleId)) {
    return { ok: false, error: "Identificador inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("discipline_roles")
    .select("id, discipline_id, member_type")
    .eq("id", roleId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string; member_type: MemberType }>();
  if (!existing) return { ok: false, error: "El registro no existe." };

  const current = await listRolesForDisciplineType(
    ctx,
    clubId,
    existing.discipline_id,
    existing.member_type
  );
  const idx = current.findIndex((r) => r.id === roleId);
  if (idx === -1) return { ok: false, error: "El registro no existe." };

  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= current.length) return { ok: true };

  const reordered = [...current];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(target, 0, moved);

  await normalizeOrder(ctx, "discipline_roles", reordered);
  refreshPlanteles(clubId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Integrantes (Jugadores y Cuerpo Técnico)
// ---------------------------------------------------------------------

async function resolveMemberRole(
  ctx: ClubAccessContext,
  clubId: string,
  disciplineId: string,
  memberType: MemberType,
  selection: RoleSelection,
  legacyContext?: {
    sameDisciplineAndType: boolean;
    previousPositionOrRole: string | null;
  }
): Promise<
  | { ok: true; role_id: string | null; position_or_role: string | null }
  | { ok: false; error: string }
> {
  if (selection.kind === "none") {
    return { ok: true, role_id: null, position_or_role: null };
  }

  if (selection.kind === "legacy") {
    if (legacyContext?.sameDisciplineAndType) {
      return {
        ok: true,
        role_id: null,
        position_or_role: legacyContext.previousPositionOrRole,
      };
    }
    return { ok: true, role_id: null, position_or_role: null };
  }

  const { data: role } = await ctx.supabase
    .from("discipline_roles")
    .select("id, discipline_id, member_type, name")
    .eq("id", selection.roleId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      discipline_id: string;
      member_type: MemberType;
      name: string;
    }>();

  if (!role) {
    return {
      ok: false,
      error: "La posición o cargo seleccionado no pertenece a este club.",
    };
  }
  if (role.discipline_id !== disciplineId) {
    return {
      ok: false,
      error:
        "La posición o cargo seleccionado no pertenece a la disciplina de esta categoría.",
    };
  }
  if (role.member_type !== memberType) {
    return {
      ok: false,
      error:
        "La posición o cargo seleccionado no corresponde al tipo de integrante.",
    };
  }

  return { ok: true, role_id: role.id, position_or_role: role.name };
}

export async function createSquadMember(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  const allowProFields =
    PLAN_LIMITS[ctx.club.plan_type].canUseDetailedPlayerProfile;
  const parsed = parseSquadMemberForm(formData, {
    allowProFields,
    isUpdate: false,
  });
  if (!parsed.ok) return parsed;

  const { data: validCategories } = await ctx.supabase
    .from("categories")
    .select("id, discipline_id")
    .in("id", parsed.data.category_ids)
    .eq("club_id", clubId)
    .returns<{ id: string; discipline_id: string }[]>();

  const validCatMap = new Map((validCategories ?? []).map((c) => [c.id, c]));
  const orderedCategoryIds = parsed.data.category_ids.filter((id) =>
    validCatMap.has(id)
  );
  if (orderedCategoryIds.length !== parsed.data.category_ids.length) {
    return {
      ok: false,
      error: "Alguna de las categorías seleccionadas no pertenece a este club.",
    };
  }
  const category = validCatMap.get(orderedCategoryIds[0])!;

  const roleRes = await resolveMemberRole(
    ctx,
    clubId,
    category.discipline_id,
    parsed.data.member_type,
    parsed.data.role
  );
  if (!roleRes.ok) return roleRes;

  const {
    proFields,
    role: _ignoredRole,
    category_ids: _ignoredCatIds,
    ...base
  } = parsed.data;
  void _ignoredRole;
  void _ignoredCatIds;

  const { data: insertedMember, error } = await ctx.supabase
    .from("squad_members")
    .insert({
      club_id: clubId,
      ...base,
      category_id: category.id,
      role_id: roleRes.role_id,
      position_or_role: roleRes.position_or_role,
      ...(proFields ?? {
        birth_city: null,
        birth_country: null,
        dominant_side: null,
        biography: null,
        career_history: [],
      }),
    })
    .select("id")
    .single<{ id: string }>();
  if (error || !insertedMember) {
    return { ok: false, error: translateError(error) };
  }

  const { error: linkError } = await ctx.supabase
    .from("squad_member_categories")
    .insert(
      orderedCategoryIds.map((cid) => ({
        member_id: insertedMember.id,
        category_id: cid,
        club_id: clubId,
      }))
    );
  if (linkError) return { ok: false, error: translateError(linkError) };

  refreshPlanteles(clubId);
  return { ok: true, message: "Integrante agregado." };
}

export async function updateSquadMember(
  clubId: string,
  memberId: string,
  formData: FormData
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(memberId)) {
    return { ok: false, error: "Identificador de integrante inválido." };
  }

  const allowProFields =
    PLAN_LIMITS[ctx.club.plan_type].canUseDetailedPlayerProfile;
  const parsed = parseSquadMemberForm(formData, {
    allowProFields,
    isUpdate: true,
  });
  if (!parsed.ok) return parsed;

  const { data: existing } = await ctx.supabase
    .from("squad_members")
    .select(
      "id, category_id, member_type, position_or_role, photo_url, career_history"
    )
    .eq("id", memberId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      category_id: string;
      member_type: MemberType;
      position_or_role: string | null;
      photo_url: string | null;
      career_history: CareerHistoryItem[];
    }>();
  if (!existing) return { ok: false, error: "El integrante no existe." };

  const [{ data: validCategories }, { data: prevCategory }] = await Promise.all([
    ctx.supabase
      .from("categories")
      .select("id, discipline_id")
      .in("id", parsed.data.category_ids)
      .eq("club_id", clubId)
      .returns<{ id: string; discipline_id: string }[]>(),
    ctx.supabase
      .from("categories")
      .select("discipline_id")
      .eq("id", existing.category_id)
      .eq("club_id", clubId)
      .maybeSingle<{ discipline_id: string }>(),
  ]);

  const validCatMap = new Map((validCategories ?? []).map((c) => [c.id, c]));
  const orderedCategoryIds = parsed.data.category_ids.filter((id) =>
    validCatMap.has(id)
  );
  if (orderedCategoryIds.length !== parsed.data.category_ids.length) {
    return {
      ok: false,
      error: "Alguna de las categorías seleccionadas no pertenece a este club.",
    };
  }
  const category = validCatMap.get(orderedCategoryIds[0])!;

  const sameDisciplineAndType =
    prevCategory?.discipline_id === category.discipline_id &&
    existing.member_type === parsed.data.member_type;

  const roleRes = await resolveMemberRole(
    ctx,
    clubId,
    category.discipline_id,
    parsed.data.member_type,
    parsed.data.role,
    {
      sameDisciplineAndType,
      previousPositionOrRole: existing.position_or_role,
    }
  );
  if (!roleRes.ok) return roleRes;

  const {
    proFields,
    role: _ignoredRole,
    category_ids: _ignoredCatIds,
    ...base
  } = parsed.data;
  void _ignoredRole;
  void _ignoredCatIds;

  // En BASICO (`proFields === undefined`) omitimos columnas PRO para no borrar datos históricos.
  const baseWithRole = {
    ...base,
    category_id: category.id,
    role_id: roleRes.role_id,
    position_or_role: roleRes.position_or_role,
  };
  const updatePayload = proFields
    ? { ...baseWithRole, ...proFields }
    : baseWithRole;

  const { error } = await ctx.supabase
    .from("squad_members")
    .update(updatePayload)
    .eq("id", memberId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const { data: currentLinks } = await ctx.supabase
    .from("squad_member_categories")
    .select("category_id")
    .eq("member_id", memberId)
    .eq("club_id", clubId)
    .returns<{ category_id: string }[]>();

  const targetSet = new Set(orderedCategoryIds);
  const toDelete = (currentLinks ?? [])
    .map((l) => l.category_id)
    .filter((cid) => !targetSet.has(cid));
  if (toDelete.length > 0) {
    await ctx.supabase
      .from("squad_member_categories")
      .delete()
      .eq("member_id", memberId)
      .eq("club_id", clubId)
      .in("category_id", toDelete);
  }

  const { error: upsertLinkError } = await ctx.supabase
    .from("squad_member_categories")
    .upsert(
      orderedCategoryIds.map((cid) => ({
        member_id: memberId,
        category_id: cid,
        club_id: clubId,
      })),
      { onConflict: "member_id,category_id", ignoreDuplicates: true }
    );
  if (upsertLinkError) return { ok: false, error: translateError(upsertLinkError) };

  if (existing.photo_url && existing.photo_url !== base.photo_url) {
    await removeManagedAssets(
      ctx.supabase,
      [existing.photo_url],
      clubId,
      "squad"
    );
  }

  if (allowProFields && proFields) {
    const keptCareerLogos = new Set(
      proFields.career_history
        .map((c) => c.logo_url)
        .filter((u): u is string => Boolean(u))
    );
    const oldCareerLogos = (existing.career_history ?? [])
      .map((c) => c.logo_url)
      .filter((u): u is string => Boolean(u))
      .filter((u) => !keptCareerLogos.has(u));

    if (oldCareerLogos.length > 0) {
      await removeManagedAssets(
        ctx.supabase,
        oldCareerLogos,
        clubId,
        "squad-career"
      );
    }
  }

  refreshPlanteles(clubId);
  return { ok: true, message: "Integrante actualizado." };
}

export async function deleteSquadMember(
  clubId: string,
  memberId: string,
  categoryId?: string | null,
  scope: "category" | "club" = "club"
): Promise<ActionResult> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(memberId)) {
    return { ok: false, error: "Identificador de integrante inválido." };
  }

  const { data: existing } = await ctx.supabase
    .from("squad_members")
    .select("id, category_id, photo_url, career_history")
    .eq("id", memberId)
    .eq("club_id", clubId)
    .maybeSingle<{
      id: string;
      category_id: string;
      photo_url: string | null;
      career_history: CareerHistoryItem[];
    }>();
  if (!existing) return { ok: false, error: "El integrante no existe." };

  if (scope === "category" && categoryId && isValidUuid(categoryId)) {
    const { data: links } = await ctx.supabase
      .from("squad_member_categories")
      .select("category_id")
      .eq("member_id", memberId)
      .eq("club_id", clubId)
      .returns<{ category_id: string }[]>();

    const remaining = (links ?? [])
      .map((l) => l.category_id)
      .filter((cid) => cid !== categoryId);

    if (remaining.length > 0) {
      const { error: unlinkErr } = await ctx.supabase
        .from("squad_member_categories")
        .delete()
        .eq("member_id", memberId)
        .eq("category_id", categoryId)
        .eq("club_id", clubId);
      if (unlinkErr) return { ok: false, error: translateError(unlinkErr) };

      if (existing.category_id === categoryId) {
        await ctx.supabase
          .from("squad_members")
          .update({ category_id: remaining[0] })
          .eq("id", memberId)
          .eq("club_id", clubId);
      }

      refreshPlanteles(clubId);
      return { ok: true, message: "Integrante quitado de esta categoría." };
    }
  }

  const { error } = await ctx.supabase
    .from("squad_members")
    .delete()
    .eq("id", memberId)
    .eq("club_id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const careerLogos = (existing.career_history ?? [])
    .map((c) => c.logo_url)
    .filter((u): u is string => Boolean(u));

  await Promise.all([
    removeManagedAssets(ctx.supabase, [existing.photo_url], clubId, "squad"),
    removeManagedAssets(ctx.supabase, careerLogos, clubId, "squad-career"),
  ]);

  refreshPlanteles(clubId);
  return { ok: true, message: "Integrante eliminado." };
}

export async function bulkImportSquadMembers(
  clubId: string,
  categoryId: string,
  rows: SquadImportRowPayload[]
): Promise<ActionResult<{ inserted: number; createdRoles: number }>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(categoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, error: "No hay filas válidas para importar." };
  }
  if (rows.length > 500) {
    return {
      ok: false,
      error: "Podés importar hasta 500 integrantes por archivo.",
    };
  }

  const { data: category } = await ctx.supabase
    .from("categories")
    .select("id, discipline_id")
    .eq("id", categoryId)
    .eq("club_id", clubId)
    .maybeSingle<{ id: string; discipline_id: string }>();
  if (!category) {
    return {
      ok: false,
      error: "La categoría seleccionada no pertenece a este club.",
    };
  }

  const allowProFields =
    PLAN_LIMITS[ctx.club.plan_type].canUseDetailedPlayerProfile;

  const { data: existingRoles } = await ctx.supabase
    .from("discipline_roles")
    .select(DISCIPLINE_ROLE_COLUMNS)
    .eq("club_id", clubId)
    .eq("discipline_id", category.discipline_id)
    .order("display_order", { ascending: true })
    .returns<DisciplineRole[]>();

  const roleMap = new Map<string, { id: string; name: string }>();
  const nextOrderByType: Record<MemberType, number> = { PLAYER: 1, STAFF: 1 };
  for (const r of existingRoles ?? []) {
    const key = `${r.member_type}::${r.name.trim().toLowerCase()}`;
    if (!roleMap.has(key)) {
      roleMap.set(key, { id: r.id, name: r.name });
    }
    if (r.display_order >= nextOrderByType[r.member_type]) {
      nextOrderByType[r.member_type] = r.display_order + 1;
    }
  }

  let createdRoles = 0;
  const inserts: Record<string, unknown>[] = [];

  for (const raw of rows) {
    const first_name = typeof raw.first_name === "string" ? raw.first_name.trim() : "";
    const last_name = typeof raw.last_name === "string" ? raw.last_name.trim() : "";
    if (!first_name || !last_name) continue;

    const member_type: MemberType =
      raw.member_type === "STAFF" ? "STAFF" : "PLAYER";

    const roleName =
      typeof raw.position_or_role === "string"
        ? raw.position_or_role.trim().slice(0, 80)
        : "";

    let role_id: string | null = null;
    let position_or_role: string | null = null;

    if (roleName) {
      const key = `${member_type}::${roleName.toLowerCase()}`;
      const found = roleMap.get(key);
      if (found) {
        role_id = found.id;
        position_or_role = found.name;
      } else {
        const order = nextOrderByType[member_type]++;
        const { data: insertedRole, error: roleErr } = await ctx.supabase
          .from("discipline_roles")
          .insert({
            club_id: clubId,
            discipline_id: category.discipline_id,
            member_type,
            name: roleName,
            display_order: order,
          })
          .select("id, name")
          .single<{ id: string; name: string }>();
        if (roleErr || !insertedRole) {
          return {
            ok: false,
            error: translateError(roleErr) || "No se pudo crear la posición/cargo.",
          };
        }
        roleMap.set(key, insertedRole);
        role_id = insertedRole.id;
        position_or_role = insertedRole.name;
        createdRoles++;
      }
    }

    let jersey_number: number | null = null;
    if (
      member_type === "PLAYER" &&
      typeof raw.jersey_number === "number" &&
      Number.isInteger(raw.jersey_number) &&
      raw.jersey_number >= 0 &&
      raw.jersey_number <= 99
    ) {
      jersey_number = raw.jersey_number;
    }

    const birth_date =
      typeof raw.birth_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.birth_date)
        ? raw.birth_date
        : null;

    const dominant_side =
      allowProFields &&
      (raw.dominant_side === "DERECHO" ||
        raw.dominant_side === "IZQUIERDO" ||
        raw.dominant_side === "AMBIDIESTRO")
        ? raw.dominant_side
        : null;

    const gender: SquadMemberGender =
      raw.gender === "F" || raw.gender === "N" ? raw.gender : "M";

    inserts.push({
      club_id: clubId,
      category_id: categoryId,
      member_type,
      first_name: first_name.slice(0, 80),
      last_name: last_name.slice(0, 80),
      gender,
      birth_date,
      role_id,
      position_or_role,
      jersey_number,
      photo_url: null,
      birth_city:
        allowProFields && typeof raw.birth_city === "string"
          ? raw.birth_city.trim().slice(0, 100) || null
          : null,
      birth_country:
        allowProFields && typeof raw.birth_country === "string"
          ? raw.birth_country.trim().slice(0, 100) || null
          : null,
      dominant_side,
      biography:
        allowProFields && typeof raw.biography === "string"
          ? raw.biography.trim().slice(0, 2000) || null
          : null,
      career_history: [],
    });
  }

  if (inserts.length === 0) {
    return { ok: false, error: "No hubo filas válidas para importar." };
  }

  const { data: insertedRows, error } = await ctx.supabase
    .from("squad_members")
    .insert(inserts)
    .select("id")
    .returns<{ id: string }[]>();
  if (error) return { ok: false, error: translateError(error) };

  if (insertedRows && insertedRows.length > 0) {
    await ctx.supabase.from("squad_member_categories").insert(
      insertedRows.map((row) => ({
        member_id: row.id,
        category_id: categoryId,
        club_id: clubId,
      }))
    );
  }

  refreshPlanteles(clubId);
  return {
    ok: true,
    data: { inserted: inserts.length, createdRoles },
    message: `Se importaron ${inserts.length} integrantes.`,
  };
}

export async function deleteSquadMembersBatch(
  clubId: string,
  memberIds: string[]
): Promise<ActionResult<{ deleted: number }>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    return { ok: false, error: "Seleccioná al menos un integrante." };
  }

  const cleanIds = Array.from(
    new Set(memberIds.filter((id) => typeof id === "string" && isValidUuid(id)))
  );
  if (cleanIds.length === 0) {
    return { ok: false, error: "Identificadores de integrantes inválidos." };
  }
  if (cleanIds.length > 500) {
    return {
      ok: false,
      error: "Podés eliminar hasta 500 integrantes por lote.",
    };
  }

  const { data: existingRows } = await ctx.supabase
    .from("squad_members")
    .select("id, photo_url, career_history")
    .eq("club_id", clubId)
    .in("id", cleanIds)
    .returns<
      {
        id: string;
        photo_url: string | null;
        career_history: CareerHistoryItem[];
      }[]
    >();

  const rows = existingRows ?? [];
  if (rows.length === 0) {
    return { ok: false, error: "No se encontraron integrantes para eliminar." };
  }

  const targetIds = rows.map((r) => r.id);
  const { error } = await ctx.supabase
    .from("squad_members")
    .delete()
    .eq("club_id", clubId)
    .in("id", targetIds);
  if (error) return { ok: false, error: translateError(error) };

  const squadPhotos = rows
    .map((r) => r.photo_url)
    .filter((u): u is string => Boolean(u));
  const careerLogos = rows
    .flatMap((r) => r.career_history ?? [])
    .map((c) => c.logo_url)
    .filter((u): u is string => Boolean(u));

  await Promise.all([
    squadPhotos.length > 0
      ? removeManagedAssets(ctx.supabase, squadPhotos, clubId, "squad")
      : Promise.resolve(),
    careerLogos.length > 0
      ? removeManagedAssets(ctx.supabase, careerLogos, clubId, "squad-career")
      : Promise.resolve(),
  ]);

  refreshPlanteles(clubId);
  return {
    ok: true,
    data: { deleted: targetIds.length },
    message: `Se eliminaron ${targetIds.length} integrantes.`,
  };
}

export async function reassignSquadMembersCategoryBatch(
  clubId: string,
  memberIds: string[],
  sourceCategoryId: string,
  targetCategoryId: string,
  mode: "move" | "add"
): Promise<ActionResult<{ updated: number }>> {
  const access = await getWritableClubContext(clubId);
  if (!access.ok) return access;
  const { ctx } = access;

  if (!isValidUuid(sourceCategoryId) || !isValidUuid(targetCategoryId)) {
    return { ok: false, error: "Identificador de categoría inválido." };
  }
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    return { ok: false, error: "Seleccioná al menos un integrante." };
  }

  const cleanIds = Array.from(
    new Set(memberIds.filter((id) => typeof id === "string" && isValidUuid(id)))
  );
  if (cleanIds.length === 0) {
    return { ok: false, error: "Identificadores de integrantes inválidos." };
  }
  if (cleanIds.length > 500) {
    return {
      ok: false,
      error: "Podés actualizar hasta 500 integrantes por lote.",
    };
  }

  const [{ data: targetCategory }, { data: validMembers }] = await Promise.all([
    ctx.supabase
      .from("categories")
      .select("id")
      .eq("id", targetCategoryId)
      .eq("club_id", clubId)
      .maybeSingle<{ id: string }>(),
    ctx.supabase
      .from("squad_members")
      .select("id, category_id")
      .eq("club_id", clubId)
      .in("id", cleanIds)
      .returns<{ id: string; category_id: string }[]>(),
  ]);

  if (!targetCategory) {
    return {
      ok: false,
      error: "La categoría destino no pertenece a este club.",
    };
  }

  const rows = validMembers ?? [];
  if (rows.length === 0) {
    return {
      ok: false,
      error: "No se encontraron integrantes válidos para actualizar.",
    };
  }

  const targetIds = rows.map((r) => r.id);

  const { error: upsertErr } = await ctx.supabase
    .from("squad_member_categories")
    .upsert(
      targetIds.map((id) => ({
        member_id: id,
        category_id: targetCategoryId,
        club_id: clubId,
      })),
      { onConflict: "member_id,category_id", ignoreDuplicates: true }
    );
  if (upsertErr) return { ok: false, error: translateError(upsertErr) };

  if (mode === "move" && sourceCategoryId !== targetCategoryId) {
    const { error: delErr } = await ctx.supabase
      .from("squad_member_categories")
      .delete()
      .eq("club_id", clubId)
      .eq("category_id", sourceCategoryId)
      .in("member_id", targetIds);
    if (delErr) return { ok: false, error: translateError(delErr) };

    const primaryToMove = rows
      .filter((r) => r.category_id === sourceCategoryId)
      .map((r) => r.id);
    if (primaryToMove.length > 0) {
      await ctx.supabase
        .from("squad_members")
        .update({ category_id: targetCategoryId })
        .eq("club_id", clubId)
        .in("id", primaryToMove);
    }
  }

  refreshPlanteles(clubId);
  return {
    ok: true,
    data: { updated: targetIds.length },
    message:
      mode === "move"
        ? `Se movieron ${targetIds.length} integrantes a la nueva categoría.`
        : `Se sumaron ${targetIds.length} integrantes a la categoría seleccionada.`,
  };
}
