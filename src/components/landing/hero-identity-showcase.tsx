"use client";

import { useState } from "react";
import { Calendar, Newspaper, UsersRound } from "lucide-react";
import type { LandingCopy } from "@/lib/i18n/landing";
import { cn } from "@/lib/utils";

type PresetTheme = {
  primary: string;
  secondary: string;
  fgOnPrimary: string;
  btnBg: string;
  btnFg: string;
  swatch: string;
  pattern: "sash" | "halves" | "stripes" | "chevron";
};

const PRESET_THEMES: Record<string, PresetTheme> = {
  blue: {
    primary: "#1D4ED8",
    secondary: "#93C5FD",
    fgOnPrimary: "#FFFFFF",
    btnBg: "#FFFFFF",
    btnFg: "#1D4ED8",
    swatch: "#1D4ED8",
    pattern: "sash",
  },
  red: {
    primary: "#DC2626",
    secondary: "#FFFFFF",
    fgOnPrimary: "#FFFFFF",
    btnBg: "#FFFFFF",
    btnFg: "#DC2626",
    swatch: "#DC2626",
    pattern: "halves",
  },
  gold: {
    primary: "#111827",
    secondary: "#EAB308",
    fgOnPrimary: "#FACC15",
    btnBg: "#EAB308",
    btnFg: "#09090B",
    swatch: "#EAB308",
    pattern: "stripes",
  },
  green: {
    primary: "#15803D",
    secondary: "#A7F3D0",
    fgOnPrimary: "#FFFFFF",
    btnBg: "#FFFFFF",
    btnFg: "#15803D",
    swatch: "#15803D",
    pattern: "chevron",
  },
};

function ClubCrestSvg({
  theme,
  className,
}: {
  theme: PresetTheme;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 44"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 transition-colors duration-200", className)}
    >
      <path
        d="M20 2L36 8.5V21.5C36 31.8 29 38.8 20 42C11 38.8 4 31.8 4 21.5V8.5L20 2Z"
        fill={theme.primary}
        stroke={theme.secondary}
        strokeWidth="2.5"
      />
      {theme.pattern === "sash" && (
        <path
          d="M9 11L31 31L26 35L7 17V11H9Z"
          fill={theme.secondary}
          fillOpacity="0.9"
        />
      )}
      {theme.pattern === "halves" && (
        <path
          d="M20 4.5L33.5 10V21.5C33.5 30.2 27.6 36.4 20 39.4V4.5Z"
          fill={theme.secondary}
          fillOpacity="0.88"
        />
      )}
      {theme.pattern === "stripes" && (
        <>
          <rect x="12" y="8" width="4" height="27" rx="1" fill={theme.secondary} />
          <rect x="24" y="8" width="4" height="27" rx="1" fill={theme.secondary} />
        </>
      )}
      {theme.pattern === "chevron" && (
        <path
          d="M10 19L20 28L30 19V25L20 34L10 25V19Z"
          fill={theme.secondary}
          fillOpacity="0.92"
        />
      )}
    </svg>
  );
}

