"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import { ClubifyLogo } from "@/components/ClubifyLogo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const NAV_LINKS = [
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#funciones", label: "Funciones" },
  { href: "#planes", label: "Planes" },
  { href: "#faq", label: "Preguntas frecuentes" },
];

export function LandingNavbar({
  panelHref,
  demoCtaHref,
  demoCtaExternal,
}: {
  panelHref: string | null;
  demoCtaHref: string;
  demoCtaExternal: boolean;
}) {
  const [open, setOpen] = useState(false);

  const authHref = panelHref ?? "/login";
  const authLabel = panelHref ? "Ir a mi panel" : "Ingresar";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center transition-opacity hover:opacity-90"
          aria-label="Clubify — Inicio"
        >
          <ClubifyLogo
            variant="color"
            layout="isotype"
            className="h-8 w-auto sm:hidden"
          />
          <ClubifyLogo
            variant="color"
            layout="full"
            className="hidden h-8 w-auto sm:block"
          />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#1E293B] transition-colors hover:text-[#0B1B33]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href={authHref}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm font-medium text-[#0B1B33] transition-colors hover:bg-[#F8FAFC]"
          >
            {authLabel}
          </Link>

          <a
            href={demoCtaHref}
            target={demoCtaExternal ? "_blank" : undefined}
            rel={demoCtaExternal ? "noopener noreferrer" : undefined}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#F4811F] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96E12]"
          >
            Pedir demo
            <ArrowRight className="size-3.5" />
          </a>
        </div>

        {/* Menú móvil */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-10 border-[#E2E8F0] bg-white text-[#0B1B33] hover:bg-[#F8FAFC] md:hidden"
                aria-label="Abrir menú"
              />
            }
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-72 bg-white text-[#0B1B33]">
            <SheetHeader>
              <SheetTitle className="flex items-center text-left">
                <ClubifyLogo
                  variant="color"
                  layout="full"
                  className="h-7 w-auto"
                />
              </SheetTitle>
              <SheetDescription className="text-left text-[#1E293B]/80">
                Sitios web autoadministrables para clubes.
              </SheetDescription>
            </SheetHeader>

            <nav className="mt-6 flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC] hover:text-[#0B1B33]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-5">
              <Link
                href={authHref}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0B1B33] hover:bg-[#F8FAFC]"
              >
                {authLabel}
              </Link>
              <a
                href={demoCtaHref}
                target={demoCtaExternal ? "_blank" : undefined}
                rel={demoCtaExternal ? "noopener noreferrer" : undefined}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[#F4811F] px-4 text-sm font-semibold text-white hover:bg-[#D96E12]"
              >
                Pedir demo
                <ArrowRight className="size-4" />
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
