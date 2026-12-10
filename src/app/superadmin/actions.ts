"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth-guard";
import type { ClubStatus, PlanType } from "@/lib/clubs";
import {
  getEmailSiteUrl,
  isEmailConfigured,
  sendAdminAccountConfirmationEmail,
  sendInternalNewClubAdminEmail,
} from "@/lib/email";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { sanitizeExternalHttpUrl } from "@/lib/public-helpers";
import { createAdminClient } from "@/lib/supabase/admin";
import type { createClient } from "@/lib/supabase/server";
import {
  isValidEmail,
  parseClubForm,
  parseLandingFaqsJson,
  parsePlanFeaturesJson,
  parsePlanTaglinesForm,
  parseProfileFields,
  str,
  translateError,
  validatePassword,
  type ActionResult,
} from "@/lib/validation";

/**
 * Convención: las tablas public.* se operan con el cliente de sesión del
 * SuperAdmin (`db`), porque las políticas RLS y los triggers de protección
 * dependen de auth.uid(). `createAdminClient()` se usa SOLO para auth.admin.*.
 */
type Db = Awaited<ReturnType<typeof createClient>>;

function refresh() {
  revalidatePath("/superadmin", "layout");
}

/** Crea el usuario de Auth (sin confirmar) + su perfil ADMIN_CLUB. Revierte el usuario si falla el perfil. */
async function createAdminUser(
  db: Db,
  clubId: string,
  formData: FormData
): Promise<
  | {
      ok: true;
      userId: string;
      email: string;
      password: string;
      hashedToken: string | null;
      profile: ReturnType<typeof parseProfileFields>;
    }
  | { ok: false; error: string }
> {
  const email = str(formData, "email")?.toLowerCase() ?? null;
  if (!email || !isValidEmail(email)) {
    return { ok: false, error: "Ingresá un email válido para el administrador." };
  }
  const password = str(formData, "password");
  const passwordError = validatePassword(password);
  if (passwordError) return { ok: false, error: passwordError };

  const authAdmin = createAdminClient();
  const { data: linkData, error: userError } =
    await authAdmin.auth.admin.generateLink({
      type: "signup",
      email,
      password: password!,
    });
  if (userError || !linkData?.user) {
    return { ok: false, error: translateError(userError) };
  }

  const profileFields = parseProfileFields(formData);
  const { error: profileError } = await db.from("profiles").insert({
    id: linkData.user.id,
    club_id: clubId,
    role: "ADMIN_CLUB",
    email,
    ...profileFields,
  });
  if (profileError) {
    const { error: cleanupError } = await authAdmin.auth.admin.deleteUser(
      linkData.user.id
    );
    if (cleanupError) {
      console.error("[superadmin] rollback de usuario falló:", cleanupError);
    }
    return { ok: false, error: translateError(profileError) };
  }
  return {
    ok: true,
    userId: linkData.user.id,
    email,
    password: password!,
    hashedToken: linkData.properties?.hashed_token ?? null,
    profile: profileFields,
  };
}

async function dispatchOnboardingEmails(params: {
  clubId: string;
  clubName: string;
  clubSlug: string;
  planType: PlanType;
  status: ClubStatus;
  planStartDate: string | null;
  planEndDate: string | null;
  adminEmail: string;
  tempPassword: string;
  hashedToken: string | null;
  profile: ReturnType<typeof parseProfileFields>;
}) {
  const siteUrl = getEmailSiteUrl();
  const loginUrl = `${siteUrl}/login`;
  const confirmUrl = params.hashedToken
    ? `${siteUrl}/auth/confirm?token_hash=${encodeURIComponent(params.hashedToken)}&type=signup`
    : loginUrl;

  if (!isEmailConfigured()) {
    console.info(
      `[superadmin] Enlace de confirmación local para ${params.adminEmail}: ${confirmUrl}`
    );
  }

  const results = await Promise.allSettled([
    sendInternalNewClubAdminEmail({
      clubId: params.clubId,
      clubName: params.clubName,
      clubSlug: params.clubSlug,
      planType: params.planType,
      status: params.status,
      planStartDate: params.planStartDate,
      planEndDate: params.planEndDate,
      adminEmail: params.adminEmail,
      adminFirstName: params.profile.first_name,
      adminLastName: params.profile.last_name,
      adminPhone: params.profile.phone,
      siteUrl,
    }),
    sendAdminAccountConfirmationEmail({
      to: params.adminEmail,
      clubName: params.clubName,
      adminFirstName: params.profile.first_name,
      tempPassword: params.tempPassword,
      confirmUrl,
      loginUrl,
    }),
  ]);

  for (const r of results) {
    if (r.status === "rejected") {
      console.error("[superadmin] Error enviando correo de alta:", r.reason);
    } else if (!r.value.ok && !r.value.skipped) {
      console.error("[superadmin] Falló envío de correo de alta:", r.value.error);
    }
  }
}

