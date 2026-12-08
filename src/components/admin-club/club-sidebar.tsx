"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Building,
  CreditCard,
  ExternalLink,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  Settings,
  ShieldAlert,
  UserCog,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { AdminClubLocaleSelector } from "@/components/shared/locale-selector";
import { PlanBadge, StatusBadge } from "@/components/superadmin/status-badges";
import { logout } from "@/app/login/actions";
import type { Club } from "@/lib/clubs";
import { getAdminClubCopy, type AppLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type NavItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
};

function ClubAvatar({
  club,
  size = "md",
}: {
  club: Pick<
    Club,
    "name" | "short_name" | "logo_original_url" | "logo_black_url" | "primary_color"
  >;
  size?: "sm" | "md";
}) {
  const logo = club.logo_original_url || club.logo_black_url;
  const displayName = club.short_name || club.name;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const sizeClass = size === "sm" ? "size-8" : "size-10";

  if (logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo}
        alt={displayName}
        className={cn(
          sizeClass,
          "shrink-0 rounded-xl border border-border bg-white object-contain p-1 shadow-xs"
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        sizeClass,
        "flex shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-xs ring-1 ring-black/10 dark:ring-white/15"
      )}
      style={{
        backgroundColor: "var(--admin-club-btn-bg, #09090b)",
        color: "var(--admin-club-btn-fg, #ffffff)",
      }}
    >
      {initials || "CL"}
    </div>
  );
}

