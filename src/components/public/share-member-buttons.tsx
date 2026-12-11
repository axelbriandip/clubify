"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { copyShareText } from "@/components/public/share-trigger";
import { trackPublicClubEvent } from "@/lib/analytics-client";
import { DEFAULT_LOCALE, type AppLocale } from "@/lib/i18n";
import { buildMemberWhatsAppMessage } from "@/lib/public-helpers";

const MEMBER_SHARE_COPY: Record<
  AppLocale,
  {
    whatsapp: string;
    facebook: string;
    copyLink: string;
    copied: string;
  }
> = {
  "es-AR": {
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    copyLink: "Copiar enlace",
    copied: "Enlace copiado",
  },
  "es-ES": {
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    copyLink: "Copiar enlace",
    copied: "Enlace copiado",
  },
  en: {
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    copyLink: "Copy link",
    copied: "Link copied",
  },
};

export function ShareMemberButtons({
  clubId,
  clubName,
  fullName,
  role,
  jerseyNumber,
  shareUrl,
  locale = DEFAULT_LOCALE,
  timeZone,
}: {
  clubId: string;
  clubName: string;
  fullName: string;
  role: string | null;
  jerseyNumber: number | null;
  shareUrl: string;
  locale?: AppLocale;
  timeZone?: string;
}) {
  const t = MEMBER_SHARE_COPY[locale];
  const [copied, setCopied] = useState(false);

  function getUrl(): string {
    if (shareUrl) return shareUrl;
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return "";
  }

  function recordShare() {
    trackPublicClubEvent({
      clubId,
      section: "planteles",
      metric: "share_clicks",
      timeZone,
    });
  }

  function handleWhatsApp() {
    const url = getUrl();
    if (!url) return;
    recordShare();
    const message = buildMemberWhatsAppMessage({
      clubName,
      fullName,
      role,
      jerseyNumber,
      url,
    });
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleFacebook() {
    const url = getUrl();
    if (!url) return;
    recordShare();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function handleCopy() {
    const url = getUrl();
    if (!url) return;
    const ok = await copyShareText(url);
    if (ok) {
      recordShare();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
      >
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t.whatsapp}</span>
      </button>

      <button
        type="button"
        onClick={handleFacebook}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
        </svg>
        <span>{t.facebook}</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{copied ? t.copied : t.copyLink}</span>
      </button>
    </div>
  );
}
