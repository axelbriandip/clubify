import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import { ClubifyLanding } from "@/components/landing/clubify-landing";
import { getLandingPreferences } from "@/lib/i18n/server-prefs";
import {
  getDemoClubPreview,
  getLandingPanelHref,
  getPlatformSettings,
} from "@/lib/platform-settings";

export const dynamic = "force-dynamic";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-landing-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-landing-sans",
});

export const metadata: Metadata = {
  title: "Clubify — Sitios web autoadministrables para clubes deportivos",
  description:
    "La web oficial de tu club lista para jugar: partidos, planteles, noticias con placas para redes, socios y sponsors. Autoadministrable desde el celular.",
  openGraph: {
    title: "Clubify — Sitios web para clubes deportivos",
    description:
      "Mostrá partidos, planteles, noticias, campaña de socios y sponsors con los colores y escudos de tu club.",
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Clubify — Sitios web para clubes deportivos",
    description:
      "La web oficial de tu club, autoadministrable desde el celular.",
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string; currency?: string }>;
}) {
  const [params, settings, panelHref] = await Promise.all([
    searchParams,
    getPlatformSettings(),
    getLandingPanelHref(),
  ]);

  const { locale, currency } = await getLandingPreferences(params);
  const demoClub = await getDemoClubPreview(settings.demo_club_slug);

  return (
    <ClubifyLanding
      settings={settings}
      demoClub={demoClub}
      panelHref={panelHref}
      locale={locale}
      currency={currency}
      fontClassName={`${barlowCondensed.variable} ${plusJakartaSans.variable}`}
    />
  );
}
