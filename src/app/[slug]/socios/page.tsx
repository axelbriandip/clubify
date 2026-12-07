import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import { FaqsAccordion } from "@/components/public/faqs-accordion";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PublicPageHeader } from "@/components/public/public-page-header";
import { SafeParagraphs } from "@/components/public/safe-paragraphs";
import {
  MEMBERSHIP_INFO_COLUMNS,
  type MembershipFaq,
  type MembershipInfo,
} from "@/lib/clubs";
import { getPublicClubBySlug } from "@/lib/public-club";
import {
  getBannerImageStyle,
  resolveMembershipCta,
  resolveSectionBanner,
} from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Socios",
};

export default async function PublicSociosPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) notFound();

  const supabase = await createClient();
  const { data: info } = await supabase
    .from("membership_info")
    .select(MEMBERSHIP_INFO_COLUMNS)
    .eq("club_id", club.id)
    .maybeSingle<MembershipInfo>();

  const benefits: string[] = Array.isArray(info?.benefits)
    ? info.benefits.filter(
        (b): b is string => typeof b === "string" && b.trim() !== ""
      )
    : [];

  const faqs: MembershipFaq[] = Array.isArray(info?.faqs)
    ? info.faqs.filter(
        (f): f is MembershipFaq =>
          Boolean(f) &&
          typeof f.question === "string" &&
          typeof f.answer === "string" &&
          f.question.trim() !== ""
      )
    : [];

  const cta = resolveMembershipCta(
    info?.join_url_or_phone,
    club.short_name || club.name
  );
  const sociosBanner = resolveSectionBanner(club, "socios");

  const hasContent = Boolean(
    info?.subtitle ||
      info?.paragraph ||
      benefits.length > 0 ||
      faqs.length > 0 ||
      cta
  );

  return (
    <div>
      <PublicPageHeader
        slug={club.slug}
        eyebrow="Comunidad"
        title="Socios"
        subtitle={info?.subtitle ?? undefined}
        breadcrumbCurrent="Socios"
        banner={sociosBanner}
      />

      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
          {!hasContent ? (
            <PublicEmptyState
              icon={UserPlus}
              description="El club todavía no publicó los beneficios y requisitos para asociarse. Podés consultar directamente desde la sección de contacto."
              actionLabel="Ir a Contacto"
              actionHref={`/${club.slug}/club/contacto`}
            />
          ) : (
            <>
              {/* Presentación */}
              {info?.paragraph && (
                <div
                  className="rounded-2xl border border-slate-200/80 border-l-4 bg-white p-6 shadow-xs sm:p-8"
                  style={{ borderLeftColor: "var(--club-primary)" }}
                >
                  <SafeParagraphs
                    text={info.paragraph}
                    paragraphClassName="text-base leading-relaxed text-slate-700"
                  />
                </div>
              )}

              {/* Beneficios */}
              {benefits.length > 0 && (
                <div className="space-y-5">
                  <h2 className="font-club-display text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
                    Beneficios para socios
                  </h2>
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {benefits.map((benefit, idx) => (
                      <div
                        key={idx}
                        className="club-card-hover flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: "var(--club-primary-soft)",
                            color: "var(--club-accent-ink)",
                          }}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </span>
                        <span className="pt-0.5 text-sm leading-relaxed font-medium text-slate-800">
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA Quiero asociarme */}
              {cta && (
                <div
                  className="club-stadium-pattern relative overflow-hidden rounded-3xl border-b-4 p-7 text-white shadow-md sm:p-9"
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
                            "linear-gradient(100deg, var(--club-surface-dark) 0%, color-mix(in srgb, var(--club-surface-dark) 56%, transparent) 56%, color-mix(in srgb, var(--club-surface-dark) 28%, transparent) 100%)",
                        }}
                      />
                    </div>
                  )}

                  <div className="relative z-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="space-y-1.5">
                      <h2 className="font-club-display text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">
                        ¿Querés ser parte de {club.short_name || club.name}?
                      </h2>
                      <p className="text-sm text-slate-200">
                        Sumate hoy mismo y disfrutá de todos los beneficios del
                        club.
                      </p>
                    </div>

                    <a
                      href={cta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition-transform hover:scale-[1.02]"
                      style={{
                        backgroundColor: "var(--club-primary)",
                        color: "var(--club-primary-fg)",
                      }}
                    >
                      {cta.kind === "whatsapp" ? (
                        <MessageCircle className="h-4 w-4" />
                      ) : (
                        <ExternalLink className="h-4 w-4" />
                      )}
                      Quiero asociarme
                    </a>
                  </div>
                </div>
              )}

              {/* Preguntas Frecuentes */}
              {faqs.length > 0 && (
                <div className="space-y-5">
                  <h2 className="font-club-display text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
                    Preguntas frecuentes
                  </h2>
                  <FaqsAccordion faqs={faqs} />
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
