import { homeForProfile, type Profile } from "@/lib/auth";
import type { ClubStatus } from "@/lib/clubs";
import {
  DEFAULT_PLATFORM_SETTINGS,
  normalizeLandingFaqs,
  normalizePlanFeatures,
  normalizePlanTaglines,
  type DemoClubPreview,
  type PlatformSettings,
} from "@/lib/platform-settings-shared";
import { sanitizeExternalHttpUrl } from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";

export * from "@/lib/platform-settings-shared";

const PLATFORM_SETTINGS_COLUMNS =
  "id, sales_whatsapp, sales_email, instagram_url, show_prices, basic_price_ars, club_price_ars, pro_price_ars, basic_price_usd, club_price_usd, pro_price_usd, billing_period_label, trial_days, pricing_note, demo_club_slug, plan_taglines, plan_features, landing_faqs, updated_at";

export async function getPlatformSettings(): Promise<PlatformSettings> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("platform_settings")
      .select(PLATFORM_SETTINGS_COLUMNS)
      .eq("id", 1)
      .maybeSingle<PlatformSettings>();

    if (error || !data) {
      return DEFAULT_PLATFORM_SETTINGS;
    }

    return {
      ...DEFAULT_PLATFORM_SETTINGS,
      ...data,
      instagram_url: sanitizeExternalHttpUrl(data.instagram_url),
      billing_period_label: data.billing_period_label || "por mes",
      plan_taglines: normalizePlanTaglines(data.plan_taglines),
      plan_features: normalizePlanFeatures(data.plan_features),
      landing_faqs: normalizeLandingFaqs(data.landing_faqs),
    };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export async function getDemoClubPreview(
  slug: string | null | undefined
): Promise<DemoClubPreview | null> {
  const cleanSlug = slug?.trim();
  if (!cleanSlug) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("clubs")
      .select(
        "name, short_name, slug, status, logo_original_url, logo_white_url, primary_color, secondary_color"
      )
      .eq("slug", cleanSlug)
      .neq("status", "SUSPENDIDO")
      .maybeSingle<DemoClubPreview & { status: ClubStatus }>();

    if (error || !data) return null;

    return {
      name: data.name,
      short_name: data.short_name,
      slug: data.slug,
      logo_original_url: data.logo_original_url,
      logo_white_url: data.logo_white_url,
      primary_color: data.primary_color,
      secondary_color: data.secondary_color,
    };
  } catch {
    return null;
  }
}

export async function getLandingPanelHref(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, role, club_id, is_active")
      .eq("id", user.id)
      .maybeSingle<Profile>();

    if (!profile || !profile.is_active) return null;
    return homeForProfile(profile);
  } catch {
    return null;
  }
}
