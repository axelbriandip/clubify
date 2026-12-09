import type { Metadata } from "next";
import { LegalPageShell } from "@/components/platform/legal-shell";
import { PRIVACY_COPY } from "@/lib/i18n/legal";
import { getLandingPreferences } from "@/lib/i18n/server-prefs";
import { getPlatformSettings } from "@/lib/platform-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { locale } = await getLandingPreferences(params);
  const doc = PRIVACY_COPY[locale];

  return {
    title: doc.metaTitle,
    description: doc.metaDescription,
    openGraph: {
      title: `${doc.metaTitle} · Grex Club`,
      description: doc.metaDescription,
      type: "website",
    },
  };
}

export default async function PrivacidadPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const [params, settings] = await Promise.all([
    searchParams,
    getPlatformSettings(),
  ]);
  const { locale } = await getLandingPreferences(params);

  return (
    <LegalPageShell
      locale={locale}
      doc={PRIVACY_COPY[locale]}
      currentPath="/privacidad"
      settings={settings}
    />
  );
}
