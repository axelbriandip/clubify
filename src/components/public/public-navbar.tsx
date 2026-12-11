"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, ChevronRight, Menu } from "lucide-react";
import {
  ClubThemeToggle,
  useClubTheme,
} from "@/components/public/club-theme-shell";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Discipline, SquadCategory } from "@/lib/clubs";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import {
  getClubInitials,
  isSectionVisible,
  pickClubCrest,
  type ClubTheme,
  type PublicClub,
} from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

type PublicNavbarProps = {
  club: PublicClub;
  theme: ClubTheme;
  disciplines: Discipline[];
  categories: SquadCategory[];
  locale?: AppLocale;
};

type OpenDropdown = "club" | "planteles" | null;

export function PublicNavbar({
  club,
  disciplines,
  categories,
  locale,
}: PublicNavbarProps) {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [mobileSection, setMobileSection] = useState<
    "club" | "planteles" | null
  >(null);
  const [mobileDisciplineId, setMobileDisciplineId] = useState<string | null>(
    null
  );

  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenDropdown(null);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const { theme: clubMode, themeVars } = useClubTheme();
  const basePath = `/${club.slug}`;
  const effectiveLocale = locale ?? club.locale ?? DEFAULT_LOCALE;
  const copy = getPublicClubCopy(effectiveLocale);
  const activeLogoUrl = pickClubCrest(club, clubMode);
  const darkLogoUrl = pickClubCrest(club, "dark");
  const displayName = club.name;

  const clubSubLinks = [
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

  const showPlanteles = isSectionVisible(club, "planteles");
  const showNoticias = isSectionVisible(club, "noticias");
  const showSocios = isSectionVisible(club, "socios");

  const isInicioActive = pathname === basePath || pathname === `${basePath}/`;
  const isClubActive = pathname.startsWith(`${basePath}/club`);
  const isPlantelesActive = pathname.startsWith(`${basePath}/planteles`);
  const isNoticiasActive = pathname.startsWith(`${basePath}/noticias`);
  const isSociosActive = pathname.startsWith(`${basePath}/socios`);

  const desktopNavClass = (active: boolean) =>
    cn(
      "relative inline-flex h-16 items-center gap-1 px-3 text-sm font-semibold transition-colors",
      active
        ? "text-[var(--club-fg)]"
        : "text-[var(--club-fg-muted)] hover:text-[var(--club-fg)]"
    );

  function ActiveIndicator({ active }: { active: boolean }) {
    if (!active) return null;
    return (
      <span
        className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full"
        style={{ backgroundColor: "var(--club-primary)" }}
        aria-hidden="true"
      />
    );
  }

  function closeMobileMenu() {
    setSheetOpen(false);
    setMobileSection(null);
    setMobileDisciplineId(null);
  }

  const useMultiColPlanteles = disciplines.length >= 2;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--club-border)] bg-[var(--club-surface)]/95 shadow-xs backdrop-blur-md">
      {/* Franja superior de identidad */}
      <div
        className="h-[3px] w-full"
        style={{ backgroundColor: "var(--club-primary)" }}
        aria-hidden="true"
      />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={basePath}
          onClick={() => setOpenDropdown(null)}
          className="flex min-w-0 items-center gap-3 rounded-lg py-1 pr-2 transition-opacity hover:opacity-85"
        >
          {activeLogoUrl ? (
            <img
              src={activeLogoUrl}
              alt={`${copy.nav.crestAltPrefix} ${displayName}`}
              className="h-10 w-10 shrink-0 object-contain"
            />
          ) : (
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs"
              style={{
                backgroundColor: "var(--club-primary)",
                color: "var(--club-primary-fg)",
              }}
              aria-hidden="true"
            >
              {getClubInitials(club)}
            </span>
          )}
          <span className="font-club-display truncate text-base font-extrabold tracking-tight text-[var(--club-fg)] uppercase sm:text-xl md:text-2xl">
            {displayName}
          </span>
        </Link>

        {/* Navegación Desktop */}
        <nav
          ref={navRef}
          className="hidden items-center gap-1 md:flex"
          aria-label={copy.nav.primaryNavAria}
        >
          <Link
            href={basePath}
            onClick={() => setOpenDropdown(null)}
            className={desktopNavClass(isInicioActive)}
            aria-current={isInicioActive ? "page" : undefined}
          >
            {copy.nav.home}
            <ActiveIndicator active={isInicioActive} />
          </Link>

          {/* Dropdown Club */}
          {clubSubLinks.length > 0 && (
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown("club")}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "club" ? null : "club"))
              }
              aria-expanded={openDropdown === "club"}
              className={desktopNavClass(isClubActive)}
            >
              {copy.nav.club}
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-[var(--club-fg-subtle)] transition-transform duration-150",
                  openDropdown === "club" && "rotate-180 text-[var(--club-fg)]"
                )}
              />
              <ActiveIndicator active={isClubActive} />
            </button>

            {openDropdown === "club" && (
              <div className="absolute top-full left-0 z-50 w-56 pt-1">
                <div className="rounded-xl border border-[var(--club-border)] bg-[var(--club-surface)] p-1.5 text-[var(--club-fg)] shadow-xl">
                  {clubSubLinks.map((sub) => {
                    const active = pathname === sub.href;
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setOpenDropdown(null)}
                        className={cn(
                          "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                          active
                            ? "font-semibold"
                            : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                        )}
                        style={
                          active
                            ? {
                                backgroundColor: "var(--club-soft-active)",
                                color: "var(--club-accent)",
                              }
                            : undefined
                        }
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          )}

          {/* Dropdown Planteles */}
          {showPlanteles && (
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown("planteles")}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === "planteles" ? null : "planteles"
                )
              }
              aria-expanded={openDropdown === "planteles"}
              className={desktopNavClass(isPlantelesActive)}
            >
              {copy.nav.squads}
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-[var(--club-fg-subtle)] transition-transform duration-150",
                  openDropdown === "planteles" && "rotate-180 text-[var(--club-fg)]"
                )}
              />
              <ActiveIndicator active={isPlantelesActive} />
            </button>

            {openDropdown === "planteles" && (
              <div
                className={cn(
                  "absolute top-full right-0 z-50 pt-1 md:left-0 md:right-auto",
                  useMultiColPlanteles ? "w-[480px]" : "w-72"
                )}
              >
                <div className="max-h-[70vh] overflow-y-auto rounded-xl border border-[var(--club-border)] bg-[var(--club-surface)] p-3 text-[var(--club-fg)] shadow-xl">
                  <Link
                    href={`${basePath}/planteles`}
                    onClick={() => setOpenDropdown(null)}
                    className="group mb-3 flex items-center justify-between rounded-lg px-3 py-2 text-sm font-bold transition-colors hover:opacity-90"
                    style={{
                      backgroundColor: "var(--club-soft-active)",
                      color: "var(--club-accent)",
                    }}
                  >
                    <span>{copy.nav.viewAllSquads}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>

                  {disciplines.length > 0 && (
                    <div
                      className={cn(
                        "border-t border-[var(--club-border-subtle)] pt-3",
                        useMultiColPlanteles
                          ? "grid grid-cols-2 gap-4"
                          : "space-y-3"
                      )}
                    >
                      {disciplines.map((disc) => {
                        const cats = categories.filter(
                          (c) => c.discipline_id === disc.id
                        );
                        return (
                          <div
                            key={disc.id}
                            className="rounded-lg bg-[var(--club-surface-alt)] p-2.5"
                          >
                            <Link
                              href={`${basePath}/planteles?discipline=${disc.id}`}
                              onClick={() => setOpenDropdown(null)}
                              className="flex items-center gap-2 px-1 py-1 text-xs font-extrabold tracking-wider text-[var(--club-fg)] uppercase hover:underline"
                            >
                              <span
                                className="inline-block h-3.5 w-1 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: "var(--club-primary)",
                                }}
                                aria-hidden="true"
                              />
                              <span className="truncate">{disc.name}</span>
                            </Link>

                            {cats.length > 0 && (
                              <div
                                className="mt-1.5 ml-1.5 space-y-0.5 border-l-2 pl-2.5"
                                style={{
                                  borderLeftColor: "var(--club-border-active)",
                                }}
                              >
                                {cats.map((cat) => (
                                  <Link
                                    key={cat.id}
                                    href={`${basePath}/planteles?discipline=${disc.id}&category=${cat.id}`}
                                    onClick={() => setOpenDropdown(null)}
                                    className="block rounded-md px-2 py-1 text-sm text-[var(--club-fg-muted)] transition-colors hover:bg-[var(--club-surface)] hover:font-medium hover:text-[var(--club-fg)]"
                                  >
                                    {cat.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          {showNoticias && (
          <Link
            href={`${basePath}/noticias`}
            onClick={() => setOpenDropdown(null)}
            className={desktopNavClass(isNoticiasActive)}
            aria-current={isNoticiasActive ? "page" : undefined}
          >
            {copy.nav.news}
            <ActiveIndicator active={isNoticiasActive} />
          </Link>
          )}

          {showSocios && (
          <Link
            href={`${basePath}/socios`}
            onClick={() => setOpenDropdown(null)}
            className={desktopNavClass(isSociosActive)}
            aria-current={isSociosActive ? "page" : undefined}
          >
            {copy.nav.membership}
            <ActiveIndicator active={isSociosActive} />
          </Link>
          )}

          <div className="flex items-center gap-1.5 pl-2">
            <ClubThemeToggle
              lightLabel={copy.nav.switchToLight}
              darkLabel={copy.nav.switchToDark}
            />
          </div>
        </nav>

        {/* Menú Móvil */}
        <div className="flex items-center gap-1.5 md:hidden">
          <ClubThemeToggle
            lightLabel={copy.nav.switchToLight}
            darkLabel={copy.nav.switchToDark}
          />
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={copy.nav.openMenu}
                  className="text-[var(--club-fg)] hover:bg-[var(--club-surface-alt)]"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              style={themeVars}
              data-club-theme={clubMode}
              className="club-public-root w-80 overflow-y-auto border-l border-[var(--club-border)] bg-[var(--club-surface)] p-0 text-[var(--club-fg)]"
            >
              <SheetHeader
                className="club-stadium-pattern border-b-4 p-5 text-white"
                style={{
                  backgroundColor: "var(--club-surface-dark)",
                  borderBottomColor: "var(--club-primary)",
                }}
              >
                <SheetTitle className="flex items-center gap-3 text-left text-white">
                  {darkLogoUrl ? (
                    <img
                      src={darkLogoUrl}
                      alt={displayName}
                      className="h-9 w-9 shrink-0 object-contain"
                    />
                  ) : (
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                      style={{
                        backgroundColor: "var(--club-primary)",
                        color: "var(--club-primary-fg)",
                      }}
                    >
                      {getClubInitials(club)}
                    </span>
                  )}
                  <span className="font-club-display truncate text-lg font-extrabold tracking-tight uppercase">
                    {displayName}
                  </span>
                </SheetTitle>
              </SheetHeader>

              <nav className="flex flex-col gap-1 p-4" aria-label={copy.nav.mobileMenuAria}>
                <Link
                  href={basePath}
                  onClick={closeMobileMenu}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                    isInicioActive
                      ? "font-bold"
                      : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                  )}
                  style={
                    isInicioActive
                      ? {
                          backgroundColor: "var(--club-soft-active)",
                          color: "var(--club-accent)",
                        }
                      : undefined
                  }
                >
                  {copy.nav.home}
                </Link>

                {/* Acordeón Club */}
                {clubSubLinks.length > 0 && (
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileSection === "club"}
                    onClick={() =>
                      setMobileSection((prev) =>
                        prev === "club" ? null : "club"
                      )
                    }
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                      isClubActive
                        ? "bg-[var(--club-surface-alt)] text-[var(--club-fg)]"
                        : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                    )}
                  >
                    <span>{copy.nav.club}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform",
                        mobileSection === "club" && "rotate-180"
                      )}
                    />
                  </button>
                  {mobileSection === "club" && (
                    <div
                      className="mt-1 ml-3 flex flex-col gap-1 border-l-2 pl-3"
                      style={{ borderLeftColor: "var(--club-border-active)" }}
                    >
                      {clubSubLinks.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={closeMobileMenu}
                          className={cn(
                            "rounded-lg px-3 py-2 text-sm transition-colors",
                            pathname === sub.href
                              ? "font-semibold"
                              : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                          )}
                          style={
                            pathname === sub.href
                              ? {
                                  backgroundColor: "var(--club-soft-active)",
                                  color: "var(--club-accent)",
                                }
                              : undefined
                          }
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                )}

                {/* Acordeón Planteles */}
                {showPlanteles && (
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileSection === "planteles"}
                    onClick={() =>
                      setMobileSection((prev) =>
                        prev === "planteles" ? null : "planteles"
                      )
                    }
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                      isPlantelesActive
                        ? "bg-[var(--club-surface-alt)] text-[var(--club-fg)]"
                        : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                    )}
                  >
                    <span>{copy.nav.squads}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform",
                        mobileSection === "planteles" && "rotate-180"
                      )}
                    />
                  </button>
                  {mobileSection === "planteles" && (
                    <div
                      className="mt-1 ml-3 flex flex-col gap-1.5 border-l-2 pl-3"
                      style={{ borderLeftColor: "var(--club-border-active)" }}
                    >
                      <Link
                        href={`${basePath}/planteles`}
                        onClick={closeMobileMenu}
                        className="rounded-lg px-3 py-2 text-sm font-bold"
                        style={{
                          backgroundColor: "var(--club-soft-active)",
                          color: "var(--club-accent)",
                        }}
                      >
                        {copy.nav.viewAllSquads}
                      </Link>
                      {disciplines.map((disc) => {
                        const cats = categories.filter(
                          (c) => c.discipline_id === disc.id
                        );
                        const isDiscOpen = mobileDisciplineId === disc.id;
                        if (cats.length === 0) {
                          return (
                            <Link
                              key={disc.id}
                              href={`${basePath}/planteles?discipline=${disc.id}`}
                              onClick={closeMobileMenu}
                              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold tracking-wider text-[var(--club-fg)] uppercase hover:bg-[var(--club-surface-alt)]"
                            >
                              <span
                                className="inline-block h-3 w-1 rounded-full"
                                style={{
                                  backgroundColor: "var(--club-primary)",
                                }}
                                aria-hidden="true"
                              />
                              {disc.name}
                            </Link>
                          );
                        }
                        return (
                          <div
                            key={disc.id}
                            className="rounded-lg bg-[var(--club-surface-alt)] p-1.5"
                          >
                            <button
                              type="button"
                              aria-expanded={isDiscOpen}
                              onClick={() =>
                                setMobileDisciplineId((prev) =>
                                  prev === disc.id ? null : disc.id
                                )
                              }
                              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-extrabold tracking-wider text-[var(--club-fg)] uppercase hover:bg-[var(--club-surface)]"
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className="inline-block h-3 w-1 rounded-full"
                                  style={{
                                    backgroundColor: "var(--club-primary)",
                                  }}
                                  aria-hidden="true"
                                />
                                {disc.name}
                              </span>
                              <ChevronRight
                                className={cn(
                                  "h-3.5 w-3.5 transition-transform",
                                  isDiscOpen && "rotate-90"
                                )}
                              />
                            </button>
                            {isDiscOpen && (
                              <div
                                className="mt-1 ml-2.5 flex flex-col gap-0.5 border-l-2 pl-2.5"
                                style={{
                                  borderLeftColor: "var(--club-border-active)",
                                }}
                              >
                                {cats.map((cat) => (
                                  <Link
                                    key={cat.id}
                                    href={`${basePath}/planteles?discipline=${disc.id}&category=${cat.id}`}
                                    onClick={closeMobileMenu}
                                    className="rounded-md px-2 py-1.5 text-sm text-[var(--club-fg-muted)] hover:bg-[var(--club-surface)] hover:text-[var(--club-fg)]"
                                  >
                                    {cat.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}

                {showNoticias && (
                <Link
                  href={`${basePath}/noticias`}
                  onClick={closeMobileMenu}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                    isNoticiasActive
                      ? "font-bold"
                      : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                  )}
                  style={
                    isNoticiasActive
                      ? {
                          backgroundColor: "var(--club-soft-active)",
                          color: "var(--club-accent)",
                        }
                      : undefined
                  }
                >
                  {copy.nav.news}
                </Link>
                )}

                {showSocios && (
                <Link
                  href={`${basePath}/socios`}
                  onClick={closeMobileMenu}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                    isSociosActive
                      ? "font-bold"
                      : "text-[var(--club-fg-muted)] hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]"
                  )}
                  style={
                    isSociosActive
                      ? {
                          backgroundColor: "var(--club-soft-active)",
                          color: "var(--club-accent)",
                        }
                      : undefined
                  }
                >
                  {copy.nav.membership}
                </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
