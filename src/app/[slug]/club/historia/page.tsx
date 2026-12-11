import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { History } from "lucide-react";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { SafeParagraphs } from "@/components/public/safe-paragraphs";
import { ShareTrigger } from "@/components/public/share-trigger";
import {
  CLUB_HISTORY_COLUMNS,
  type ClubHistoryMilestone,
} from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  buildMilestoneWhatsAppMessage,
  isSectionVisible,
  resolveSectionBanner,
  truncateAtWordBoundary,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) return { title: "History" };
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale).clubPages;
  return {
    title: copy.historyTitle,
    description: `${copy.historyDescriptionPrefix} ${club.name}.`,
  };
}

export default async function PublicClubHistoriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club || !isSectionVisible(club, "historia")) notFound();
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale);

  const supabase = await createClient();
  const { data: milestones } = await supabase
    .from("club_history_milestones")
    .select(CLUB_HISTORY_COLUMNS)
    .eq("club_id", club.id)
    .order("display_order", { ascending: true })
    .order("id", { ascending: true })
    .returns<ClubHistoryMilestone[]>();

  const milestonesList = milestones ?? [];

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow={copy.clubPages.eyebrow}
        title={copy.clubPages.historyTitle}
        breadcrumbCurrent={copy.clubPages.historyTitle}
        banner={resolveSectionBanner(club, "historia")}
        locale={effectiveLocale}
        tabs={[
          ...(isSectionVisible(club, "quienes_somos")
            ? [
                {
                  label: copy.nav.about,
                  href: `/${club.slug}/club/quienes-somos`,
                  active: false,
                },
              ]
            : []),
          {
            label: copy.nav.history,
            href: `/${club.slug}/club/historia`,
            active: true,
          },
          ...(isSectionVisible(club, "contacto")
            ? [
                {
                  label: copy.nav.contact,
                  href: `/${club.slug}/club/contacto`,
                  active: false,
                },
              ]
            : []),
        ]}
      />

      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {milestonesList.length === 0 ? (
            <PublicEmptyState
              icon={History}
              locale={effectiveLocale}
              description={copy.clubPages.historyEmpty}
            />
          ) : (
            <div className="relative space-y-8 md:space-y-10">
              {/* Eje central en desktop, eje izquierdo en móvil */}
              <div
                className="absolute top-2 bottom-2 left-3 w-0.5 bg-[var(--club-border)] md:left-1/2 md:-translate-x-1/2"
                aria-hidden="true"
              />

              {milestonesList.map((item, idx) => {
                const isRight = idx % 2 === 1;
                return (
                  <div
                    key={item.id}
                    className="relative pl-10 md:grid md:grid-cols-2 md:gap-10 md:pl-0"
                  >
                    {/* Nodo del timeline */}
                    <span
                      className="absolute top-6 left-1 h-4 w-4 rounded-full border-2 border-[var(--club-surface)] shadow-sm md:left-1/2 md:-translate-x-1/2"
                      style={{ backgroundColor: "var(--club-primary)" }}
                      aria-hidden="true"
                    />

                    <article
                      id={`hito-${item.id}`}
                      className={cn(
                        "group club-card-hover scroll-mt-24 rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
                        isRight ? "md:col-start-2" : "md:col-start-1"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className="font-club-display inline-block rounded-lg px-3 py-0.5 text-lg leading-none font-extrabold tracking-wide uppercase"
                          style={{
                            backgroundColor: "var(--club-soft-active)",
                            color: "var(--club-accent)",
                          }}
                        >
                          {item.date_label}
                        </span>

                        <ShareTrigger
                          pathWithHash={`/${club.slug}/club/historia#hito-${item.id}`}
                          shareTitle={`${item.date_label} — ${item.title}`}
                          locale={effectiveLocale}
                          clubId={club.id}
                          analyticsSection="club"
                          timeZone={club.timezone}
                          buildWhatsAppText={(url) =>
                            buildMilestoneWhatsAppMessage({
                              clubName: club.short_name || club.name,
                              dateLabel: item.date_label,
                              title: item.title,
                              excerpt: item.content
                                ? truncateAtWordBoundary(item.content, 130)
                                : item.subtitle,
                              url,
                            })
                          }
                        />
                      </div>

                      <h2 className="font-club-display mt-3 text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                        {item.title}
                      </h2>

                      {item.subtitle && (
                        <p className="mt-0.5 text-sm font-semibold text-[var(--club-fg-muted)]">
                          {item.subtitle}
                        </p>
                      )}

                      {item.image_url && (
                        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--club-border)] bg-[var(--club-surface-alt)]">
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}

                      <SafeParagraphs
                        text={item.content}
                        className="mt-4"
                        paragraphClassName="text-sm leading-relaxed text-[var(--club-fg-muted)] sm:text-base"
                      />
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
