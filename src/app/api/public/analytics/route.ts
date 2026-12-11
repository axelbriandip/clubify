import { NextResponse } from "next/server";
import { isValidUuid } from "@/lib/auth-guard";
import { getDayIsoInTimeZone } from "@/lib/analytics";
import {
  ANALYTICS_METRICS,
  ANALYTICS_SECTIONS,
  type AnalyticsMetric,
  type AnalyticsSection,
} from "@/lib/clubs";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_TIME_ZONE, isValidTimeZone } from "@/lib/timezones";

export async function POST(request: Request) {
  try {
    const referer = request.headers.get("referer") ?? "";
    if (/\/(admin|superadmin)(\/|$)/i.test(referer)) {
      return new NextResponse(null, { status: 204 });
    }

    const raw = (await request.json().catch(() => null)) as {
      clubId?: unknown;
      section?: unknown;
      metric?: unknown;
      timeZone?: unknown;
    } | null;

    if (!raw || typeof raw !== "object") {
      return new NextResponse(null, { status: 400 });
    }

    const clubId = typeof raw.clubId === "string" ? raw.clubId.trim() : "";
    const section = typeof raw.section === "string" ? raw.section.trim() : "";
    const metric = typeof raw.metric === "string" ? raw.metric.trim() : "";
    const timeZone =
      typeof raw.timeZone === "string" && isValidTimeZone(raw.timeZone)
        ? raw.timeZone
        : DEFAULT_TIME_ZONE;

    if (
      !isValidUuid(clubId) ||
      !(ANALYTICS_SECTIONS as readonly string[]).includes(section) ||
      !(ANALYTICS_METRICS as readonly string[]).includes(metric)
    ) {
      return new NextResponse(null, { status: 400 });
    }

    const day = getDayIsoInTimeZone(timeZone, 0);
    const supabase = await createClient();

    await supabase.rpc("increment_club_analytics", {
      p_club_id: clubId,
      p_day: day,
      p_section: section as AnalyticsSection,
      p_metric: metric as AnalyticsMetric,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
