import { sanitizeExternalHttpUrl } from "@/lib/public-helpers";

const FALLBACK_SITE_URL = "https://grexclub.vercel.app";

export function getSiteBaseUrl(): string {
  const safe = sanitizeExternalHttpUrl(process.env.NEXT_PUBLIC_SITE_URL);
  return (safe ?? FALLBACK_SITE_URL).replace(/\/+$/, "");
}
