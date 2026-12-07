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
import {
  getPublicClubBySlug,
  getPublicClubContact,
} from "@/lib/public-club";
import {
  buildWhatsAppUrl,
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
  if (!club) return { title: "Contacto" };
  return {
    title: "Contacto",
    description: `Canales de atención, ubicación y redes sociales de ${club.name}.`,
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
  if (!club) notFound();

  const contact = await getPublicClubContact(club.id);

  const safeMapUrl = sanitizeExternalHttpUrl(contact?.map_url);
  const phone1Wa = buildWhatsAppUrl(contact?.contact1_phone);
  const phone2Wa = buildWhatsAppUrl(contact?.contact2_phone);

  const activeSocials = SOCIAL_LINK_KEYS.map((key) => {
    const safeUrl = sanitizeExternalHttpUrl(contact?.social_links?.[key]);
    if (!safeUrl) return null;
    return { key, label: SOCIAL_LABELS[key], url: safeUrl };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const hasContactDetails = Boolean(
    contact?.address ||
      contact?.contact1_phone ||
      contact?.contact2_phone ||
      contact?.email ||
      activeSocials.length > 0
  );

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow="Club · Institucional"
        title="Contacto"
        breadcrumbCurrent="Contacto"
        banner={resolveSectionBanner(club, "contacto")}
        tabs={[
          {
            label: "Quiénes Somos",
            href: `/${club.slug}/club/quienes-somos`,
            active: false,
          },
          {
            label: "Historia",
            href: `/${club.slug}/club/historia`,
            active: false,
          },
          {
            label: "Contacto",
            href: `/${club.slug}/club/contacto`,
            active: true,
          },
        ]}
      />

      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {!hasContactDetails ? (
            <PublicEmptyState
              icon={Phone}
              description="Todavía no hay canales de contacto publicados para este club."
            />
          ) : (
            <div className="grid items-stretch gap-8 lg:grid-cols-2">
              {/* Tarjetas de datos de contacto */}
              <div className="flex h-full flex-col justify-between space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7">
                <div className="space-y-6">
                  <h2 className="font-club-display text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                    Canales de atención
                  </h2>

                  <div className="space-y-4 text-sm text-slate-700">
                    {contact?.address && (
                      <div className="flex items-start gap-3.5 rounded-xl bg-slate-50 p-4">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: "var(--club-primary-soft)",
                            color: "var(--club-accent-ink)",
                          }}
                        >
                          <MapPin className="h-4 w-4" />
                        </span>
                        <div className="space-y-1.5">
                          <p className="font-semibold text-slate-900">
                            {contact.address}
                          </p>
                          {safeMapUrl && (
                            <a
                              href={safeMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold underline"
                              style={{ color: "var(--club-accent-ink)" }}
                            >
                              Ver en Google Maps
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {(contact?.contact1_phone || contact?.contact2_phone) && (
                      <div
                        className={cn(
                          "grid gap-3",
                          contact?.contact1_phone && contact?.contact2_phone
                            ? "grid-cols-1 sm:grid-cols-2"
                            : "grid-cols-1"
                        )}
                      >
                        {contact?.contact1_phone && (
                          <div className="flex min-w-0 items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                              style={{
                                backgroundColor: "var(--club-primary-soft)",
                                color: "var(--club-accent-ink)",
                              }}
                            >
                              <Phone className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 space-y-1">
                              <p className="truncate font-semibold text-slate-900">
                                {contact.contact1_phone}
                              </p>
                              {contact.contact1_role && (
                                <span className="inline-block max-w-full truncate rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                                  {contact.contact1_role}
                                </span>
                              )}
                              {phone1Wa && (
                                <div>
                                  <a
                                    href={phone1Wa}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                                    <span>Escribir por WhatsApp</span>
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {contact?.contact2_phone && (
                          <div className="flex min-w-0 items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                              style={{
                                backgroundColor: "var(--club-primary-soft)",
                                color: "var(--club-accent-ink)",
                              }}
                            >
                              <Phone className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 space-y-1">
                              <p className="truncate font-semibold text-slate-900">
                                {contact.contact2_phone}
                              </p>
                              {contact.contact2_role && (
                                <span className="inline-block max-w-full truncate rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                                  {contact.contact2_role}
                                </span>
                              )}
                              {phone2Wa && (
                                <div>
                                  <a
                                    href={phone2Wa}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                                    <span>Escribir por WhatsApp</span>
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {contact?.email && (
                      <div className="flex items-center gap-3.5 rounded-xl bg-slate-50 p-4">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: "var(--club-primary-soft)",
                            color: "var(--club-accent-ink)",
                          }}
                        >
                          <Mail className="h-4 w-4" />
                        </span>
                        <a
                          href={`mailto:${contact.email}`}
                          className="truncate font-semibold text-slate-900 hover:underline"
                        >
                          {contact.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {activeSocials.length > 0 && (
                  <div className="border-t border-slate-100 pt-4">
                    <p className="mb-2.5 text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                      Redes sociales
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeSocials.map((social) => (
                        <a
                          key={social.key}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
                        >
                          {social.label}
                          <ExternalLink className="h-3 w-3 text-slate-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Formulario simple (solo correo) */}
              <ContactMessageForm
                clubName={club.short_name || club.name}
                email={contact?.email ?? null}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
