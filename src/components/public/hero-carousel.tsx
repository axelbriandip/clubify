"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSlide } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import {
  getBannerImageStyle,
  getClubInitials,
  pickClubCrest,
  resolveHeroButtonHref,
  type ClubTheme,
  type PublicClub,
} from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

type HeroCarouselProps = {
  club: PublicClub;
  theme: ClubTheme;
  slides: HeroSlide[];
  hasMatchesOverlap?: boolean;
  locale?: AppLocale;
};

export function HeroCarousel({
  club,
  slides,
  hasMatchesOverlap = false,
  locale,
}: HeroCarouselProps) {
  const copy = getPublicClubCopy(locale ?? club.locale ?? DEFAULT_LOCALE);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const activeIndex = count > 0 ? index % count : 0;

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  // Fallback si el club aún no tiene slides cargados
  if (count === 0) {
    const crestUrl = pickClubCrest(club, "dark");
    return (
      <section
        className="club-stadium-pattern relative overflow-hidden border-b-4 py-20 text-white sm:py-28"
        style={{
          backgroundColor: "var(--club-surface-dark)",
          borderBottomColor: "var(--club-primary)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 text-center sm:px-6">
          {crestUrl ? (
            <img
              src={crestUrl}
              alt={`${copy.nav.crestAltPrefix} ${club.name}`}
              className="mb-6 h-24 w-24 object-contain drop-shadow-lg sm:h-28 sm:w-28"
            />
          ) : (
            <div
              className="mb-6 flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold ring-2 ring-white/25"
              style={{
                backgroundColor: "var(--club-primary)",
                color: "var(--club-primary-fg)",
              }}
            >
              {getClubInitials(club)}
            </div>
          )}
          <h1 className="font-club-display text-4xl font-extrabold tracking-tight uppercase sm:text-6xl">
            {club.name}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            {copy.hero.officialSiteFallback}
          </p>
        </div>
      </section>
    );
  }

  const current = slides[activeIndex];
  const cta = current.button_text
    ? resolveHeroButtonHref(club.slug, current.button_url)
    : null;
  const counterLabel = `${String(activeIndex + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;

  return (
    <section
      className="relative min-h-[460px] w-full overflow-hidden bg-slate-950 md:min-h-[580px] lg:min-h-[640px]"
      aria-roledescription="carousel"
      aria-label="Destacados del club"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goPrev();
        if (e.key === "ArrowRight") goNext();
      }}
      tabIndex={0}
    >
      {slides.map((slide, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              isCurrent
                ? "z-10 opacity-100"
                : "pointer-events-none z-0 opacity-0"
            )}
          >
            {slide.image_url ? (
              <div
                className={cn(
                  "h-full w-full overflow-hidden",
                  isCurrent && "hero-slide-zoom"
                )}
              >
                <img
                  src={slide.image_url}
                  alt={slide.title || club.name}
                  className="h-full w-full object-cover"
                  style={getBannerImageStyle({
                    url: slide.image_url,
                    x: slide.image_x ?? 50,
                    y: slide.image_y ?? 50,
                    zoom: slide.image_zoom ?? 1,
                  })}
                />
              </div>
            ) : (
              <div
                className="club-stadium-pattern h-full w-full"
                style={{ backgroundColor: "var(--club-surface-dark)" }}
              />
            )}
            {/* Degradado oscuro en capas: inferior + lateral izquierdo */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/30 to-transparent" />
          </div>
        );
      })}

      {/* Contenido del slide activo */}
      <div
        className={cn(
          "relative z-20 mx-auto flex min-h-[460px] max-w-6xl flex-col justify-end px-4 pt-16 sm:px-6 md:min-h-[580px] lg:min-h-[640px]",
          hasMatchesOverlap ? "pb-20 md:pb-24" : "pb-16 md:pb-18"
        )}
      >
        <div className="max-w-2xl border-l-4 pl-5 text-white sm:pl-6" style={{ borderLeftColor: "var(--club-primary)" }}>
          {current.title && (
            <h1 className="font-club-display text-4xl leading-[0.98] font-extrabold tracking-tight uppercase drop-shadow-sm sm:text-5xl lg:text-6xl">
              {current.title}
            </h1>
          )}
          {current.text && (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 drop-shadow-xs sm:text-base lg:text-lg">
              {current.text}
            </p>
          )}
          {cta && current.button_text && (
            <div className="mt-5">
              {cta.external ? (
                <a
                  href={cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-md transition-all hover:scale-[1.02]"
                  style={{
                    backgroundColor: "var(--club-primary)",
                    color: "var(--club-primary-fg)",
                  }}
                >
                  <span>{current.button_text}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : (
                <Link
                  href={cta.href}
                  className="group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-md transition-all hover:scale-[1.02]"
                  style={{
                    backgroundColor: "var(--club-primary)",
                    color: "var(--club-primary-fg)",
                  }}
                >
                  <span>{current.button_text}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Barra inferior de controles (arriba de posible superposición de Match Center) */}
        {count > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <div className="flex items-center gap-3">
              <span className="font-club-display text-sm font-bold tracking-wider text-white/85 tabular-nums">
                {counterLabel}
              </span>
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label={copy.hero.slideControlsAria}
              >
                {slides.map((slide, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`${copy.hero.slideIndexPrefix} ${idx + 1}`}
                      onClick={() => setIndex(idx)}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        isCurrent
                          ? "w-7 bg-white"
                          : "w-2 bg-white/40 hover:bg-white/75"
                      )}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label={copy.hero.prevSlideAria}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-xs transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={copy.hero.nextSlideAria}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-xs transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
