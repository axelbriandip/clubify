import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SectionBannerSlot } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import { getBannerImageStyle } from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

export type PageHeaderTab = {
  label: string;
  href: string;
  active: boolean;
};

type PublicPageHeaderProps = {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumbCurrent: string;
  banner?: SectionBannerSlot | null;
  tabs?: PageHeaderTab[];
  locale?: AppLocale;
};

export function PublicPageHeader({
  slug,
  eyebrow,
  title,
  subtitle,
  breadcrumbCurrent,
  banner,
  tabs,
  locale = DEFAULT_LOCALE,
}: PublicPageHeaderProps) {
  const copy = getPublicClubCopy(locale);
  return (
    <section
      className="club-stadium-pattern relative overflow-hidden border-b-4 text-slate-50"
      style={{
        backgroundColor: "var(--club-surface-dark)",
        borderBottomColor: "var(--club-primary)",
      }}
    >
      {banner ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <img
            src={banner.url}
            alt=""
            className="h-full w-full object-cover grayscale contrast-110 brightness-95"
            style={getBannerImageStyle(banner)}
          />
          {/* Duotono institucional fuerte */}
          <div
            className="absolute inset-0 opacity-85 mix-blend-multiply"
            style={{ backgroundColor: "var(--club-duotone-tint)" }}
          />
          {/* Scrim direccional: más firme a la izquierda/base para WCAG, abierto a la derecha */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, var(--club-surface-dark) 0%, color-mix(in srgb, var(--club-surface-dark) 56%, transparent) 52%, color-mix(in srgb, var(--club-surface-dark) 22%, transparent) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, color-mix(in srgb, var(--club-surface-dark) 75%, transparent) 0%, transparent 55%)",
            }}
          />
        </div>
      ) : (
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              "radial-gradient(circle at 85% 20%, var(--club-primary) 0%, transparent 55%)",
          }}
          aria-hidden="true"
        />
      )}

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label={copy.common.breadcrumbAria}
          className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-300"
        >
          <Link href={`/${slug}`} className="transition-colors hover:text-white">
            {copy.nav.home}
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 text-slate-400"
            aria-hidden="true"
          />
          <span className="text-white">{breadcrumbCurrent}</span>
        </nav>

        <div className="flex items-center gap-2">
          <span
            className="inline-block h-1.5 w-5 rounded-full"
            style={{ backgroundColor: "var(--club-primary)" }}
            aria-hidden="true"
          />
          <p className="text-xs font-bold tracking-[0.16em] text-slate-100 uppercase">
            {eyebrow}
          </p>
        </div>

        <h1 className="font-club-display mt-2 text-4xl font-extrabold tracking-tight text-white uppercase drop-shadow-xs sm:text-5xl">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-100 sm:text-base">
            {subtitle}
          </p>
        )}

        {tabs && tabs.length > 0 && (
          <nav aria-label={copy.common.subSectionsAria} className="mt-6 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200",
                  tab.active
                    ? "shadow-sm"
                    : "border border-white/25 bg-black/25 text-slate-100 backdrop-blur-xs hover:bg-black/40 hover:text-white"
                )}
                style={
                  tab.active
                    ? {
                        backgroundColor: "var(--club-primary)",
                        color: "var(--club-primary-fg)",
                      }
                    : undefined
                }
                aria-current={tab.active ? "page" : undefined}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
