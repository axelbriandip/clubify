"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homeForProfile, type Profile } from "@/lib/auth";

export type LoginState = { error?: string } | undefined;

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  if (!email || !password) {
    return { error: "Ingresá tu email y contraseña." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    const msg = error?.message?.toLowerCase() ?? "";
    if (
      error?.code === "email_not_confirmed" ||
      msg.includes("email not confirmed")
    ) {
      return {
        error:
          "Tu correo todavía no está confirmado. Revisá tu casilla y hacé clic en el enlace de confirmación.",
      };
    }
    return { error: "Email o contraseña incorrectos." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, club_id, is_active")
    .eq("id", data.user.id)
    .maybeSingle<Profile>();

  if (!profile) {
    await supabase.auth.signOut();
    return {
      error: "Tu usuario no tiene un perfil asignado. Contactá a Grex Club.",
    };
  }
  if (!profile.is_active) {
    await supabase.auth.signOut();
    return { error: "Tu usuario está desactivado. Contactá a Grex Club." };
  }

  // `next` solo se respeta si es una ruta interna (evita open redirect);
  // el proxy valida igualmente que el rol pueda acceder.
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login")
      ? next
      : null;

  redirect(safeNext ?? homeForProfile(profile));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
