import type { CSSProperties } from "react";
import { PublicSectionHeader } from "@/components/public/public-section-header";
import { SquadMemberCard } from "@/components/public/squad-member-card";
import type { SquadMember } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";

type FeaturedSquadCarouselProps = {
  slug: string;
  clubId?: string;
  clubName?: string;
  disciplineId: string;
  categoryId: string;
  disciplineName: string;
  categoryName: string;
  players: SquadMember[];
  isPro: boolean;
  locale?: AppLocale;
  timezone?: string;
};

export function FeaturedSquadCarousel({
  slug,
  clubId,
  clubName,
  disciplineId,
  categoryId,
  disciplineName,
  categoryName,
  players,
  isPro,
  locale = DEFAULT_LOCALE,
  timezone = DEFAULT_TIME_ZONE,
}: FeaturedSquadCarouselProps) {
  if (players.length === 0) return null;
  const copy = getPublicClubCopy(locale).home;

  const minItemsPerHalf = 8;
  const repeats = Math.max(1, Math.ceil(minItemsPerHalf / players.length));
  const halfTrack: SquadMember[] = [];
  for (let i = 0; i < repeats; i++) {
    halfTrack.push(...players);
  }

  const durationSeconds = Math.max(26, halfTrack.length * 4);
  const trackStyle = {
    "--marquee-duration": `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <section
      className="border-t border-[var(--club-border)] bg-[var(--club-canvas)] py-14"
      aria-labelledby="featured-squad-heading"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <PublicSectionHeader
          eyebrow={copy.featuredSquadEyebrow}
          title={`${disciplineName} · ${categoryName}`}
          headingId="featured-squad-heading"
          actionLabel={copy.viewFullSquad}
          actionHref={`/${slug}/planteles?discipline=${disciplineId}&category=${categoryId}`}
        />

        <div className="sponsor-marquee-container relative overflow-hidden py-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[var(--club-canvas)] to-transparent sm:w-16" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--club-canvas)] to-transparent sm:w-16" />

          <div className="sponsor-marquee-track" style={trackStyle}>
            <div className="flex shrink-0 items-stretch gap-4 pr-4 sm:gap-5 sm:pr-5">
              {halfTrack.map((player, idx) => (
                <SquadMemberCard
                  key={`a-${player.id}-${idx}`}
                  member={player}
                  slug={slug}
                  clubId={clubId}
                  clubName={clubName}
                  disciplineId={disciplineId}
                  categoryId={categoryId}
                  isPro={isPro}
                  fixedWidth
                  locale={locale}
                  timezone={timezone}
                />
              ))}
            </div>
            <div
              className="sponsor-marquee-duplicate flex shrink-0 items-stretch gap-4 pr-4 sm:gap-5 sm:pr-5"
              aria-hidden="true"
            >
              {halfTrack.map((player, idx) => (
                <SquadMemberCard
                  key={`b-${player.id}-${idx}`}
                  member={player}
                  slug={slug}
                  clubId={clubId}
                  clubName={clubName}
                  disciplineId={disciplineId}
                  categoryId={categoryId}
                  isPro={isPro}
                  fixedWidth
                  locale={locale}
                  timezone={timezone}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
