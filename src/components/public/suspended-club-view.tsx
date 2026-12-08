import { PauseCircle } from "lucide-react";
import { ClubCrest } from "@/components/public/club-crest";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import type { PublicClub } from "@/lib/public-helpers";

type SuspendedClubViewProps = {
  club: PublicClub;
  fontClassName?: string;
  locale?: AppLocale;
};

export function SuspendedClubView({
  club,
  fontClassName,
  locale,
}: SuspendedClubViewProps) {
  const copy = getPublicClubCopy(locale ?? club.locale ?? DEFAULT_LOCALE).suspended;
  return (
    <div
      className={`club-public-root flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-16 text-center text-slate-900 ${fontClassName ?? ""}`}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-5 flex justify-center">
          <ClubCrest club={club} surface="light" size="lg" />
        </div>
        <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
          <PauseCircle className="h-3.5 w-3.5" />
          {copy.title}
        </div>
        <h1 className="font-club-display text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
          {club.name}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {copy.description}
        </p>
        <p className="mt-8 text-xs font-medium text-slate-400">
          Powered by Grex Club
        </p>
      </div>
    </div>
  );
}