export function ClubShell({
  club,
  adminLocale,
  userEmail,
  isSuperAdmin,
  isSuspended,
  children,
}: {
  club: Pick<
    Club,
    | "id"
    | "name"
    | "short_name"
    | "slug"
    | "plan_type"
    | "status"
    | "logo_original_url"
    | "logo_black_url"
    | "primary_color"
    | "locale"
  >;
  adminLocale?: AppLocale;
  userEmail: string | null;
  isSuperAdmin: boolean;
  isSuspended: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const effectiveLocale = adminLocale ?? club.locale;
  const copy = getAdminClubCopy(effectiveLocale);

  const base = `/admin/club/${club.id}`;
  const lockNavigation = !isSuperAdmin && isSuspended;

  const generalItems: NavItem[] = [
    {
      id: "resumen",
      label: copy.nav.overview,
      href: base,
      icon: LayoutDashboard,
      exact: true,
    },
  ];

  const siteItems: NavItem[] = [
    { id: "inicio", label: copy.nav.homeEditor, href: `${base}/inicio`, icon: Home },
    { id: "club", label: copy.nav.club, href: `${base}/club`, icon: Building },
    {
      id: "planteles",
      label: copy.nav.squads,
      href: `${base}/planteles`,
      icon: UsersRound,
    },
    {
      id: "noticias",
      label: copy.nav.news,
      href: `${base}/noticias`,
      icon: Newspaper,
    },
    { id: "socios", label: copy.nav.members, href: `${base}/socios`, icon: Users },
    {
      id: "sponsors",
      label: copy.nav.sponsors,
      href: `${base}/sponsors`,
      icon: Megaphone,
    },
  ];

  const adminItems: NavItem[] = [
    {
      id: "ajustes",
      label: copy.nav.settings,
      href: `${base}/ajustes`,
      icon: Settings,
    },
    { id: "plan", label: copy.nav.plan, href: `${base}/plan`, icon: CreditCard },
    {
      id: "usuario",
      label: copy.nav.profile,
      href: `${base}/usuario`,
      icon: UserCog,
    },
  ];

  const allItems = [...generalItems, ...siteItems, ...adminItems];

  function isItemActive(item: NavItem) {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const currentSection =
    allItems.find((item) => isItemActive(item))?.label ?? "Panel del Club";

  function renderNavGroup(title: string, items: NavItem[]) {
    return (
      <div className="space-y-1">
        <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {title}
        </p>
        <ul className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            const locked = lockNavigation && item.id !== "plan";

            if (locked) {
              return (
                <li key={item.id}>
                  <span
                    className="flex min-h-10 cursor-not-allowed items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground/55"
                    title="Disponible al regularizar el plan"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </span>
                    <Lock className="size-3.5 shrink-0" />
                  </span>
                </li>
              );
            }

            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-10 items-center gap-2.5 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors",
                    active
                      ? "font-semibold shadow-2xs"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--admin-club-soft)",
                          color: "var(--admin-club-accent)",
                          borderColor: "var(--admin-club-border)",
                        }
                      : undefined
                  }
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full"
                      style={{ backgroundColor: "var(--admin-club-accent)" }}
                    />
                  )}
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div
        className="h-1 w-full shrink-0"
        style={{ backgroundColor: "var(--admin-club-btn-bg, #09090b)" }}
      />

      <div className="border-b border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <ClubAvatar club={club} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight text-foreground">
              {club.short_name || club.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              /{club.slug}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <PlanBadge plan={club.plan_type} />
          <StatusBadge status={club.status} />
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {renderNavGroup(copy.nav.generalGroup, generalItems)}
        {renderNavGroup(copy.nav.siteGroup, siteItems)}
        {renderNavGroup(copy.nav.adminGroup, adminItems)}
      </nav>

      <div className="space-y-2.5 border-t border-border p-3">
        <AdminClubLocaleSelector
          locale={effectiveLocale}
          ariaLabel={copy.nav.languageSelectorAria}
          className="w-full justify-between md:hidden"
        />

        <a
          href={`/${club.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-[var(--admin-club-border)] hover:bg-[var(--admin-club-soft)]"
        >
          <span className="truncate">{copy.nav.viewPublicSite}</span>
          <ExternalLink
            className="size-3.5 shrink-0"
            style={{ color: "var(--admin-club-accent)" }}
          />
        </a>

        {userEmail && (
          <p className="truncate px-1 text-xs text-muted-foreground" title={userEmail}>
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
            {copy.nav.logout}
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Sidebar fijo en desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        {sidebarBody}
      </aside>

      {/* Columna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {isSuperAdmin && (
          <div className="border-b border-zinc-800 bg-zinc-950 px-4 py-2 text-xs text-zinc-100">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <ShieldAlert className="size-3.5 shrink-0 text-emerald-400" />
                <span className="hidden rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-300 uppercase sm:inline">
                  Grex Club
                </span>
                <span>
                  {copy.nav.superadminViewingPrefix}{" "}
                  <span className="font-medium text-white">{club.name}</span>
                </span>
              </span>
              <Link
                href={`/superadmin/clubes/${club.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-medium text-white transition-colors hover:bg-white/20"
              >
                <ArrowLeft className="size-3 text-emerald-400" />
                {copy.nav.backToSuperadmin}
              </Link>
            </div>
          </div>
        )}

        {/* Topbar sticky */}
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
                  <SheetTitle>{club.short_name || club.name}</SheetTitle>
                  <SheetDescription>Navegación del panel del club</SheetDescription>
                </SheetHeader>
                {sidebarBody}
              </SheetContent>
            </Sheet>

            <div className="md:hidden">
              <ClubAvatar club={club} size="sm" />
            </div>

            <div className="min-w-0">
              <p className="hidden text-[11px] font-medium text-muted-foreground md:block">
                {club.short_name || club.name}
              </p>
              <h2 className="truncate text-sm font-semibold text-foreground md:text-base">
                {currentSection}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <AdminClubLocaleSelector
              locale={effectiveLocale}
              ariaLabel={copy.nav.languageSelectorAria}
              className="hidden sm:inline-flex"
            />
            <AdminThemeToggle compact className="md:hidden" />
            <AdminThemeToggle className="hidden md:inline-flex" />

            <a
              href={`/${club.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-[var(--admin-club-border)] hover:bg-[var(--admin-club-soft)]"
            >
              <span className="hidden sm:inline">{copy.nav.viewPublicSite}</span>
              <span className="sm:hidden">Web</span>
              <ExternalLink
                className="size-3.5"
                style={{ color: "var(--admin-club-accent)" }}
              />
            </a>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

export { ClubShell as ClubSidebar };
