"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { getValidGaId } from "@/lib/analytics";

export function GoogleAnalytics() {
  const pathname = usePathname();
  const gaId = getValidGaId();

  if (!gaId) return null;
  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/superadmin")
  ) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="grex-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${gaId}');
        `}
      </Script>
    </>
  );
}
