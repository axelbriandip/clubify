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
