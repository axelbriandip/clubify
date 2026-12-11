import { getClubInitials, pickClubCrest, type PublicClub } from "@/lib/public-helpers";
import type { AppLocale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

type NewsFallbackCoverProps = {
  club: Pick<
    PublicClub,
    | "name"
    | "short_name"
    | "primary_color"
    | "secondary_color"
    | "logo_original_url"
    | "logo_white_url"
    | "logo_black_url"
    | "logo_on_light"
    | "logo_on_dark"
  >;
  categoryName?: string | null;
  locale?: AppLocale;
  compact?: boolean;
  className?: string;
};

export function NewsFallbackCover({
  club,
  categoryName,
  locale = "es-AR",
  compact = false,
  className,
}: NewsFallbackCoverProps) {
  const crestUrl = pickClubCrest(club, "dark");
  const initials = getClubInitials(club);
  const badgeText =
    categoryName?.trim() ||
    (locale === "en" ? "OFFICIAL ANNOUNCEMENT" : "COMUNICADO OFICIAL");

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-5 text-center text-white select-none",
        className
      )}
      style={{
        background: `radial-gradient(circle at 82% 20%, ${club.secondary_color || club.primary_color} 0%, ${club.primary_color} 55%, #09090b 100%)`,
      }}
    >
      {crestUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={crestUrl}
          alt={club.name}
          className={cn(
            "object-contain drop-shadow-md",
            compact ? "mb-2.5 h-14 w-14" : "mb-3.5 h-20 w-20 sm:h-24 sm:w-24"
          )}
        />
      ) : (
        <div
          className={cn(
            "flex items-center justify-center rounded-2xl bg-white/15 font-extrabold tracking-tight",
            compact ? "mb-2.5 h-12 w-12 text-base" : "mb-3.5 h-16 w-16 text-xl"
          )}
        >
          {initials}
        </div>
      )}

      <span
        className={cn(
          "max-w-[90%] truncate rounded-full bg-white/15 font-bold tracking-[0.16em] uppercase backdrop-blur-xs",
          compact ? "px-2.5 py-0.5 text-[10px]" : "px-3.5 py-1 text-[11px]"
        )}
      >
        {badgeText}
      </span>
    </div>
  );
}