export function HeroIdentityShowcase({
  hero,
  players,
}: {
  hero: LandingCopy["hero"];
  players: LandingCopy["benefits"]["squads"]["players"];
}) {
  const [activeId, setActiveId] = useState(hero.presets[0]?.id ?? "blue");
  const activePreset =
    hero.presets.find((p) => p.id === activeId) ?? hero.presets[0];
  const theme = PRESET_THEMES[activePreset.id] ?? PRESET_THEMES.blue;

  return (
    <div className="relative sm:pb-6 sm:pr-4">
      {/* Contenedor unificado: Barra de control + Browser Frame */}
      <div className="overflow-hidden rounded-2xl border border-[var(--plat-border)] bg-[var(--plat-surface)] shadow-xl">
        {/* Barra compacta en 1 línea pegada arriba */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--plat-border)] bg-[var(--plat-bg)] px-3.5 py-2">
          <span className="text-[11px] font-medium text-[var(--plat-fg-muted)]">
            {hero.showcaseLabel}
          </span>
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label={hero.showcaseLabel}
          >
            {hero.presets.map((preset) => {
              const pTheme = PRESET_THEMES[preset.id] ?? PRESET_THEMES.blue;
              const selected = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setActiveId(preset.id)}
                  aria-pressed={selected}
                  className={cn(
                    "inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all",
                    selected
                      ? "border-[var(--plat-fg)] bg-[var(--plat-fg)] text-[var(--plat-bg)] shadow-2xs"
                      : "border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg-muted)] hover:border-[var(--plat-fg-subtle)] hover:text-[var(--plat-fg)]"
                  )}
                >
                  <span
                    className="size-2 rounded-full ring-1 ring-black/15 dark:ring-white/25"
                    style={{ backgroundColor: pTheme.swatch }}
                    aria-hidden="true"
                  />
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Barra del navegador con URL aspiracional */}
        <div className="flex items-center justify-between border-b border-[var(--plat-border)] bg-[var(--plat-surface-alt)] px-3.5 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
            <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
            <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          </div>
          <div className="truncate rounded-md border border-[var(--plat-border)] bg-[var(--plat-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--plat-fg-muted)]">
            {activePreset.domain}
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {hero.showcaseLive}
          </span>
        </div>

        {/* Navbar del Club simulada */}
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 transition-colors duration-200"
          style={{
            backgroundColor: theme.primary,
            color: theme.fgOnPrimary,
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <ClubCrestSvg theme={theme} className="size-8" />
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold tracking-tight uppercase sm:text-sm">
                {activePreset.clubName}
              </p>
              <p className="truncate text-[10px] opacity-80">
                {hero.showcaseSubtitle}
              </p>
            </div>
          </div>
          <span
            className="shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors duration-200"
            style={{
              backgroundColor: theme.btnBg,
              color: theme.btnFg,
            }}
          >
            {hero.showcaseJoinBtn}
          </span>
        </div>

        {/* Cuerpo del sitio simulado */}
        <div className="space-y-3 p-4">
          {/* Match Center */}
          <div className="rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-3">
            <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider text-[var(--plat-fg-subtle)] uppercase">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3" />
                {hero.showcaseMatchLabel}
              </span>
              <span style={{ color: theme.swatch }}>
                {hero.showcaseMatchDay}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <ClubCrestSvg theme={theme} className="size-6" />
                <span className="truncate text-xs font-bold text-[var(--plat-fg)]">
                  {activePreset.initials}
                </span>
              </div>
              <div className="rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] px-2.5 py-1 text-sm font-extrabold tracking-wider text-[var(--plat-fg)] tabular-nums">
                2 - 0
              </div>
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-xs font-semibold text-[var(--plat-fg-muted)]">
                  {activePreset.rivalName}
                </span>
              </div>
            </div>
          </div>

          {/* Noticia editorial + Mini plantel */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)]">
              <div
                className="relative flex h-12 items-end px-3 py-1.5"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary} 0%, #09090b 100%)`,
                }}
              >
                <span className="inline-flex items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                  <Newspaper className="size-2.5" />
                  {hero.showcaseNewsTag}
                </span>
              </div>
              <div className="p-2.5">
                <p className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--plat-fg)]">
                  {hero.showcaseNewsTitle}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--plat-border)] bg-[var(--plat-bg)] p-3 sm:pr-12">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-[var(--plat-fg-subtle)] uppercase">
                <UsersRound className="size-3" />
                {hero.showcaseSquadTitle}
              </div>
              <div className="space-y-1.5">
                {players.slice(0, 2).map((p) => (
                  <div
                    key={p.number}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="truncate font-medium text-[var(--plat-fg)]">
                      {p.name}
                    </span>
                    <span
                      className="font-bold tabular-nums"
                      style={{ color: theme.swatch }}
                    >
                      #{p.number}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Frame superpuesto en sm+ con mini portada editorial */}
      <div
        aria-hidden="true"
        className="hidden sm:block sm:absolute sm:right-0 sm:bottom-0 sm:w-48 overflow-hidden rounded-2xl border-2 border-zinc-800 bg-[var(--plat-surface)] shadow-2xl dark:border-zinc-700"
      >
        <div
          className="flex items-center justify-between px-3 py-2 transition-colors duration-200"
          style={{
            backgroundColor: theme.primary,
            color: theme.fgOnPrimary,
          }}
        >
          <div className="flex items-center gap-1.5">
            <ClubCrestSvg theme={theme} className="size-4" />
            <span className="text-[10px] font-extrabold tracking-tight uppercase">
              {activePreset.initials}
            </span>
          </div>
          <span
            className="rounded px-1.5 py-0.5 text-[9px] font-bold"
            style={{ backgroundColor: theme.btnBg, color: theme.btnFg }}
          >
            {hero.showcaseJoinBtn}
          </span>
        </div>

        <div className="space-y-2 p-2.5">
          <div className="rounded-lg border border-[var(--plat-border)] bg-[var(--plat-bg)] p-2 text-center">
            <p className="text-[9px] font-semibold text-[var(--plat-fg-subtle)] uppercase">
              {hero.showcaseMatchLabel}
            </p>
            <p className="mt-0.5 text-xs font-extrabold text-[var(--plat-fg)] tabular-nums">
              {activePreset.initials} 2 - 0
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-[var(--plat-border)] bg-[var(--plat-bg)]">
            <div
              className="relative flex h-11 items-end px-2 py-1"
              style={{
                background: `linear-gradient(135deg, ${theme.primary} 0%, #18181b 100%)`,
              }}
            >
              <svg
                viewBox="0 0 120 40"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
                aria-hidden="true"
              >
                <circle cx="95" cy="20" r="18" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
                <line x1="0" y1="32" x2="120" y2="32" stroke="#FFFFFF" strokeWidth="1" />
              </svg>
              <span className="relative rounded bg-black/55 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-white uppercase">
                {hero.showcaseMobileTag}
              </span>
            </div>
            <p className="line-clamp-2 p-2 text-[10px] font-semibold leading-tight text-[var(--plat-fg)]">
              {hero.showcaseNewsTitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
