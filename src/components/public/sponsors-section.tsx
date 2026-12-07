import type { CSSProperties } from "react";
import type { Sponsor, SponsorCategory } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import { sanitizeExternalHttpUrl } from "@/lib/public-helpers";

type SponsorsSectionProps = {
  categories: SponsorCategory[];
  sponsors: Sponsor[];
  locale?: AppLocale;
};

type SponsorGroup = {
  id: string;
  name: string;
  items: Sponsor[];
};

function SponsorLogoCard({
  sponsor,
  visitPrefix,
}: {
  sponsor: Sponsor;
  visitPrefix: string;
}) {
  const safeUrl = sanitizeExternalHttpUrl(sponsor.website_url);

  const cardBody = (
    <div className="club-card-hover flex h-20 w-40 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-focus-visible:-translate-y-0.5 group-focus-visible:shadow-md sm:h-22 sm:w-44">
      {sponsor.logo_url ? (
        <div className="relative isolate flex h-full w-full items-center justify-center overflow-hidden rounded-md bg-white">
          <img
            src={sponsor.logo_url}
            alt={sponsor.name}
            className="max-h-full max-w-full object-contain grayscale contrast-125 transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100 group-focus-visible:scale-105 group-focus-visible:grayscale-0 group-focus-visible:contrast-100"
          />
          <div
            className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0"
            style={{ backgroundColor: "var(--club-accent-ink)" }}
            aria-hidden="true"
          />
        </div>
      ) : (
        <span
          className="line-clamp-2 text-center text-xs font-bold transition-colors duration-300 group-hover:text-slate-900"
          style={{ color: "var(--club-accent-ink)" }}
        >
          {sponsor.name}
        </span>
      )}
    </div>
  );

  if (safeUrl) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={sponsor.name}
        aria-label={`${visitPrefix} ${sponsor.name}`}
        className="group shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
      >
        {cardBody}
      </a>
    );
  }

  return (
    <div tabIndex={0} className="group shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2">
      {cardBody}
    </div>
  );
}

function SponsorMarqueeRow({
  group,
  visitPrefix,
}: {
  group: SponsorGroup;
  visitPrefix: string;
}) {
  const minItemsPerHalf = 8;
  const repeats = Math.max(1, Math.ceil(minItemsPerHalf / group.items.length));
  const halfTrack: Sponsor[] = [];
  for (let i = 0; i < repeats; i++) {
    halfTrack.push(...group.items);
  }

  const durationSeconds = Math.max(22, halfTrack.length * 3.5);
  const trackStyle = {
    "--marquee-duration": `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-[var(--club-border)]" aria-hidden="true" />
        <h3 className="text-[11px] font-bold tracking-[0.2em] text-[var(--club-fg-muted)] uppercase">
          {group.name}
        </h3>
        <div className="h-px flex-1 bg-[var(--club-border)]" aria-hidden="true" />
      </div>

      <div className="sponsor-marquee-container relative overflow-hidden py-1">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[var(--club-surface)] to-transparent sm:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[var(--club-surface)] to-transparent sm:w-20" />
        <div className="sponsor-marquee-track" style={trackStyle}>
          <div className="flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6">
            {halfTrack.map((sponsor, idx) => (
              <SponsorLogoCard
                key={`${group.id}-a-${sponsor.id}-${idx}`}
                sponsor={sponsor}
                visitPrefix={visitPrefix}
              />
            ))}
          </div>
          <div
            className="sponsor-marquee-duplicate flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6"
            aria-hidden="true"
          >
            {halfTrack.map((sponsor, idx) => (
              <SponsorLogoCard
                key={`${group.id}-b-${sponsor.id}-${idx}`}
                sponsor={sponsor}
                visitPrefix={visitPrefix}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SponsorsSection({
  categories,
  sponsors,
  locale = DEFAULT_LOCALE,
}: SponsorsSectionProps) {
  if (sponsors.length === 0) return null;
  const copy = getPublicClubCopy(locale).sponsors;

  const groups: SponsorGroup[] = [];
  const usedIds = new Set<string>();

  for (const cat of categories) {
    const inCat = sponsors.filter((s) => s.sponsor_category_id === cat.id);
    if (inCat.length > 0) {
      groups.push({ id: cat.id, name: cat.name, items: inCat });
      inCat.forEach((s) => usedIds.add(s.id));
    }
  }

  const uncategorized = sponsors.filter((s) => !usedIds.has(s.id));
  if (uncategorized.length > 0) {
    groups.push({
      id: "legacy-uncategorized",
      name: "Sponsors",
      items: uncategorized,
    });
  }

  if (groups.length === 0) return null;

  return (
    <section
      id="sponsors"
      className="scroll-mt-20 border-t border-[var(--club-border)] bg-[var(--club-surface)] py-14"
      aria-labelledby="sponsors-heading"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <div className="text-center">
          <p
            className="text-xs font-bold tracking-[0.16em] uppercase"
            style={{ color: "var(--club-accent)" }}
          >
            {copy.eyebrow}
          </p>
          <h2
            id="sponsors-heading"
            className="font-club-display mt-1 text-3xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase sm:text-4xl"
          >
            {copy.title}
          </h2>
        </div>

        <div className="space-y-8">
          {groups.map((group) => (
            <SponsorMarqueeRow
              key={group.id}
              group={group}
              visitPrefix={copy.visitPrefix}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
