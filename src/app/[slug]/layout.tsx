import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { ClubThemeProvider } from "@/components/public/club-theme-shell";
import { PublicAnalyticsTracker } from "@/components/public/public-analytics-tracker";
import { PublicFooter } from "@/components/public/public-footer";
import { PublicNavbar } from "@/components/public/public-navbar";
import { SponsorsSection } from "@/components/public/sponsors-section";
import { SuspendedClubView } from "@/components/public/suspended-club-view";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import {
  getPublicAdminHref,
  getPublicClubBySlug,
  getPublicClubContact,
  getPublicClubNavigationData,
  getPublicClubSponsors,
} from "@/lib/public-club";
import {
  getClubTheme,
  pickClubIconUrl,
} from "@/lib/public-helpers";

export const dynamic = "force-dynamic";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-club-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-club-sans",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) {
    return { title: "Club no encontrado | Grex Club" };
  }

  const label = club.short_name || club.name;
  const iconUrl = pickClubIconUrl(club);
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const metaCopy = getPublicClubCopy(effectiveLocale).metadata;

  return {
    title: {
      default: `${label} — ${metaCopy.officialSiteSuffix}`,
      template: `%s | ${label}`,
    },
    description: `${metaCopy.clubDescriptionPrefix} ${club.name}.`,
    icons: iconUrl
      ? {
          icon: [{ url: iconUrl }],
          apple: [{ url: iconUrl }],
        }
      : undefined,
    openGraph: {
      title: `${label} — ${metaCopy.officialSiteSuffix}`,
      description: `${metaCopy.clubDescriptionPrefix} ${club.name}.`,
      images: iconUrl ? [{ url: iconUrl }] : undefined,
    },
  };
}

export default async function PublicClubLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) notFound();

  const fontVars = `${barlowCondensed.variable} ${plusJakartaSans.variable}`;
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);

  // Bloqueo absoluto para clubes suspendidos (incluyendo usuarios logueados).
  if (club.status === "SUSPENDIDO") {
    return (
      <SuspendedClubView
        club={club}
        fontClassName={fontVars}
        locale={effectiveLocale}
      />
    );
  }

  const theme = getClubTheme(club.primary_color, club.secondary_color);
  const [{ categories, sponsors }, contact, navData, adminHref] =
    await Promise.all([
      getPublicClubSponsors(club.id),
      getPublicClubContact(club.id),
      getPublicClubNavigationData(club.id),
      getPublicAdminHref(club.id),
    ]);

  const themeVars = {
    "--club-primary": theme.primary,
    "--club-secondary": theme.secondary,
    "--club-primary-fg": theme.primaryFg,
    "--club-secondary-fg": theme.secondaryFg,
    "--club-primary-soft": theme.primarySoft,
    "--club-primary-border": theme.primaryBorder,
    "--club-primary-soft-dark": theme.primarySoftDark,
    "--club-primary-border-dark": theme.primaryBorderDark,
    "--club-accent-ink": theme.accentInk,
    "--club-accent-on-light": theme.accentOnLight,
    "--club-accent-on-dark": theme.accentOnDark,
    "--club-surface-dark": theme.surfaceDark,
    "--club-duotone-tint": theme.duotoneTint,
  } as CSSProperties;

  return (
    <ClubThemeProvider
      slug={club.slug}
      defaultTheme={club.default_theme ?? "light"}
      themeVars={themeVars}
      className={fontVars}
    >
      <PublicNavbar
        club={club}
        theme={theme}
        disciplines={navData.disciplines}
        categories={navData.categories}
        locale={effectiveLocale}
      />
      <PublicAnalyticsTracker
        clubId={club.id}
        slug={club.slug}
        timeZone={club.timezone}
      />
      <main className="flex-1">{children}</main>
      <SponsorsSection
        categories={categories}
        sponsors={sponsors}
        locale={effectiveLocale}
      />
      <PublicFooter
        club={club}
        contact={contact}
        adminHref={adminHref}
        locale={effectiveLocale}
      />
    </ClubThemeProvider>
  );
}
