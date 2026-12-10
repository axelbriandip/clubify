import type { EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import {
  getEmailSiteUrl,
  sendAdminWelcomeConfirmedEmail,
  sendInternalAccountConfirmedEmail,
} from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "email",
]);

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash")?.trim() ?? "";
  const rawType = (searchParams.get("type")?.trim() ?? "signup") as EmailOtpType;
  const siteUrl = getEmailSiteUrl(origin);

  if (!tokenHash || !ALLOWED_OTP_TYPES.has(rawType)) {
    return NextResponse.redirect(`${siteUrl}/login?error=confirm_failed`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: rawType,
  });

  if (error || !data.user) {
    console.error("[auth/confirm] verifyOtp falló:", error?.message);
    return NextResponse.redirect(`${siteUrl}/login?error=confirm_failed`);
  }

  const user = data.user;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, club_id, first_name, last_name, email, is_active")
    .eq("id", user.id)
    .maybeSingle<{
      id: string;
      role: string;
      club_id: string | null;
      first_name: string | null;
      last_name: string | null;
      email: string | null;
      is_active: boolean;
    }>();

  let clubName = "tu club";
  if (profile?.club_id) {
    const { data: club } = await supabase
      .from("clubs")
      .select("id, name")
      .eq("id", profile.club_id)
      .maybeSingle<{ id: string; name: string }>();
    if (club?.name) clubName = club.name;
  }

  // Idempotencia: enviar Correos 3 y 4 exactamente una vez por usuario.
  try {
    const authAdmin = createAdminClient();
    const { data: freshUserRes } = await authAdmin.auth.admin.getUserById(user.id);
    const freshUser = freshUserRes?.user;
    const alreadySent = Boolean(freshUser?.app_metadata?.welcome_emails_sent_at);

    if (!alreadySent && profile?.club_id) {
      const confirmedAtIso = new Date().toISOString();
      await authAdmin.auth.admin.updateUserById(user.id, {
        app_metadata: {
          ...(freshUser?.app_metadata ?? {}),
          welcome_emails_sent_at: confirmedAtIso,
        },
      });

      const targetEmail = profile.email || user.email || "";
      const adminFullName =
        [profile.first_name, profile.last_name].filter(Boolean).join(" ") || null;

      if (targetEmail) {
        const results = await Promise.allSettled([
          sendInternalAccountConfirmedEmail({
            clubId: profile.club_id,
            clubName,
            adminEmail: targetEmail,
            adminName: adminFullName,
            confirmedAtIso,
            siteUrl,
          }),
          sendAdminWelcomeConfirmedEmail({
            to: targetEmail,
            clubId: profile.club_id,
            clubName,
            adminFirstName: profile.first_name,
            siteUrl,
          }),
        ]);
        for (const r of results) {
          if (r.status === "rejected") {
            console.error("[auth/confirm] Error enviando correo post-confirmación:", r.reason);
          }
        }
      }
    }
  } catch (err) {
    console.error("[auth/confirm] Error inesperado en notificaciones:", err);
  }

  if (profile && !profile.is_active) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${siteUrl}/login?error=disabled`);
  }

  const destination =
    profile?.role === "ADMIN_CLUB" && profile.club_id
      ? `${siteUrl}/admin/club/${profile.club_id}`
      : profile?.role === "SUPERADMIN"
        ? `${siteUrl}/superadmin`
        : `${siteUrl}/login`;

  return NextResponse.redirect(destination);
}
