import type { SupabaseClient } from "@supabase/supabase-js";
import {
  ANALYTICS_SECTIONS,
  CLUB_ANALYTICS_DAILY_COLUMNS,
  type AnalyticsSection,
  type Club,
  type ClubAnalyticsDaily,
} from "@/lib/clubs";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";

export const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export function getValidGaId(
  raw: string | undefined = process.env.NEXT_PUBLIC_GA_ID
): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || !GA_ID_PATTERN.test(trimmed)) return null;
  return trimmed;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", name, params ?? {});
}

export type AnalyticsDailyPoint = {
  day: string;
  visits: number;
};

export type ClubSectionStat = {
  section: AnalyticsSection;
  visits: number;
};

export type ClubAnalyticsSummary = {
  todayVisits: number;
  last7Visits: number;
  last30Visits: number;
  whatsappClicks30: number;
  shareClicks30: number;
  membershipClicks30: number;
  dailySeries: AnalyticsDailyPoint[];
  sectionBreakdown: ClubSectionStat[];
};

export type PlatformTopClubStat = {
  club_id: string;
  name: string;
  slug: string;
  visits: number;
};

export type PlatformAnalyticsSummary = {
  todayVisits: number;
  last7Visits: number;
  last30Visits: number;
  interactions30: number;
  dailySeries: AnalyticsDailyPoint[];
  topClubs: PlatformTopClubStat[];
};

export function getDayIsoInTimeZone(
  timeZone: string = DEFAULT_TIME_ZONE,
  offsetDays: number = 0
): string {
  const base = new Date(Date.now() + offsetDays * 86_400_000);
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(base);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback a UTC
  }
  return base.toISOString().slice(0, 10);
}

function buildDayRange(timeZone: string, daysCount: number): string[] {
  const out: string[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    out.push(getDayIsoInTimeZone(timeZone, -i));
  }
  return out;
}

export async function getClubAnalyticsSummary(
  supabase: SupabaseClient,
  clubId: string,
  timeZone: string = DEFAULT_TIME_ZONE
): Promise<ClubAnalyticsSummary> {
  const today = getDayIsoInTimeZone(timeZone, 0);
  const start7 = getDayIsoInTimeZone(timeZone, -6);
  const start30 = getDayIsoInTimeZone(timeZone, -29);
  const seriesDays = buildDayRange(timeZone, 14);

  const empty: ClubAnalyticsSummary = {
    todayVisits: 0,
    last7Visits: 0,
    last30Visits: 0,
    whatsappClicks30: 0,
    shareClicks30: 0,
    membershipClicks30: 0,
    dailySeries: seriesDays.map((day) => ({ day, visits: 0 })),
    sectionBreakdown: ANALYTICS_SECTIONS.map((section) => ({
      section,
      visits: 0,
    })),
  };

  try {
    const { data, error } = await supabase
      .from("club_analytics_daily")
      .select(CLUB_ANALYTICS_DAILY_COLUMNS)
      .eq("club_id", clubId)
      .gte("day", start30)
      .lte("day", today)
      .returns<ClubAnalyticsDaily[]>();

    if (error || !data) return empty;

    const byDay = new Map<string, number>();
    const bySection = new Map<AnalyticsSection, number>();

    let todayVisits = 0;
    let last7Visits = 0;
    let last30Visits = 0;
    let whatsappClicks30 = 0;
    let shareClicks30 = 0;
    let membershipClicks30 = 0;

    for (const row of data) {
      const visits = row.visits ?? 0;
      last30Visits += visits;
      whatsappClicks30 += row.whatsapp_clicks ?? 0;
      shareClicks30 += row.share_clicks ?? 0;
      membershipClicks30 += row.membership_clicks ?? 0;

      if (row.day === today) {
        todayVisits += visits;
      }
      if (row.day >= start7) {
        last7Visits += visits;
      }

      byDay.set(row.day, (byDay.get(row.day) ?? 0) + visits);
      bySection.set(row.section, (bySection.get(row.section) ?? 0) + visits);
    }

    return {
      todayVisits,
      last7Visits,
      last30Visits,
      whatsappClicks30,
      shareClicks30,
      membershipClicks30,
      dailySeries: seriesDays.map((day) => ({
        day,
        visits: byDay.get(day) ?? 0,
      })),
      sectionBreakdown: ANALYTICS_SECTIONS.map((section) => ({
        section,
        visits: bySection.get(section) ?? 0,
      })).sort((a, b) => b.visits - a.visits),
    };
  } catch {
    return empty;
  }
}

export async function getPlatformAnalyticsSummary(
  supabase: SupabaseClient,
  clubs: Pick<Club, "id" | "name" | "short_name" | "slug">[]
): Promise<PlatformAnalyticsSummary> {
  const timeZone = DEFAULT_TIME_ZONE;
  const today = getDayIsoInTimeZone(timeZone, 0);
  const start7 = getDayIsoInTimeZone(timeZone, -6);
  const start30 = getDayIsoInTimeZone(timeZone, -29);
  const seriesDays = buildDayRange(timeZone, 14);

  const empty: PlatformAnalyticsSummary = {
    todayVisits: 0,
    last7Visits: 0,
    last30Visits: 0,
    interactions30: 0,
    dailySeries: seriesDays.map((day) => ({ day, visits: 0 })),
    topClubs: [],
  };

  try {
    const { data, error } = await supabase
      .from("club_analytics_daily")
      .select(CLUB_ANALYTICS_DAILY_COLUMNS)
      .gte("day", start30)
      .lte("day", today)
      .returns<ClubAnalyticsDaily[]>();

    if (error || !data) return empty;

    const byDay = new Map<string, number>();
    const byClub = new Map<string, number>();

    let todayVisits = 0;
    let last7Visits = 0;
    let last30Visits = 0;
    let interactions30 = 0;

    for (const row of data) {
      const visits = row.visits ?? 0;
      last30Visits += visits;
      interactions30 +=
        (row.whatsapp_clicks ?? 0) +
        (row.share_clicks ?? 0) +
        (row.membership_clicks ?? 0);

      if (row.day === today) todayVisits += visits;
      if (row.day >= start7) last7Visits += visits;

      byDay.set(row.day, (byDay.get(row.day) ?? 0) + visits);
      byClub.set(row.club_id, (byClub.get(row.club_id) ?? 0) + visits);
    }

    const clubMap = new Map(clubs.map((c) => [c.id, c]));
    const topClubs: PlatformTopClubStat[] = Array.from(byClub.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([clubId, visits]) => {
        const club = clubMap.get(clubId);
        return {
          club_id: clubId,
          name: club?.short_name || club?.name || "Club",
          slug: club?.slug || "",
          visits,
        };
      });

    return {
      todayVisits,
      last7Visits,
      last30Visits,
      interactions30,
      dailySeries: seriesDays.map((day) => ({
        day,
        visits: byDay.get(day) ?? 0,
      })),
      topClubs,
    };
  } catch {
    return empty;
  }
}
