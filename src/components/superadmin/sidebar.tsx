"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CreditCard,
  LogOut,
  Menu,
  Settings,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logout } from "@/app/login/actions";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/superadmin",
    label: "Clubes",
    icon: Building2,
    match: (p: string) => p === "/superadmin" || p.startsWith("/superadmin/clubes"),
  },
  {
    href: "/superadmin/pagos",
    label: "Pagos",
    icon: CreditCard,
    match: (p: string) => p.startsWith("/superadmin/pagos"),
  },
  {
    href: "/superadmin/usuarios",
    label: "Usuarios",
    icon: Users,
    match: (p: string) => p.startsWith("/superadmin/usuarios"),
  },
  {
    href: "/superadmin/configuracion",
    label: "Configuración",
    icon: Settings,
    match: (p: string) => p.startsWith("/superadmin/configuracion"),
  },
];

export function SuperAdminShell({
  userEmail,
  children,
}: {
  userEmail?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const currentSection =
    NAV_ITEMS.find((item) => item.match(pathname))?.label ?? "Panel Grex Club";

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="h-1 w-full shrink-0 bg-emerald-600 dark:bg-emerald-400" />

      <div className="border-b border-border px-4 py-4">
        <Link href="/superadmin" className="block" onClick={() => setOpen(false)}>
          <BrandLogo
            variant="color"
            layout="full"
            className="h-7 w-auto dark:hidden"
          />
          <BrandLogo
            variant="white"
            layout="full"
            className="hidden h-7 w-auto dark:block"
          />
        </Link>
        <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Panel SuperAdmin
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Plataforma
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-10 items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors",
                active
                  ? "border-emerald-500/25 bg-emerald-500/10 font-semibold text-emerald-700 shadow-2xs dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
                  : "border-transparent text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-emerald-600 dark:bg-emerald-400"
                />
              )}
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  active && "text-emerald-600 dark:text-emerald-400"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2.5 border-t border-border p-3">
        {userEmail && (
          <p
            className="truncate px-1 text-xs text-muted-foreground"
            title={userEmail}
          >
            {userEmail}
          </p>
        )}
        <form action={logout}>
          <Button
            type="submit"
            variant="ghost"
            className="min-h-10 w-full justify-start gap-2.5 px-3 text-muted-foreground hover:text-foreground"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        {sidebarBody}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/85 px-4 backdrop-blur-md md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10 shrink-0 md:hidden"
                    aria-label="Abrir menú"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Panel Grex Club</SheetTitle>
                  <SheetDescription>Navegación SuperAdmin</SheetDescription>
                </SheetHeader>
                {sidebarBody}
              </SheetContent>
            </Sheet>

            <BrandLogo
              variant="color"
              layout="isotype"
              className="h-7 w-auto dark:hidden md:hidden"
            />
            <BrandLogo
              variant="white"
              layout="isotype"
              className="hidden h-7 w-auto dark:block md:hidden"
            />

            <div className="min-w-0">
              <p className="hidden text-[11px] font-medium text-muted-foreground md:block">
                Panel Grex Club
              </p>
              <h2 className="truncate text-sm font-semibold text-foreground md:text-base">
                {currentSection}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <AdminThemeToggle compact className="md:hidden" />
            <AdminThemeToggle className="hidden md:inline-flex" />
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

export { SuperAdminShell as SuperAdminSidebar };
