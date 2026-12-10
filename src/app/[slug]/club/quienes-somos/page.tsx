import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Building2, Users } from "lucide-react";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { SafeParagraphs } from "@/components/public/safe-paragraphs";
import {
  CLUB_ABOUT_BLOCK_COLUMNS,
  CLUB_AUTHORITY_COLUMNS,
  type ClubAboutBlock,
  type ClubAuthority,
} from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  formatAuthorityName,
  formatAuthorityRole,
  isSectionVisible,
  resolveSectionBanner,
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
  if (!club) return { title: "About" };
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale).clubPages;
  return {
    title: copy.aboutTitle,
    description: `${copy.aboutDescriptionPrefix} ${club.name}.`,
  };
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "AU";
}

export default async function PublicClubQuienesSomosPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club || !isSectionVisible(club, "quienes_somos")) notFound();
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale);

  const supabase = await createClient();
  const [{ data: aboutBlocks }, { data: authorities }] = await Promise.all([
    supabase
      .from("club_about_blocks")
      .select(CLUB_ABOUT_BLOCK_COLUMNS)
      .eq("club_id", club.id)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<ClubAboutBlock[]>(),
    supabase
      .from("club_authorities")
      .select(CLUB_AUTHORITY_COLUMNS)
      .eq("club_id", club.id)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<ClubAuthority[]>(),
  ]);

  const blocksList = aboutBlocks ?? [];
  const authoritiesList = authorities ?? [];
  const isEmpty = blocksList.length === 0 && authoritiesList.length === 0;

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow={copy.clubPages.eyebrow}
        title={copy.clubPages.aboutTitle}
        breadcrumbCurrent={copy.clubPages.aboutTitle}
        banner={resolveSectionBanner(club, "quienes_somos")}
        locale={effectiveLocale}
        tabs={[
          {
            label: copy.nav.about,
            href: `/${club.slug}/club/quienes-somos`,
            active: true,
          },
          ...(isSectionVisible(club, "historia")
            ? [
                {
                  label: copy.nav.history,
                  href: `/${club.slug}/club/historia`,
                  active: false,
                },
              ]
            : []),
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
        <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
          {isEmpty ? (
            <PublicEmptyState
              icon={Building2}
              locale={effectiveLocale}
              description={copy.clubPages.aboutEmpty}
            />
          ) : (
            <>
              {blocksList.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {blocksList.map((block, idx) => (
                    <div
                      key={block.id}
                      className={cn(
                        "rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs sm:p-7",
                        idx === 0 &&
                          blocksList.length > 1 &&
                          "border-l-4 md:col-span-2"
                      )}
                      style={
                        idx === 0 && blocksList.length > 1
                          ? { borderLeftColor: "var(--club-primary)" }
                          : undefined
                      }
                    >
                      {block.subtitle && (
                        <h2 className="font-club-display mb-3 text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                          {block.subtitle}
                        </h2>
                      )}
                      <SafeParagraphs
                        text={block.paragraph}
                        paragraphClassName={cn(
                          "leading-relaxed text-[var(--club-fg-muted)]",
                          idx === 0 ? "text-base sm:text-lg" : "text-sm sm:text-base"
                        )}
                      />
                    </div>
                  ))}
                </div>
              )}

              {authoritiesList.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: "var(--club-soft-active)",
                        color: "var(--club-accent)",
                      }}
                    >
                      <Users className="h-5 w-5" />
                    </span>
                    <h2 className="font-club-display text-3xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                      {copy.clubPages.authoritiesTitle}
                    </h2>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {authoritiesList.map((auth) => (
                      <div
                        key={auth.id}
                        className="group club-card-hover flex flex-col items-center overflow-hidden rounded-2xl border border-[var(--club-border)] border-t-4 bg-[var(--club-surface)] p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                        style={{ borderTopColor: "var(--club-primary)" }}
                      >
                        <div className="mb-4 h-24 w-24 overflow-hidden rounded-full bg-[var(--club-surface-alt)] ring-2 ring-[var(--club-border)]">
                          {auth.photo_url ? (
                            <img
                              src={auth.photo_url}
                              alt={`${auth.first_name} ${auth.last_name}`}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[var(--club-fg-muted)]">
                              {getInitials(auth.first_name, auth.last_name)}
                            </div>
                          )}
                        </div>
                        {(() => {
                          const formattedRole = formatAuthorityRole(
                            auth.role,
                            auth.gender
                          );
                          return (
                            formattedRole && (
                              <p
                                className="mb-1 text-[11px] font-bold tracking-[0.14em] uppercase"
                                style={{ color: "var(--club-accent)" }}
                              >
                                {formattedRole}
                              </p>
                            )
                          );
                        })()}
                        <p className="font-club-display text-xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                          {formatAuthorityName(auth.first_name, auth.last_name)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
