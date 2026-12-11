"use client";

import type { AnalyticsMetric, AnalyticsSection } from "@/lib/clubs";

export function trackPublicClubEvent(params: {
  clubId: string;
  section: AnalyticsSection;
  metric: AnalyticsMetric;
  timeZone?: string;
  dedupeKey?: string;
}) {
  if (typeof window === "undefined") return;

  try {
    if (params.dedupeKey) {
      const storageKey = `grex_trk:${params.clubId}:${params.dedupeKey}`;
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "1");
    }

    const body = JSON.stringify({
      clubId: params.clubId,
      section: params.section,
      metric: params.metric,
      timeZone: params.timeZone,
    });

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/public/analytics", blob)) {
        return;
      }
    }

    void fetch("/api/public/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // No bloquear nunca la navegación ni la UI pública
  }
}
