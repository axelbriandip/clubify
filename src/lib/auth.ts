export type UserRole = "SUPERADMIN" | "ADMIN_CLUB";

export type Profile = {
  id: string;
  role: UserRole;
  club_id: string | null;
  is_active: boolean;
};

/** Ruta de inicio según el rol del usuario. */
export function homeForProfile(
  profile: Pick<Profile, "role" | "club_id">
): string {
  if (profile.role === "SUPERADMIN") return "/superadmin";
  if (profile.club_id) return `/admin/club/${profile.club_id}`;
  return "/login";
}