export async function createClubWithAdmin(
  formData: FormData
): Promise<ActionResult<{ clubId: string }>> {
  const { supabase: db } = await requireSuperAdmin();

  const parsed = parseClubForm(formData, { forCreate: true });
  if (!parsed.ok) return parsed;
  const { droppedDomain, ...club } = parsed.data;

  // Validar los datos del admin antes de tocar la base.
  const email = str(formData, "email");
  if (!email || !isValidEmail(email)) {
    return { ok: false, error: "Ingresá un email válido para el administrador." };
  }
  const passwordError = validatePassword(str(formData, "password"));
  if (passwordError) return { ok: false, error: passwordError };

  const { data: inserted, error: clubError } = await db
    .from("clubs")
    .insert(club)
    .select("id")
    .single();
  if (clubError || !inserted) {
    return { ok: false, error: translateError(clubError) };
  }

  const result = await createAdminUser(db, inserted.id, formData);
  if (!result.ok) {
    const { error: cleanupError } = await db
      .from("clubs")
      .delete()
      .eq("id", inserted.id);
    if (cleanupError) {
      console.error("[superadmin] rollback de club falló:", cleanupError);
    }
    return result;
  }

  await dispatchOnboardingEmails({
    clubId: inserted.id,
    clubName: club.name,
    clubSlug: club.slug,
    planType: club.plan_type,
    status: club.status,
    planStartDate: club.plan_start_date,
    planEndDate: club.plan_end_date,
    adminEmail: result.email,
    tempPassword: result.password,
    hashedToken: result.hashedToken,
    profile: result.profile,
  });

  refresh();
  revalidatePath(`/${club.slug}`, "layout");
  return {
    ok: true,
    message: droppedDomain
      ? "Club creado. Se ignoró el dominio propio porque el Plan Base no lo incluye."
      : "Club y usuario administrador creados.",
    data: { clubId: inserted.id },
  };
}

