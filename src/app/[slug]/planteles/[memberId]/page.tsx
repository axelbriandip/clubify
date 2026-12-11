import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Shield, Trophy } from "lucide-react";
import { SafeParagraphs } from "@/components/public/safe-paragraphs";
import { ShareMemberButtons } from "@/components/public/share-member-buttons";
import { isValidUuid } from "@/lib/auth-guard";
import {
  DISCIPLINE_COLUMNS,
  SQUAD_CATEGORY_COLUMNS,
  SQUAD_MEMBER_COLUMNS,
  type CareerHistoryItem,
  type Discipline,
  type SquadCategory,
  type SquadMember,
} from "@/lib/clubs";
import { calculateAge, formatDate } from "@/lib/format";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { DOMINANT_SIDE_LABELS } from "@/lib/planteles";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  formatSquadRoleForMember,
  getBannerImageStyle,
  getSiteBaseUrlFromEnv,
  isSectionVisible,
  pickClubIconUrl,
  resolveSectionBanner,
  sanitizeExternalHttpUrl,
  truncateAtWordBoundary,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; memberId: string }>;
}): Promise<Metadata> {
  const { slug, memberId } = await params;
  const club = await getPublicClubBySlug(slug);
  if (
    !club ||
    !isSectionVisible(club, "planteles") ||
    !PLAN_LIMITS[club.plan_type].canUseDetailedPlayerProfile ||
    !isValidUuid(memberId)
  ) {
    return { title: "Ficha de plantel" };
  }

  const supabase = await createClient();
  const { data: member } = await supabase
    .from("squad_members")
    .select("first_name, last_name, position_or_role, gender, photo_url, biography")
    .eq("id", memberId)
    .eq("club_id", club.id)
    .maybeSingle<{
      first_name: string;
      last_name: string;
      position_or_role: string | null;
      gender: "M" | "F" | "N";
      photo_url: string | null;
      biography: string | null;
    }>();

  if (!member) return { title: "Planteles" };
  const fullName = `${member.first_name} ${member.last_name}`.trim();
  const roleLabel = member.position_or_role
    ? formatSquadRoleForMember(member.position_or_role, member.gender)
    : null;
  const title = roleLabel ? `${fullName} — ${roleLabel}` : fullName;
  const description = member.biography
    ? truncateAtWordBoundary(member.biography, 150)
    : `${fullName}${roleLabel ? ` · ${roleLabel}` : ""} · ${club.name}`;
  const ogImage =
    sanitizeExternalHttpUrl(member.photo_url) ?? pickClubIconUrl(club);

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${club.short_name || club.name}`,
      description,
      type: "profile",
      images: ogImage ? [{ url: ogImage, alt: fullName }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: `${title} | ${club.short_name || club.name}`,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function PublicMemberDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; memberId: string }>;
  searchParams: Promise<{ discipline?: string; category?: string }>;
}) {
  const { slug, memberId } = await params;
  const query = await searchParams;
  const club = await getPublicClubBySlug(slug);

  // Guard estricto: ficha individual habilitada en Plan Club y Plan Pro
  if (
    !club ||
    !isSectionVisible(club, "planteles") ||
    !PLAN_LIMITS[club.plan_type].canUseDetailedPlayerProfile ||
    !isValidUuid(memberId)
  ) {
    notFound();
  }

  const supabase = await createClient();
  const { data: member } = await supabase
    .from("squad_members")
    .select(SQUAD_MEMBER_COLUMNS)
    .eq("id", memberId)
    .eq("club_id", club.id)
    .maybeSingle<SquadMember>();

  if (!member) notFound();

  const { data: memberLinks } = await supabase
    .from("squad_member_categories")
    .select("category_id")
    .eq("member_id", member.id)
    .eq("club_id", club.id)
    .returns<{ category_id: string }[]>();
  const origin = getSiteBaseUrlFromEnv();

  const assignedCatIds = Array.from(
    new Set([
      ...(memberLinks ?? []).map((l) => l.category_id),
      member.category_id,
    ])
  );
  const { data: assignedCategories } = await supabase
    .from("categories")
    .select(SQUAD_CATEGORY_COLUMNS)
    .in("id", assignedCatIds)
    .eq("club_id", club.id)
    .returns<SquadCategory[]>();

  const categoriesList = assignedCategories ?? [];
  const preferredCategoryId =
    query.category && categoriesList.some((c) => c.id === query.category)
      ? query.category
      : member.category_id;
  const category =
    categoriesList.find((c) => c.id === preferredCategoryId) ??
    categoriesList[0] ??
    null;

  const { data: discipline } = category
    ? await supabase
        .from("disciplines")
        .select(DISCIPLINE_COLUMNS)
        .eq("id", category.discipline_id)
        .eq("club_id", club.id)
        .maybeSingle<Discipline>()
    : { data: null };

  const backDiscipline = query.discipline || discipline?.id || "";
  const backCategory = query.category || category?.id || "";
  const backParams = new URLSearchParams();
  if (backDiscipline) backParams.set("discipline", backDiscipline);
  if (backCategory) backParams.set("category", backCategory);
  const backHref = backParams.toString()
    ? `/${club.slug}/planteles?${backParams.toString()}`
    : `/${club.slug}/planteles`;

  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale);
  const age = calculateAge(member.birth_date, club.timezone);
  const originParts = [member.birth_city, member.birth_country].filter(
    (v): v is string => Boolean(v && v.trim())
  );
  const career: CareerHistoryItem[] = Array.isArray(member.career_history)
    ? member.career_history
    : [];

  const initials =
    `${member.first_name[0] ?? ""}${member.last_name[0] ?? ""}`.toUpperCase() ||
    "CL";
  const showJersey =
    member.member_type === "PLAYER" && member.jersey_number !== null;
  const detailBanner = resolveSectionBanner(club, "plantel_detalle");
  const hasBioAndCareer = Boolean(member.biography) && career.length > 0;

  return (
    <div>
      {/* Hero de perfil sobre superficie oscura */}
      <section
        className="club-stadium-pattern relative overflow-hidden border-b-4 text-white"
        style={{
          backgroundColor: "var(--club-surface-dark)",
          borderBottomColor: "var(--club-primary)",
        }}
      >
        {detailBanner && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <img
              src={detailBanner.url}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover grayscale contrast-110 brightness-95"
              style={getBannerImageStyle(detailBanner)}
            />
            <div
              className="absolute inset-0 opacity-85 mix-blend-multiply"
              style={{ backgroundColor: "var(--club-duotone-tint)" }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(100deg, var(--club-surface-dark) 0%, color-mix(in srgb, var(--club-surface-dark) 56%, transparent) 55%, color-mix(in srgb, var(--club-surface-dark) 25%, transparent) 100%)",
              }}
            />
          </div>
        )}

        {/* Marca de agua gigante del dorsal */}
        {showJersey && (
          <span
            className="font-club-display pointer-events-none absolute -right-4 -bottom-8 text-[160px] leading-none font-extrabold text-white/5 select-none tabular-nums sm:right-8 sm:text-[220px]"
            aria-hidden="true"
          >
            {member.jersey_number}
          </span>
        )}

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <Link
            href={backHref}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            {copy.squads.backToSquads}
          </Link>

          <div className="grid gap-7 sm:grid-cols-[240px_1fr] sm:items-center sm:gap-10">
            <div className="relative aspect-square w-48 overflow-hidden rounded-2xl bg-white/10 ring-2 ring-white/15 sm:w-full">
              {member.photo_url ? (
                <img
                  src={member.photo_url}
                  alt={`${member.first_name} ${member.last_name}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-white/50">
                  {initials}
                </div>
              )}

              {showJersey && (
                <span
                  className="font-club-display absolute top-3 left-3 flex h-10 min-w-10 items-center justify-center rounded-xl px-2.5 text-xl leading-none font-extrabold shadow-md tabular-nums"
                  style={{
                    backgroundColor: "var(--club-primary)",
                    color: "var(--club-primary-fg)",
                  }}
                >
                  #{member.jersey_number}
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase"
                  style={{
                    backgroundColor: "var(--club-primary)",
                    color: "var(--club-primary-fg)",
                  }}
                >
                  {member.member_type === "PLAYER"
                    ? copy.squads.playerBadge
                    : copy.squads.staffBadge}
                </span>
                {discipline && (
                  <span className="rounded-md border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                    {discipline.name}
                  </span>
                )}
                {categoriesList.length > 0 ? (
                  categoriesList.map((cat) => (
                    <span
                      key={cat.id}
                      className="rounded-md border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                    >
                      {cat.name}
                    </span>
                  ))
                ) : (
                  category && (
                    <span className="rounded-md border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                      {category.name}
                    </span>
                  )
                )}
              </div>

              <div>
                <p className="text-base font-medium text-slate-300 sm:text-lg">
                  {member.first_name}
                </p>
                <h1 className="font-club-display text-4xl leading-none font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-6xl">
                  {member.last_name}
                </h1>
                {member.position_or_role && (
                  <p className="mt-2 text-sm font-semibold tracking-wider text-slate-300 uppercase">
                    {formatSquadRoleForMember(member.position_or_role, member.gender)}
                  </p>
                )}
              </div>

              {/* Pills de datos clave */}
              <dl className="flex flex-wrap gap-3 pt-2 text-xs sm:text-sm">
                {member.birth_date && (
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3.5 py-2">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <div>
                      <dt className="sr-only">{copy.squads.birthDateSr}</dt>
                      <dd className="font-medium text-slate-100">
                        {formatDate(member.birth_date, effectiveLocale)}
                        {age !== null ? ` · ${age} ${copy.squads.yearsOld}` : ""}
                      </dd>
                    </div>
                  </div>
                )}

                {member.member_type === "PLAYER" && originParts.length > 0 && (
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3.5 py-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <div>
                      <dt className="sr-only">{copy.squads.originSr}</dt>
                      <dd className="font-medium text-slate-100">
                        {originParts.join(", ")}
                      </dd>
                    </div>
                  </div>
                )}

                {member.member_type === "PLAYER" && member.dominant_side && (
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3.5 py-2">
                    <dt className="text-slate-400">{copy.squads.dominantSideLabel}</dt>
                    <dd className="font-semibold text-white">
                      {copy.squads.dominantSides[member.dominant_side]}
                    </dd>
                  </div>
                )}
              </dl>

              <ShareMemberButtons
                clubId={club.id}
                clubName={club.short_name || club.name}
                fullName={`${member.first_name} ${member.last_name}`.trim()}
                role={
                  member.position_or_role
                    ? formatSquadRoleForMember(
                        member.position_or_role,
                        member.gender
                      )
                    : null
                }
                jerseyNumber={showJersey ? member.jersey_number : null}
                shareUrl={`${origin}/${club.slug}/planteles/${member.id}${backParams.toString() ? `?${backParams.toString()}` : ""}`}
                locale={effectiveLocale}
                timeZone={club.timezone}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Biografía y Trayectoria (lado a lado cuando existen ambas) */}
      {(member.biography || career.length > 0) && (
        <div
          className={cn(
            "mx-auto grid max-w-6xl items-start gap-6 px-4 py-10 sm:px-6 sm:py-12",
            hasBioAndCareer ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          )}
        >
          {member.biography && (
            <section className="rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs sm:p-8">
              <h2 className="font-club-display mb-4 text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                {copy.squads.bioTitle}
              </h2>
              <SafeParagraphs
                text={member.biography}
                paragraphClassName="text-sm leading-relaxed text-[var(--club-fg-muted)] sm:text-base"
              />
            </section>
          )}

          {career.length > 0 && (
            <section className="rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs sm:p-8">
              <div className="mb-5 flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: "var(--club-soft-active)",
                    color: "var(--club-accent)",
                  }}
                >
                  <Trophy className="h-4 w-4" />
                </span>
                <h2 className="font-club-display text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                  {copy.squads.careerTitle}
                </h2>
              </div>

              <div className="divide-y divide-[var(--club-border-subtle)]">
                {career.map((item, idx) => (
                  <div
                    key={`${item.club_name}-${idx}`}
                    className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5">
                        {item.logo_url ? (
                          <img
                            src={item.logo_url}
                            alt={item.club_name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Shield className="h-5 w-5 text-slate-300" />
                        )}
                      </div>
                      <span className="font-semibold text-[var(--club-fg)]">
                        {item.club_name}
                      </span>
                    </div>

                    {item.period && (
                      <span
                        className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--club-soft-active)",
                          color: "var(--club-accent)",
                        }}
                      >
                        {item.period}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
