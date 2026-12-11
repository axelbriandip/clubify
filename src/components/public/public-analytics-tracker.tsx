"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPublicClubEvent } from "@/lib/analytics-client";
import type { AnalyticsSection } from "@/lib/clubs";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";

function resolveSectionFromPath(
  pathname: string,
  slug: string
): AnalyticsSection {
  const base = `/${slug}`;
  if (pathname === base || pathname === `${base}/`) return "inicio";
  if (pathname.startsWith(`${base}/club`)) return "club";
  if (pathname.startsWith(`${base}/planteles`)) return "planteles";
  if (pathname.startsWith(`${base}/noticias`)) return "noticias";
  if (pathname.startsWith(`${base}/socios`)) return "socios";
  return "inicio";
}

export function PublicAnalyticsTracker({
  clubId,
  slug,
  timeZone = DEFAULT_TIME_ZONE,
}: {
  clubId: string;
  slug: string;
  timeZone?: string;
}) {
  const pathname = usePathname();
  const section = resolveSectionFromPath(pathname, slug);

  useEffect(() => {
    try {
      const dayKey = new Date().toISOString().slice(0, 10);
      trackPublicClubEvent({
        clubId,
        section,
        metric: "visits",
        timeZone,
        dedupeKey: `visit:${dayKey}:${section}`,
      });
    } catch {
      // No bloquear render ni navegación
    }
  }, [clubId, section, timeZone]);

  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      try {
        const target = e.target as HTMLElement | null;
        const anchor = target?.closest("a");
        if (!anchor) return;

        const href = anchor.getAttribute("href") ?? "";
        if (
          href.includes("wa.me/") ||
          href.includes("api.whatsapp.com/")
        ) {
          trackPublicClubEvent({
            clubId,
            section,
            metric: "whatsapp_clicks",
            timeZone,
          });
          return;
        }

        if (
          anchor.dataset.grexTrack === "membership" ||
          href === `/${slug}/socios`
        ) {
          trackPublicClubEvent({
            clubId,
            section,
            metric: "membership_clicks",
            timeZone,
          });
        }
      } catch {
        // No bloquear interacción pública
      }
    }

    document.addEventListener("click", handleDocumentClick, { passive: true });
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [clubId, section, slug, timeZone]);

  return null;
}
