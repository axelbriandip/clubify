import Link from "next/link";
import { Lock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ClubCrest } from "@/components/public/club-crest";
import {
  SOCIAL_LINK_KEYS,
  type ClubContact,
  type SocialLinkKey,
} from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import {
  buildWhatsAppUrl,
  isSectionVisible,
  sanitizeExternalHttpUrl,
  type PublicClub,
} from "@/lib/public-helpers";

type PublicFooterProps = {
  club: PublicClub;
  contact: ClubContact | null;
  adminHref: string;
  locale?: AppLocale;
};

function SocialIcon({ kind }: { kind: SocialLinkKey }) {
  switch (kind) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case "whatsapp":
      return <MessageCircle className="h-4 w-4" aria-hidden="true" />;
  }
}

const SOCIAL_LABELS: Record<SocialLinkKey, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  youtube: "YouTube",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
};

export function PublicFooter({
  club,
  contact,
  adminHref,
  locale,
}: PublicFooterProps) {
  const basePath = `/${club.slug}`;
  const effectiveLocale = locale ?? club.locale ?? DEFAULT_LOCALE;
  const copy = getPublicClubCopy(effectiveLocale);

  const siteLinks = [
    { label: copy.nav.home, href: basePath },
    isSectionVisible(club, "planteles") && {
      label: copy.nav.squads,
      href: `${basePath}/planteles`,
    },
    isSectionVisible(club, "noticias") && {
      label: copy.nav.news,
      href: `${basePath}/noticias`,
    },
    isSectionVisible(club, "socios") && {
      label: copy.nav.membership,
      href: `${basePath}/socios`,
    },
  ].filter((x): x is { label: string; href: string } => Boolean(x));

  const clubLinks = [
    isSectionVisible(club, "quienes_somos") && {
      label: copy.nav.about,
      href: `${basePath}/club/quienes-somos`,
    },
    isSectionVisible(club, "historia") && {
      label: copy.nav.history,
      href: `${basePath}/club/historia`,
    },
    isSectionVisible(club, "contacto") && {
      label: copy.nav.contact,
      href: `${basePath}/club/contacto`,
    },
  ].filter((x): x is { label: string; href: string } => Boolean(x));

  const activeSocials = SOCIAL_LINK_KEYS.map((key) => {
    const raw = contact?.social_links?.[key];
    const safeUrl = sanitizeExternalHttpUrl(raw);
    if (!safeUrl) return null;
    return { key, url: safeUrl, label: SOCIAL_LABELS[key] };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const phone1Wa = buildWhatsAppUrl(contact?.contact1_phone);
  const phone2Wa = buildWhatsAppUrl(contact?.contact2_phone);
  const mapUrl = sanitizeExternalHttpUrl(contact?.map_url);

  return (
    <footer
      className="club-stadium-pattern relative overflow-hidden border-t-4 text-slate-300"
      style={{
        background:
          "linear-gradient(155deg, var(--club-surface-dark) 0%, color-mix(in srgb, var(--club-primary) 28%, var(--club-surface-dark)) 100%)",
        borderTopColor: "var(--club-primary)",
      }}
    >
      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-12">
        {/* Identidad institucional */}
        <div className="space-y-5 lg:col-span-4">
          <Link href={basePath} className="inline-flex items-center gap-3.5">
            <ClubCrest club={club} surface="dark" size="lg" />
            <div>
              <p className="font-club-display text-2xl leading-none font-extrabold tracking-tight text-white uppercase">
                {club.name}
              </p>
              {club.footer_tagline?.trim() && (
                <p className="mt-1 text-xs font-medium text-slate-300">
                  {club.footer_tagline.trim()}
                </p>
              )}
            </div>
          </Link>

          {activeSocials.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {activeSocials.map(({ key, url, label }) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/15 hover:text-white"
                >
                  <SocialIcon kind={key} />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Navegación */}
        <div className="lg:col-span-2">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <span
              className="inline-block h-3 w-1 rounded-full"
              style={{ backgroundColor: "var(--club-primary)" }}
              aria-hidden="true"
            />
            {copy.footer.navTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {siteLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 transition-colors hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Institucional */}
        {clubLinks.length > 0 && (
        <div className="lg:col-span-2">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <span
              className="inline-block h-3 w-1 rounded-full"
              style={{ backgroundColor: "var(--club-primary)" }}
              aria-hidden="true"
            />
            {copy.footer.clubTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {clubLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 transition-colors hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        )}

        {/* Contacto directo */}
        <div className="lg:col-span-4">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <span
              className="inline-block h-3 w-1 rounded-full"
              style={{ backgroundColor: "var(--club-primary)" }}
              aria-hidden="true"
            />
            {copy.footer.contactTitle}
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {contact?.address && (
              <li className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                {mapUrl ? (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline"
                  >
                    {contact.address}
                  </a>
                ) : (
                  <span>{contact.address}</span>
                )}
              </li>
            )}

            {contact?.contact1_phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                {phone1Wa ? (
                  <a
                    href={phone1Wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline"
                  >
                    {contact.contact1_phone}
                    {contact.contact1_role
                      ? ` · ${contact.contact1_role}`
                      : ""}
                  </a>
                ) : (
                  <span>{contact.contact1_phone}</span>
                )}
              </li>
            )}

            {contact?.contact2_phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                {phone2Wa ? (
                  <a
                    href={phone2Wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline"
                  >
                    {contact.contact2_phone}
                    {contact.contact2_role
                      ? ` · ${contact.contact2_role}`
                      : ""}
                  </a>
                ) : (
                  <span>{contact.contact2_phone}</span>
                )}
              </li>
            )}

            {contact?.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <a
                  href={`mailto:${contact.email}`}
                  className="hover:text-white hover:underline"
                >
                  {contact.email}
                </a>
              </li>
            )}

            {!contact?.address &&
              !contact?.contact1_phone &&
              !contact?.contact2_phone &&
              !contact?.email && (
                <li className="text-slate-400">
                  {copy.footer.contactEmpty}
                </li>
              )}
          </ul>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} {club.name}. {copy.footer.rightsReserved}
          </p>
          <div className="flex items-center gap-4">
            <Link
              href={adminHref}
              className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-white"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              {copy.footer.adminAccess}
            </Link>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-slate-300 transition-opacity hover:opacity-100"
              aria-label={copy.footer.poweredByAria}
            >
              <span className="text-[11px] text-slate-400">{copy.footer.poweredBy}</span>
              <BrandLogo variant="white" layout="full" className="h-5 w-auto" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
