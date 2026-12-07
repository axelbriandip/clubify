import type { NewsItem } from "@/lib/clubs";

export type NewsStatusKey = "published" | "scheduled" | "draft";
export type NewsFilterStatus = "all" | NewsStatusKey;

export const NEWS_STATUS_LABELS: Record<NewsStatusKey, string> = {
  published: "Publicada",
  scheduled: "Programada",
  draft: "Borrador",
};

export function getNewsStatus(
  item: Pick<NewsItem, "is_published" | "published_at">,
  nowMs = Date.now()
): NewsStatusKey {
  if (!item.is_published) return "draft";
  if (item.published_at) {
    const ts = Date.parse(item.published_at);
    if (!Number.isNaN(ts) && ts > nowMs) return "scheduled";
  }
  return "published";
}

const VALID_FILTER_STATUS = new Set<NewsFilterStatus>([
  "all",
  "published",
  "scheduled",
  "draft",
]);

export function normalizeNewsFilters(raw: {
  q?: string;
  category?: string;
  status?: string;
  featured?: string;
}): {
  q: string;
  category: string;
  status: NewsFilterStatus;
  featuredOnly: boolean;
} {
  const status =
    raw.status && VALID_FILTER_STATUS.has(raw.status as NewsFilterStatus)
      ? (raw.status as NewsFilterStatus)
      : "all";

  return {
    q: (raw.q ?? "").trim(),
    category: (raw.category ?? "").trim(),
    status,
    featuredOnly: raw.featured === "1" || raw.featured === "true",
  };
}
