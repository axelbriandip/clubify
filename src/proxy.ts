import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { homeForProfile, type Profile } from "@/lib/auth";

/**
 * Protección de rutas (Next.js 16: `proxy.ts` reemplaza a `middleware.ts`).
 *  - /superadmin/**            -> solo SUPERADMIN
 *  - /admin/club/[clubId]/**   -> SUPERADMIN, o ADMIN_CLUB con club_id === clubId
 *  - /login                    -> si ya hay sesión, redirige según rol
 * La autorización definitiva la imponen las políticas RLS de la base de datos.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getUser() valida el JWT contra Supabase Auth (no confiar en getSession()).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Redirección que conserva las cookies de sesión refrescadas.
  const redirectTo = (path: string, search?: Record<string, string>) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    if (search) {
      Object.entries(search).forEach(([k, v]) => url.searchParams.set(k, v));
    }
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };

  const isProtected =
    pathname === "/superadmin" ||
    pathname.startsWith("/superadmin/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");
  const isLogin = pathname === "/login";

  if (!isProtected && !isLogin) return response;

  // Sin sesión
  if (!user) {
    if (isLogin) return response;
    return redirectTo("/login", { next: pathname });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, club_id, is_active")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  // Usuario autenticado sin perfil o desactivado: se cierra la sesión.
  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return redirectTo("/login", {
      error: profile ? "disabled" : "no_profile",
    });
  }

  const home = homeForProfile(profile);

  if (isLogin) return redirectTo(home);

  if (pathname === "/superadmin" || pathname.startsWith("/superadmin/")) {
    if (profile.role !== "SUPERADMIN") return redirectTo(home);
    return response;
  }

  // /admin/club/[clubId]/...
  const match = pathname.match(/^\/admin\/club\/([^/]+)/);
  if (!match) return redirectTo(home);

  if (profile.role === "SUPERADMIN") return response;
  if (profile.club_id === match[1]) return response;
  return redirectTo(home);
}

export const config = {
  matcher: [
    "/login",
    "/superadmin/:path*",
    "/admin/:path*",
  ],
};
