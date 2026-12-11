import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { ContactMessageForm } from "@/components/public/contact-message-form";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { SOCIAL_LINK_KEYS, type SocialLinkKey } from "@/lib/clubs";
import { getPublicClubCopy } from "@/lib/i18n";
import { resolvePublicClubLocale } from "@/lib/i18n/server-prefs";
import {
  getPublicClubBySlug,
  getPublicClubContact,
} from "@/lib/public-club";
import {
  buildWhatsAppUrl,
  isSectionVisible,
  resolveSectionBanner,
  sanitizeExternalHttpUrl,
} from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) return { title: "Contact" };
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale).clubPages;
  return {
    title: copy.contactTitle,
    description: `${copy.contactDescriptionPrefix} ${club.name}.`,
  };
}

const SOCIAL_LABELS: Record<SocialLinkKey, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
};

export default async function PublicClubContactoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club || !isSectionVisible(club, "contacto")) notFound();
  const effectiveLocale = await resolvePublicClubLocale(club.slug, club.locale);
  const copy = getPublicClubCopy(effectiveLocale);

  const contact = await getPublicClubContact(club.id);

  const safeMapUrl = sanitizeExternalHttpUrl(contact?.map_url);
  const phone1 = contact?.contact1_phone?.trim() || null;
  const phone2 = contact?.contact2_phone?.trim() || null;
  const phone1Wa = buildWhatsAppUrl(phone1);
  const phone2Wa = buildWhatsAppUrl(phone2);

  const activeSocials = SOCIAL_LINK_KEYS.map((key) => {
    const safeUrl = sanitizeExternalHttpUrl(contact?.social_links?.[key]);
    if (!safeUrl) return null;
    return { key, label: SOCIAL_LABELS[key], url: safeUrl };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const hasContactDetails = Boolean(
    contact?.address ||
      phone1 ||
      phone2 ||
      contact?.email ||
      activeSocials.length > 0
  );

  const clubTabs: Array<{ label: string; href: string; active: boolean }> = [];
  if (isSectionVisible(club, "quienes_somos")) {
    clubTabs.push({
      label: copy.nav.about,
      href: `/${club.slug}/club/quienes-somos`,
      active: false,
    });
  }
  if (isSectionVisible(club, "historia")) {
    clubTabs.push({
      label: copy.nav.history,
      href: `/${club.slug}/club/historia`,
      active: false,
    });
  }
  clubTabs.push({
    label: copy.nav.contact,
    href: `/${club.slug}/club/contacto`,
    active: true,
  });

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow={copy.clubPages.eyebrow}
        title={copy.clubPages.contactTitle}
        breadcrumbCurrent={copy.clubPages.contactTitle}
        banner={resolveSectionBanner(club, "contacto")}
        locale={effectiveLocale}
        tabs={clubTabs}
      />

      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {!hasContactDetails ? (
            <PublicEmptyState
              icon={Phone}
              locale={effectiveLocale}
              description={copy.clubPages.contactEmpty}
            />
          ) : (
            <div className="grid items-stretch gap-8 lg:grid-cols-2">
              {/* Tarjetas de datos de contacto */}
              <div className="flex h-full flex-col justify-between space-y-6 rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] p-6 shadow-xs sm:p-7">
                <div className="space-y-6">
                  <h2 className="font-club-display text-2xl font-extrabold tracking-tight text-[var(--club-fg)] uppercase">
                    {copy.clubPages.contactChannelsTitle}
                  </h2>

                  <div className="space-y-4 text-sm text-[var(--club-fg-muted)]">
                    {contact?.address && (
                      <div className="flex items-start gap-3.5 rounded-xl bg-[var(--club-surface-alt)] p-4">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: "var(--club-soft-active)",
                            color: "var(--club-accent)",
                          }}
                        >
                          <MapPin className="h-4 w-4" />
                        </span>
                        <div className="space-y-1.5">
                          <p className="font-semibold text-[var(--club-fg)]">
                            {contact.address}
                          </p>
                          {safeMapUrl && (
                            <a
                              href={safeMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold underline"
                              style={{ color: "var(--club-accent)" }}
                            >
                              {copy.clubPages.viewOnMaps}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {(phone1 || phone2) && (
                      <div
                        className={cn(
                          "grid gap-3",
                          phone1 && phone2
                            ? "grid-cols-1 sm:grid-cols-2"
                            : "grid-cols-1"
                        )}
                      >
                        {[
                          phone1
                            ? {
                                phone: phone1,
                                role: contact?.contact1_role,
                                wa: phone1Wa,
                              }
                            : null,
                          phone2
                            ? {
                                phone: phone2,
                                role: contact?.contact2_role,
                                wa: phone2Wa,
                              }
                            : null,
                        ]
                          .filter(
                            (
                              item
                            ): item is {
                              phone: string;
                              role: string | null | undefined;
                              wa: string | null;
                            } => Boolean(item)
                          )
                          .map((item, idx) => {
                            const isSinglePhone = !(phone1 && phone2);
                            if (isSinglePhone) {
                              return (
                                <div
                                  key={idx}
                                  className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--club-border-subtle)] bg-[var(--club-surface-alt)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    <span
                                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                                      style={{
                                        backgroundColor:
                                          "var(--club-soft-active)",
                                        color: "var(--club-accent)",
                                      }}
                                    >
                                      <Phone className="h-4 w-4" />
                                    </span>
                                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                                      <p className="truncate font-semibold text-[var(--club-fg)]">
                                        {item.phone}
                                      </p>
                                      {item.role && (
                                        <span className="inline-block max-w-full truncate rounded-md bg-[var(--club-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--club-fg-muted)] ring-1 ring-[var(--club-border)]">
                                          {item.role}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {item.wa && (
                                    <a
                                      href={item.wa}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--club-border)] bg-[var(--club-surface)] px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:opacity-85 [[data-club-theme=dark]_&]:text-emerald-400"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                                      <span>{copy.clubPages.writeWhatsapp}</span>
                                    </a>
                                  )}
                                </div>
                              );
                            }

                            return (
                              <div
                                key={idx}
                                className="flex min-w-0 items-start gap-3 rounded-xl border border-[var(--club-border-subtle)] bg-[var(--club-surface-alt)] p-3.5"
                              >
                                <span
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                                  style={{
                                    backgroundColor: "var(--club-soft-active)",
                                    color: "var(--club-accent)",
                                  }}
                                >
                                  <Phone className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 space-y-1">
                                  <p className="truncate font-semibold text-[var(--club-fg)]">
                                    {item.phone}
                                  </p>
                                  {item.role && (
                                    <span className="inline-block max-w-full truncate rounded-md bg-[var(--club-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--club-fg-muted)] ring-1 ring-[var(--club-border)]">
                                      {item.role}
                                    </span>
                                  )}
                                  {item.wa && (
                                    <div className="pt-0.5">
                                      <a
                                        href={item.wa}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--club-border)] bg-[var(--club-surface)] px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:opacity-85 [[data-club-theme=dark]_&]:text-emerald-400"
                                      >
                                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                                        <span>
                                          {copy.clubPages.writeWhatsapp}
                                        </span>
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}

                    {contact?.email && (
                      <div className="flex items-center gap-3.5 rounded-xl border border-[var(--club-border-subtle)] bg-[var(--club-surface-alt)] p-4">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: "var(--club-soft-active)",
                            color: "var(--club-accent)",
                          }}
                        >
                          <Mail className="h-4 w-4" />
                        </span>
                        <a
                          href={`mailto:${contact.email}`}
                          className="truncate font-semibold text-[var(--club-fg)] hover:underline"
                        >
                          {contact.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {activeSocials.length > 0 && (
                  <div className="border-t border-[var(--club-border-subtle)] pt-4">
                    <p className="mb-2.5 text-[11px] font-bold tracking-[0.16em] text-[var(--club-fg-muted)] uppercase">
                      {copy.clubPages.socialLabel}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeSocials.map((social) => (
                        <a
                          key={social.key}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] px-3.5 py-2 text-xs font-semibold text-[var(--club-fg)] transition-colors hover:opacity-85"
                        >
                          {social.label}
                          <ExternalLink className="h-3 w-3 text-[var(--club-fg-subtle)]" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Formulario directo por correo */}
              <ContactMessageForm
                clubId={club.id}
                email={contact?.email ?? null}
                locale={effectiveLocale}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
