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
import { getPublicClubBySlug } from "@/lib/public-club";
import { resolveSectionBanner } from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) return { title: "Quiénes Somos" };
  return {
    title: "Quiénes Somos",
    description: `Información institucional y autoridades de ${club.name}.`,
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
  if (!club) notFound();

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
        eyebrow="Club · Institucional"
        title="Quiénes Somos"
        breadcrumbCurrent="Quiénes Somos"
        banner={resolveSectionBanner(club, "quienes_somos")}
        tabs={[
          {
            label: "Quiénes Somos",
            href: `/${club.slug}/club/quienes-somos`,
            active: true,
          },
          {
            label: "Historia",
            href: `/${club.slug}/club/historia`,
            active: false,
          },
          {
            label: "Contacto",
            href: `/${club.slug}/club/contacto`,
            active: false,
          },
        ]}
      />

      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
          {isEmpty ? (
            <PublicEmptyState
              icon={Building2}
              description="Todavía no hay información institucional ni autoridades cargadas para mostrar."
            />
          ) : (
            <>
              {blocksList.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {blocksList.map((block, idx) => (
                    <div
                      key={block.id}
                      className={cn(
                        "rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7",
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
                        <h2 className="font-club-display mb-3 text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                          {block.subtitle}
                        </h2>
                      )}
                      <SafeParagraphs
                        text={block.paragraph}
                        paragraphClassName={cn(
                          "leading-relaxed text-slate-600",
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
                        backgroundColor: "var(--club-primary-soft)",
                        color: "var(--club-accent-ink)",
                      }}
                    >
                      <Users className="h-5 w-5" />
                    </span>
                    <h2 className="font-club-display text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
                      Autoridades
                    </h2>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {authoritiesList.map((auth) => (
                      <div
                        key={auth.id}
                        className="group club-card-hover flex flex-col items-center overflow-hidden rounded-2xl border border-slate-200/80 border-t-4 bg-white p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                        style={{ borderTopColor: "var(--club-primary)" }}
                      >
                        <div className="mb-4 h-24 w-24 overflow-hidden rounded-full bg-slate-100 ring-2 ring-slate-200">
                          {auth.photo_url ? (
                            <img
                              src={auth.photo_url}
                              alt={`${auth.first_name} ${auth.last_name}`}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-lg font-bold text-slate-500">
                              {getInitials(auth.first_name, auth.last_name)}
                            </div>
                          )}
                        </div>
                        {auth.role && (
                          <p
                            className="mb-1 text-[11px] font-bold tracking-[0.14em] uppercase"
                            style={{ color: "var(--club-accent-ink)" }}
                          >
                            {auth.role}
                          </p>
                        )}
                        <p className="font-club-display text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                          {auth.first_name} {auth.last_name}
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
