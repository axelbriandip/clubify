"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNewsActivePhoto } from "@/components/public/news-detail-interactive";
import { NewsFallbackCover } from "@/components/public/news-fallback-cover";
import type { AppLocale } from "@/lib/i18n/types";
import type { PublicClub, ResolvedNewsCover } from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

type NewsGalleryCarouselProps = {
  club: Pick<
    PublicClub,
    | "name"
    | "short_name"
    | "primary_color"
    | "secondary_color"
    | "logo_original_url"
    | "logo_white_url"
    | "logo_black_url"
    | "logo_on_light"
    | "logo_on_dark"
    | "default_news_image_mode"
    | "default_news_image_url"
  >;
  title: string;
  photos: string[];
  fallbackCover: ResolvedNewsCover;
  categoryName?: string | null;
  locale?: AppLocale;
};

export function NewsGalleryCarousel({
  club,
  title,
  photos,
  fallbackCover,
  categoryName,
  locale = "es-AR",
}: NewsGalleryCarouselProps) {
  const { activePhoto, setActivePhoto } = useNewsActivePhoto();
  const touchStartXRef = useRef<number | null>(null);

  if (photos.length === 0) {
    if (fallbackCover.kind === "custom_default") {
      return (
        <div className="overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fallbackCover.url}
            alt={title}
            className="aspect-video w-full object-cover"
          />
        </div>
      );
    }
    return (
      <div className="aspect-video overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] shadow-sm">
        <NewsFallbackCover
          club={club}
          categoryName={categoryName}
          locale={locale}
        />
      </div>
    );
  }

  if (photos.length === 1) {
    return (
      <div className="overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photos[0]}
          alt={title}
          className="aspect-video w-full object-cover"
        />
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(activePhoto, 1), photos.length);
  const currentUrl = photos[safeIndex - 1];

  function goPrev() {
    setActivePhoto(safeIndex <= 1 ? photos.length : safeIndex - 1);
  }

  function goNext() {
    setActivePhoto(safeIndex >= photos.length ? 1 : safeIndex + 1);
  }

  return (
    <div className="space-y-3">
      <div
        className="group relative aspect-video overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface-alt)] shadow-sm select-none"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          if (startX === null) return;
          const endX = e.changedTouches[0]?.clientX;
          if (typeof endX !== "number") return;
          const dx = endX - startX;
          if (Math.abs(dx) >= 40) {
            if (dx < 0) goNext();
            else goPrev();
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentUrl}
          alt={`${title} (${safeIndex} / ${photos.length})`}
          className="h-full w-full object-cover"
        />

        <button
          type="button"
          onClick={goPrev}
          aria-label={locale === "en" ? "Previous photo" : "Foto anterior"}
          className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-black/75"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label={locale === "en" ? "Next photo" : "Foto siguiente"}
          className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-black/75"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <span className="absolute right-3 bottom-3 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-xs">
          {safeIndex} / {photos.length}
        </span>
      </div>

      {/* Miniaturas navegables (soporta hasta 40 fotos con scroll horizontal limpio) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {photos.map((url, idx) => {
          const num = idx + 1;
          const active = num === safeIndex;
          return (
            <button
              key={`${url}-${num}`}
              type="button"
              onClick={() => setActivePhoto(num)}
              aria-label={`${locale === "en" ? "Photo" : "Foto"} ${num}`}
              className={cn(
                "relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:w-24",
                active
                  ? "opacity-100 shadow-xs"
                  : "border-transparent opacity-60 hover:opacity-90"
              )}
              style={
                active ? { borderColor: "var(--club-primary)" } : undefined
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
