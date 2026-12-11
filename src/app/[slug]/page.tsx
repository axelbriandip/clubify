import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import { FeaturedSquadCarousel } from "@/components/public/featured-squad-carousel";
import { HeroCarousel } from "@/components/public/hero-carousel";
import { MatchCard } from "@/components/public/match-card";
import { NewsCard } from "@/components/public/news-card";
import { PublicSectionHeader } from "@/components/public/public-section-header";
import { SafeParagraphs } from "@/components/public/safe-paragraphs";
import {
  HERO_SLIDE_COLUMNS,
  MATCH_COLUMNS,
  MEMBERSHIP_INFO_COLUMNS,
  NEWS_CATEGORY_COLUMNS,
  SQUAD_MEMBER_COLUMNS,
  type HeroSlide,
  type MatchSlot,
  type MembershipInfo,
  type NewsCategory,
  type SquadMember,
} from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import { sortSquadMembers } from "@/lib/planteles";
import {
  fetchPublishedNewsForClub,
  getPublicClubBySlug,
  getPublicClubNavigationData,
} from "@/lib/public-club";
import {
  getBannerImageStyle,
  getClubTheme,
  isSectionVisible,
  pickClubCrest,
  resolveMembershipCta,
  resolveSectionBanner,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export default async function PublicClubHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) notFound();

  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale);
  const theme = getClubTheme(club.primary_color, club.secondary_color);
  const limits = PLAN_LIMITS[club.plan_type];
  const supabase = await createClient();

  const [
    { data: slides },
    { data: matches },
    publishedNews,
    { data: newsCategories },
    navData,
    { data: allPlayers },
    { data: playerCategoryLinks },
    { data: membershipInfo },
  ] = await Promise.all([
    supabase
      .from("hero_slides")
      .select(HERO_SLIDE_COLUMNS)
      .eq("club_id", club.id)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true })
      .returns<HeroSlide[]>(),
    supabase
      .from("matches")
      .select(MATCH_COLUMNS)
      .eq("club_id", club.id)
      .order("display_order", { ascending: true })
      .limit(3)
      .returns<MatchSlot[]>(),
    fetchPublishedNewsForClub(club.id),
    supabase
      .from("news_categories")
      .select(NEWS_CATEGORY_COLUMNS)
      .eq("club_id", club.id)
      .returns<NewsCategory[]>(),
    getPublicClubNavigationData(club.id),
    supabase
      .from("squad_members")
      .select(SQUAD_MEMBER_COLUMNS)
      .eq("club_id", club.id)
      .eq("member_type", "PLAYER")
      .returns<SquadMember[]>(),
    supabase
      .from("squad_member_categories")
      .select("member_id, category_id")
      .eq("club_id", club.id)
      .returns<{ member_id: string; category_id: string }[]>()
      .then((res) => (res.error ? { data: [] } : res)),
    supabase
      .from("membership_info")
      .select(MEMBERSHIP_INFO_COLUMNS)
      .eq("club_id", club.id)
      .maybeSingle<MembershipInfo>(),
  ]);

  const slidesList = slides ?? [];
  const categoryMap = new Map(
    (newsCategories ?? []).map((c) => [c.id, c])
  );
  const matchList = matches ?? [];
  const sociosBanner = resolveSectionBanner(club, "socios");
  const watermarkCrest = pickClubCrest(club, "dark");

  // Noticias Destacadas (hasta 3) + Últimas Noticias (hasta 3 sin duplicados)
  const sortByRecent = (
    a: (typeof publishedNews)[number],
    b: (typeof publishedNews)[number]
  ) => {
    const ta = Date.parse(a.published_at ?? a.created_at) || 0;
    const tb = Date.parse(b.published_at ?? b.created_at) || 0;
    return tb - ta;
  };

  const featuredNews = limits.canFeatureNews
    ? publishedNews.filter((n) => n.is_featured).sort(sortByRecent).slice(0, 3)
    : [];
  const featuredIds = new Set(featuredNews.map((n) => n.id));
  const latestNews = publishedNews
    .filter((n) => !featuredIds.has(n.id))
    .sort(sortByRecent)
    .slice(0, 3);

  // Plantel Destacado: featured_category_id o fallback a primera categoría con jugadores
  const playersList = allPlayers ?? [];
  const playerMap = new Map(playersList.map((p) => [p.id, p]));
  const playersByCat = new Map<string, SquadMember[]>();
  const seenInCat = new Map<string, Set<string>>();

  const addPlayerToCat = (catId: string, player: SquadMember) => {
    let seen = seenInCat.get(catId);
    if (!seen) {
      seen = new Set<string>();
      seenInCat.set(catId, seen);
    }
    if (seen.has(player.id)) return;
    seen.add(player.id);
    const arr = playersByCat.get(catId) ?? [];
    arr.push(player);
    playersByCat.set(catId, arr);
  };

  for (const link of playerCategoryLinks ?? []) {
    const player = playerMap.get(link.member_id);
    if (player) addPlayerToCat(link.category_id, player);
  }
  for (const p of playersList) {
    addPlayerToCat(p.category_id, p);
  }

  let featuredCat =
    club.featured_category_id
      ? navData.categories.find(
          (c) =>
            c.id === club.featured_category_id &&
            (playersByCat.get(c.id)?.length ?? 0) > 0
        )
      : undefined;

  if (!featuredCat) {
    for (const disc of navData.disciplines) {
      const firstWithPlayers = navData.categories.find(
        (c) =>
          c.discipline_id === disc.id &&
          (playersByCat.get(c.id)?.length ?? 0) > 0
      );
      if (firstWithPlayers) {
        featuredCat = firstWithPlayers;
        break;
      }
    }
  }

  const featuredDisc = featuredCat
    ? navData.disciplines.find((d) => d.id === featuredCat.discipline_id)
    : undefined;
  const featuredPlayers = featuredCat
    ? sortSquadMembers(playersByCat.get(featuredCat.id) ?? []).players
    : [];

  // Banner de Socios
  const benefits: string[] = Array.isArray(membershipInfo?.benefits)
    ? membershipInfo.benefits
        .filter((b): b is string => typeof b === "string" && b.trim() !== "")
        .slice(0, 4)
    : [];
  const membershipCta = resolveMembershipCta(
    membershipInfo?.join_url_or_phone,
    club.short_name || club.name,
    effectiveLocale
  );
  const hasMembershipCampaign = Boolean(
    membershipInfo?.subtitle ||
      membershipInfo?.paragraph ||
      benefits.length > 0 ||
      membershipCta
  );

  return (
    <div>
      {/* 1. Carrusel Hero */}
      <HeroCarousel
        club={club}
        theme={theme}
        slides={slidesList}
        locale={effectiveLocale}
      />

      {/* 2. Match Center (hasta 3 partidos) */}
      {matchList.length > 0 && (
        <section
          id="partidos"
          className="scroll-mt-20 border-b border-[var(--club-border)] bg-[var(--club-canvas)] py-14"
          aria-labelledby="matches-heading"
        >
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
            <PublicSectionHeader
              eyebrow={copy.home.matchesEyebrow}
              title={copy.home.matchesTitle}
              subtitle={copy.home.matchesSubtitle}
              headingId="matches-heading"
            />

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matchList.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  slug={club.slug}
                  clubId={club.id}
                  clubName={club.short_name || club.name}
                  locale={effectiveLocale}
                  timezone={club.timezone}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Noticias Destacadas (grilla editorial asimétrica con 3 notas) */}
      {isSectionVisible(club, "noticias") && featuredNews.length > 0 && (
        <section className="py-14" aria-labelledby="featured-news-heading">
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
            <PublicSectionHeader
              eyebrow={copy.home.featuredNewsEyebrow}
              title={copy.home.featuredNewsTitle}
              headingId="featured-news-heading"
              actionLabel={
                latestNews.length === 0 ? copy.home.viewAllNews : undefined
              }
              actionHref={
                latestNews.length === 0 ? `/${club.slug}/noticias` : undefined
              }
            />

            {featuredNews.length === 3 ? (
              <div className="space-y-6">
                <NewsCard
                  slug={club.slug}
                  club={club}
                  item={featuredNews[0]}
                  category={
                    featuredNews[0].category_id
                      ? (categoryMap.get(featuredNews[0].category_id) ?? null)
                      : null
                  }
                  featuredLayout
                  locale={effectiveLocale}
                  timezone={club.timezone}
                />
                <div className="grid gap-6 md:grid-cols-2">
                  {featuredNews.slice(1).map((item) => (
                    <NewsCard
                      key={item.id}
                      slug={club.slug}
                      club={club}
                      item={item}
                      category={
                        item.category_id
                          ? (categoryMap.get(item.category_id) ?? null)
                          : null
                      }
                      locale={effectiveLocale}
                      timezone={club.timezone}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "grid gap-6",
                  featuredNews.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
                )}
              >
                {featuredNews.map((item) => (
                  <NewsCard
                    key={item.id}
                    slug={club.slug}
                    club={club}
                    item={item}
                    category={
                      item.category_id
                        ? (categoryMap.get(item.category_id) ?? null)
                        : null
                    }
                    featuredLayout={featuredNews.length === 1}
                    locale={effectiveLocale}
                    timezone={club.timezone}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Últimas Noticias (excluyendo Destacadas) */}
      {isSectionVisible(club, "noticias") && latestNews.length > 0 && (
        <section
          className={
            featuredNews.length > 0
              ? "border-t border-[var(--club-border)] bg-[var(--club-surface)] py-14"
              : "py-14"
          }
          aria-labelledby="latest-news-heading"
        >
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
            <PublicSectionHeader
              eyebrow={copy.home.newsEyebrow}
              title={copy.home.newsTitle}
              headingId="latest-news-heading"
              actionLabel={copy.home.viewAllNews}
              actionHref={`/${club.slug}/noticias`}
            />

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestNews.map((item) => (
                <NewsCard
                  key={item.id}
                  slug={club.slug}
                  club={club}
                  item={item}
                  category={
                    limits.canUseNewsCategoriesAndTags && item.category_id
                      ? (categoryMap.get(item.category_id) ?? null)
                      : null
                  }
                  allowFeaturedBadge={limits.canFeatureNews}
                  locale={effectiveLocale}
                  timezone={club.timezone}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Plantel Destacado (carrusel horizontal infinito) */}
      {isSectionVisible(club, "planteles") &&
        limits.canShowFeaturedSquadOnHome &&
        featuredCat &&
        featuredDisc &&
        featuredPlayers.length > 0 && (
          <FeaturedSquadCarousel
            slug={club.slug}
            clubId={club.id}
            clubName={club.short_name || club.name}
            disciplineId={featuredDisc.id}
            categoryId={featuredCat.id}
            disciplineName={featuredDisc.name}
            categoryName={featuredCat.name}
            players={featuredPlayers}
            isPro={limits.canUseDetailedPlayerProfile}
            locale={effectiveLocale}
            timezone={club.timezone}
          />
        )}

      {/* 6. Banner de Campaña de Socios */}
      {(() => {
        const showSocios = isSectionVisible(club, "socios");
        const firstClubSubHref = isSectionVisible(club, "quienes_somos")
          ? `/${club.slug}/club/quienes-somos`
          : isSectionVisible(club, "historia")
            ? `/${club.slug}/club/historia`
            : isSectionVisible(club, "contacto")
              ? `/${club.slug}/club/contacto`
              : null;

        if (!showSocios && !firstClubSubHref) return null;
        const showCampaignBanner = hasMembershipCampaign && showSocios;

        return (
      <section className="border-t border-[var(--club-border)] bg-[var(--club-surface)] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {showCampaignBanner ? (
            <div
              className="club-stadium-pattern relative overflow-hidden rounded-3xl border-b-4 p-8 text-white shadow-lg sm:p-10"
              style={{
                backgroundColor: "var(--club-surface-dark)",
                borderBottomColor: "var(--club-primary)",
              }}
            >
              {sociosBanner && (
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                >
                  <img
                    src={sociosBanner.url}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover grayscale contrast-110 brightness-95"
                    style={getBannerImageStyle(sociosBanner)}
                  />
                  <div
                    className="absolute inset-0 opacity-85 mix-blend-multiply"
                    style={{ backgroundColor: "var(--club-duotone-tint)" }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(105deg, var(--club-surface-dark) 12%, color-mix(in srgb, var(--club-surface-dark) 58%, transparent) 60%, color-mix(in srgb, var(--club-surface-dark) 35%, transparent) 100%)",
                    }}
                  />
                </div>
              )}

              {/* Escudo del club en marca de agua */}
              {watermarkCrest && (
                <img
                  src={watermarkCrest}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 object-contain opacity-[0.09] select-none sm:right-6 sm:h-80 sm:w-80"
                />
              )}

              <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                <div className="space-y-4">
                  <div
                    className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold tracking-wider uppercase shadow-xs"
                    style={{
                      backgroundColor: "var(--club-primary)",
                      color: "var(--club-primary-fg)",
                    }}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {copy.home.membershipBadge}
                  </div>
                  <h2 className="font-club-display text-3xl leading-tight font-extrabold tracking-tight text-white uppercase sm:text-4xl lg:text-5xl">
                    {membershipInfo?.subtitle ||
                      `${copy.home.membershipTitlePrefix} ${club.short_name || club.name}`}
                  </h2>
                  {membershipInfo?.paragraph && (
                    <SafeParagraphs
                      text={membershipInfo.paragraph}
                      paragraphClassName="line-clamp-3 text-sm leading-relaxed text-slate-100/90 sm:text-base"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {membershipCta && (
                      <a
                        href={membershipCta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-md transition-transform duration-200 hover:scale-[1.02]"
                        style={{
                          backgroundColor: "var(--club-primary)",
                          color: "var(--club-primary-fg)",
                        }}
                      >
                        {membershipCta.kind === "whatsapp" ? (
                          <MessageCircle className="h-4 w-4" />
                        ) : (
                          <ExternalLink className="h-4 w-4" />
                        )}
                        <span>{copy.home.membershipCtaButton}</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </a>
                    )}
                    <Link
                      href={`/${club.slug}/socios`}
                      className="group inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                    >
                      <span>{copy.home.membershipMoreButton}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>

                {benefits.length > 0 && (
                  <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-6 backdrop-blur-md">
                    <p className="mb-3.5 text-[11px] font-bold tracking-[0.18em] text-slate-200 uppercase">
                      {copy.home.featuredBenefitsLabel}
                    </p>
                    <ul className="space-y-2.5 text-sm">
                      {benefits.map((benefit, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5 transition-all duration-200 hover:translate-x-0.5 hover:bg-white/[0.12]"
                        >
                          <span
                            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full shadow-xs"
                            style={{
                              backgroundColor: "var(--club-primary)",
                              color: "var(--club-primary-fg)",
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                          <span className="leading-snug font-medium text-white">
                            {benefit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                "grid gap-6",
                firstClubSubHref && showSocios ? "md:grid-cols-2" : "md:grid-cols-1"
              )}
            >
              {firstClubSubHref && (
              <Link
                href={firstClubSubHref}
                className="club-stadium-pattern group flex items-start justify-between gap-4 rounded-2xl border-b-4 p-7 text-white shadow-sm transition-transform hover:-translate-y-0.5 sm:p-8"
                style={{
                  backgroundColor: "var(--club-surface-dark)",
                  borderBottomColor: "var(--club-primary)",
                }}
              >
                <div className="space-y-2">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--club-primary)",
                      color: "var(--club-primary-fg)",
                    }}
                  >
                    <Building2 className="h-5 w-5" />
                  </span>
                  <h3 className="font-club-display pt-2 text-2xl font-extrabold tracking-tight uppercase">
                    {copy.home.discoverClubTitle}
                  </h3>
                  <p className="max-w-sm text-sm text-slate-300">
                    {copy.home.discoverClubDescription}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-1" />
              </Link>
              )}

              {showSocios && (
              <Link
                href={`/${club.slug}/socios`}
                className="group flex items-start justify-between gap-4 rounded-2xl border border-[var(--club-border)] bg-[var(--club-canvas)] p-7 text-[var(--club-fg)] shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-8"
              >
                <div className="space-y-2">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--club-soft-active)",
                      color: "var(--club-accent)",
                    }}
                  >
                    <UserPlus className="h-5 w-5" />
                  </span>
                  <h3 className="font-club-display pt-2 text-2xl font-extrabold tracking-tight uppercase">
                    {copy.nav.membership}
                  </h3>
                  <p className="max-w-sm text-sm text-[var(--club-fg-muted)]">
                    {copy.home.membersFallbackDescription}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[var(--club-fg-subtle)] transition-transform group-hover:translate-x-1" />
              </Link>
              )}
            </div>
          )}
        </div>
      </section>
        );
      })()}
    </div>
  );
}
