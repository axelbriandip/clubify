"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Shield } from "lucide-react";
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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-950 transition-opacity hover:opacity-90"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-xs">
            <Shield className="size-4.5 text-emerald-400" />
          </span>
          <span className="font-landing-display text-2xl font-extrabold tracking-tight uppercase">
            Clubify
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href={authHref}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            {authLabel}
          </Link>

          {demoCtaExternal ? (
            <a
              href={demoCtaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
            >
              Pedir demo
              <ArrowRight className="size-3.5" />
            </a>
          ) : (
            <a
              href={demoCtaHref}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
            >
              Pedir demo
              <ArrowRight className="size-3.5" />
            </a>
          )}
        </div>

        {/* Menú móvil */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-10 border-slate-200 bg-white text-slate-900 hover:bg-slate-50 md:hidden"
                aria-label="Abrir menú"
              />
            }
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-72 bg-white text-slate-900">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2 text-left text-slate-950">
                <span className="flex size-8 items-center justify-center rounded-lg bg-slate-950 text-white">
                  <Shield className="size-4 text-emerald-400" />
                </span>
                <span className="font-landing-display text-xl font-extrabold uppercase">
                  Clubify
                </span>
              </SheetTitle>
              <SheetDescription className="text-left text-slate-500">
                Sitios web autoadministrables para clubes.
              </SheetDescription>
            </SheetHeader>

            <nav className="mt-6 flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-200 pt-5">
              <Link
                href={authHref}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
              >
                {authLabel}
              </Link>
              {demoCtaExternal ? (
                <a
                  href={demoCtaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Pedir demo
                  <ArrowRight className="size-4" />
                </a>
              ) : (
                <a
                  href={demoCtaHref}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Pedir demo
                  <ArrowRight className="size-4" />
                </a>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
