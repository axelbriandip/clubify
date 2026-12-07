import {
  getClubInitials,
  pickClubCrest,
  type PublicClub,
} from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

type ClubCrestProps = {
  club: Pick<
    PublicClub,
    "name" | "short_name" | "logo_original_url" | "logo_white_url" | "logo_black_url"
  >;
  surface: "dark" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASSES: Record<NonNullable<ClubCrestProps["size"]>, string> = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
};

export function ClubCrest({
  club,
  surface,
  size = "md",
  className,
}: ClubCrestProps) {
  const logoUrl = pickClubCrest(club, surface);
  const sizeClass = SIZE_CLASSES[size];

  if (logoUrl) {
    return (
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden",
          sizeClass,
          className
        )}
      >
        <img
          src={logoUrl}
          alt={`Escudo de ${club.short_name || club.name}`}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight",
        surface === "dark"
          ? "bg-white/15 text-white ring-1 ring-white/25"
          : "bg-slate-900/10 text-slate-900 ring-1 ring-slate-900/15",
        sizeClass,
        className
      )}
      aria-hidden="true"
    >
      {getClubInitials(club)}
    </div>
  );
}