export async function updateClub(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const parsed = parseClubForm(formData);
  if (!parsed.ok) return parsed;
  const { droppedDomain: _ignored, ...club } = parsed.data;
  void _ignored;

  const { data: current, error: currentError } = await db
    .from("clubs")
    .select("custom_domain")
    .eq("id", clubId)
    .maybeSingle();
  if (currentError || !current) {
    return { ok: false, error: "El club no existe." };
  }

  // Downgrade a plan sin dominio propio: se limpia custom_domain y se avisa.
  const domainCleared =
    !PLAN_LIMITS[club.plan_type].canUseCustomDomain &&
    current.custom_domain !== null;

  const { error } = await db.from("clubs").update(club).eq("id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  refresh();
  revalidatePath(`/${club.slug}`, "layout");
  return {
    ok: true,
    message: domainCleared
      ? `Club actualizado. Al pasar a Plan Base se quitó el dominio propio (${current.custom_domain}).`
      : "Cambios guardados.",
  };
}

export async function deleteClub(
  clubId: string,
  confirmSlug: string
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const { data: club } = await db
    .from("clubs")
    .select("id, slug")
    .eq("id", clubId)
    .maybeSingle();
  if (!club) return { ok: false, error: "El club no existe." };
  if (confirmSlug.trim() !== club.slug) {
    return { ok: false, error: "El slug ingresado no coincide." };
  }

  const { data: admins } = await db
    .from("profiles")
    .select("id")
    .eq("club_id", clubId)
    .eq("role", "ADMIN_CLUB");

  const { error } = await db.from("clubs").delete().eq("id", clubId);
  if (error) return { ok: false, error: translateError(error) };

  const authAdmin = createAdminClient();
  const failed: string[] = [];
  for (const a of admins ?? []) {
    const { error: delError } = await authAdmin.auth.admin.deleteUser(a.id);
    if (delError) {
      console.error("[superadmin] no se pudo borrar usuario", a.id, delError);
      failed.push(a.id);
    }
  }

  refresh();
  if (failed.length > 0) {
    return {
      ok: true,
      message:
        "Club eliminado, pero no se pudo borrar algún usuario de Auth. Revisalo en Supabase → Authentication.",
    };
  }
  return { ok: true, message: "Club y usuarios eliminados." };
}

export async function createClubAdmin(
  clubId: string,
  formData: FormData
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const { data: club } = await db
    .from("clubs")
    .select("id, name, slug, plan_type, status, plan_start_date, plan_end_date")
    .eq("id", clubId)
    .maybeSingle<{
      id: string;
      name: string;
      slug: string;
      plan_type: PlanType;
      status: ClubStatus;
      plan_start_date: string | null;
      plan_end_date: string | null;
    }>();
  if (!club) return { ok: false, error: "El club no existe." };

  const { data: existing } = await db
    .from("profiles")
    .select("id")
    .eq("club_id", clubId)
    .eq("role", "ADMIN_CLUB")
    .maybeSingle();
  if (existing) {
    return { ok: false, error: "Este club ya tiene un usuario administrador." };
  }

  const result = await createAdminUser(db, clubId, formData);
  if (!result.ok) return result;

  await dispatchOnboardingEmails({
    clubId: club.id,
    clubName: club.name,
    clubSlug: club.slug,
    planType: club.plan_type,
    status: club.status,
    planStartDate: club.plan_start_date,
    planEndDate: club.plan_end_date,
    adminEmail: result.email,
    tempPassword: result.password,
    hashedToken: result.hashedToken,
    profile: result.profile,
  });

  refresh();
  return { ok: true, message: "Usuario administrador creado." };
}

/** Devuelve el perfil ADMIN_CLUB objetivo o un error (los SUPERADMIN no se tocan desde acá). */
async function getManagedProfile(db: Db, profileId: string) {
  const { data } = await db
    .from("profiles")
    .select("id, role, club_id, email")
    .eq("id", profileId)
    .maybeSingle();
  if (!data) return { ok: false, error: "El usuario no existe." } as const;
  if (data.role !== "ADMIN_CLUB") {
    return {
      ok: false,
      error: "Los usuarios SUPERADMIN están protegidos y no se pueden modificar.",
    } as const;
  }
  return { ok: true, profile: data } as const;
}

export async function updateUserProfile(
  profileId: string,
  formData: FormData
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const target = await getManagedProfile(db, profileId);
  if (!target.ok) return target;

  const email = str(formData, "email")?.toLowerCase() ?? null;
  if (!email || !isValidEmail(email)) {
    return { ok: false, error: "Ingresá un email válido." };
  }

  const authAdmin = createAdminClient();
  const emailChanged = email !== (target.profile.email ?? "").toLowerCase();
  if (emailChanged) {
    const { error } = await authAdmin.auth.admin.updateUserById(profileId, {
      email,
      email_confirm: true,
    });
    if (error) return { ok: false, error: translateError(error) };
  }

  const { error: profileError } = await db
    .from("profiles")
    .update({ email, ...parseProfileFields(formData) })
    .eq("id", profileId);
  if (profileError) {
    if (emailChanged && target.profile.email) {
      const { error: revertError } = await authAdmin.auth.admin.updateUserById(
        profileId,
        { email: target.profile.email, email_confirm: true }
      );
      if (revertError) {
        console.error("[superadmin] no se pudo revertir el email:", revertError);
      }
    }
    return { ok: false, error: translateError(profileError) };
  }

  refresh();
  return { ok: true, message: "Usuario actualizado." };
}

export async function resetUserPassword(
  profileId: string,
  password: string
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();
  const passwordError = validatePassword(password);
  if (passwordError) return { ok: false, error: passwordError };

  const target = await getManagedProfile(db, profileId);
  if (!target.ok) return target;

  const { error } = await createAdminClient().auth.admin.updateUserById(
    profileId,
    { password }
  );
  if (error) return { ok: false, error: translateError(error) };
  return { ok: true, message: "Contraseña restablecida." };
}

export async function setUserActive(
  profileId: string,
  active: boolean
): Promise<ActionResult> {
  const { user, supabase: db } = await requireSuperAdmin();
  if (profileId === user.id) {
    return { ok: false, error: "No podés desactivarte a vos mismo." };
  }

  const target = await getManagedProfile(db, profileId);
  if (!target.ok) return target;

  const { error } = await db
    .from("profiles")
    .update({ is_active: active })
    .eq("id", profileId);
  if (error) return { ok: false, error: translateError(error) };

  refresh();
  return {
    ok: true,
    message: active ? "Usuario activado." : "Usuario desactivado.",
  };
}

function parseOptionalInt(
  raw: string | null,
  label: string,
  min: number,
  max?: number
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (raw === null) return { ok: true, value: null };
  if (!/^\d+$/.test(raw)) {
    return { ok: false, error: `${label} debe ser un número entero válido.` };
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < min) {
    return { ok: false, error: `${label} debe ser mayor o igual a ${min}.` };
  }
  if (max !== undefined && parsed > max) {
    return { ok: false, error: `${label} debe estar entre ${min} y ${max}.` };
  }
  return { ok: true, value: parsed };
}

export async function updatePlatformSettings(
  formData: FormData
): Promise<ActionResult> {
  const { supabase: db } = await requireSuperAdmin();

  const rawWhatsapp = str(formData, "sales_whatsapp");
  let salesWhatsapp: string | null = null;
  if (rawWhatsapp) {
    const digits = rawWhatsapp.replace(/\D/g, "");
    if (digits.length < 6 || digits.length > 16) {
      return {
        ok: false,
        error:
          "El WhatsApp comercial debe tener entre 6 y 16 dígitos (incluyendo código de país, ej: 5491112345678).",
      };
    }
    salesWhatsapp = digits;
  }

  const rawEmail = str(formData, "sales_email")?.toLowerCase() ?? null;
  if (rawEmail && !isValidEmail(rawEmail)) {
    return {
      ok: false,
      error: "Ingresá un correo comercial válido.",
    };
  }

  const rawInstagram = str(formData, "instagram_url");
  let instagramUrl: string | null = null;
  if (rawInstagram) {
    instagramUrl = sanitizeExternalHttpUrl(rawInstagram);
    if (!instagramUrl) {
      return {
        ok: false,
        error: "La URL de Instagram debe comenzar con http:// o https://.",
      };
    }
  }

  const showPrices = formData.get("show_prices") === "on";

  const basicParsed = parseOptionalInt(
    str(formData, "basic_price_ars"),
    "El precio del Plan Base (ARS)",
    0
  );
  if (!basicParsed.ok) return basicParsed;

  const clubParsed = parseOptionalInt(
    str(formData, "club_price_ars"),
    "El precio del Plan Club (ARS)",
    0
  );
  if (!clubParsed.ok) return clubParsed;

  const proParsed = parseOptionalInt(
    str(formData, "pro_price_ars"),
    "El precio del Plan Pro (ARS)",
    0
  );
  if (!proParsed.ok) return proParsed;

  const basicUsdParsed = parseOptionalInt(
    str(formData, "basic_price_usd"),
    "El precio del Plan Base (USD)",
    0
  );
  if (!basicUsdParsed.ok) return basicUsdParsed;

  const clubUsdParsed = parseOptionalInt(
    str(formData, "club_price_usd"),
    "El precio del Plan Club (USD)",
    0
  );
  if (!clubUsdParsed.ok) return clubUsdParsed;

  const proUsdParsed = parseOptionalInt(
    str(formData, "pro_price_usd"),
    "El precio del Plan Pro (USD)",
    0
  );
  if (!proUsdParsed.ok) return proUsdParsed;

  const trialParsed = parseOptionalInt(
    str(formData, "trial_days"),
    "Los días de prueba",
    0,
    90
  );
  if (!trialParsed.ok) return trialParsed;

  const billingPeriodLabel = str(formData, "billing_period_label") ?? "por mes";
  const pricingNote = str(formData, "pricing_note");

  const taglinesParsed = parsePlanTaglinesForm(formData);
  if (!taglinesParsed.ok) return taglinesParsed;

  const featuresParsed = parsePlanFeaturesJson(str(formData, "plan_features_json"));
  if (!featuresParsed.ok) return featuresParsed;

  const faqsParsed = parseLandingFaqsJson(str(formData, "landing_faqs_json"));
  if (!faqsParsed.ok) return faqsParsed;

  const rawDemoSlug = str(formData, "demo_club_slug");
  let demoClubSlug: string | null = null;
  if (rawDemoSlug) {
    const { data: clubRow } = await db
      .from("clubs")
      .select("slug, status")
      .eq("slug", rawDemoSlug)
      .maybeSingle<{ slug: string; status: string }>();
    if (!clubRow) {
      return {
        ok: false,
        error: "El club demo seleccionado no existe.",
      };
    }
    if (clubRow.status === "SUSPENDIDO") {
      return {
        ok: false,
        error: "No podés seleccionar un club suspendido como demo pública.",
      };
    }
    demoClubSlug = clubRow.slug;
  }

  const { error } = await db.from("platform_settings").upsert(
    {
      id: 1,
      sales_whatsapp: salesWhatsapp,
      sales_email: rawEmail,
      instagram_url: instagramUrl,
      show_prices: showPrices,
      basic_price_ars: basicParsed.value,
      club_price_ars: clubParsed.value,
      pro_price_ars: proParsed.value,
      basic_price_usd: basicUsdParsed.value,
      club_price_usd: clubUsdParsed.value,
      pro_price_usd: proUsdParsed.value,
      billing_period_label: billingPeriodLabel,
      trial_days: trialParsed.value,
      pricing_note: pricingNote,
      demo_club_slug: demoClubSlug,
      plan_taglines: taglinesParsed.value,
      plan_features: featuresParsed.value,
      landing_faqs: faqsParsed.value,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) return { ok: false, error: translateError(error) };

  revalidatePath("/");
  revalidatePath("/login");
  revalidatePath("/superadmin/configuracion");

  return { ok: true, message: "Configuración comercial guardada." };
}
