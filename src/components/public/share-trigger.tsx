"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { trackPublicClubEvent } from "@/lib/analytics-client";
import type { AnalyticsSection } from "@/lib/clubs";
import { DEFAULT_LOCALE, type AppLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SHARE_TRIGGER_COPY: Record<
  AppLocale,
  {
    shareAria: string;
    whatsapp: string;
    facebook: string;
    copyLink: string;
    copied: string;
    nativeShare: string;
  }
> = {
  "es-AR": {
    shareAria: "Compartir",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    copyLink: "Copiar enlace",
    copied: "Enlace copiado",
    nativeShare: "Compartir…",
  },
  "es-ES": {
    shareAria: "Compartir",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    copyLink: "Copiar enlace",
    copied: "Enlace copiado",
    nativeShare: "Compartir…",
  },
  en: {
    shareAria: "Share",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    copyLink: "Copy link",
    copied: "Link copied",
    nativeShare: "Share…",
  },
};

export async function copyShareText(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export type ShareTriggerProps = {
  pathWithHash: string;
  shareTitle: string;
  whatsappTextTemplate: string;
  locale?: AppLocale;
  clubId?: string;
  analyticsSection?: AnalyticsSection;
  timeZone?: string;
  buttonClassName?: string;
  align?: "left" | "right";
};

export function ShareTrigger({
  pathWithHash,
  shareTitle,
  whatsappTextTemplate,
  locale = DEFAULT_LOCALE,
  clubId,
  analyticsSection,
  timeZone,
  buttonClassName,
  align = "right",
}: ShareTriggerProps) {
  const t = SHARE_TRIGGER_COPY[locale];
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  function getAbsoluteUrl(): string {
    if (typeof window === "undefined") return pathWithHash;
    if (pathWithHash.startsWith("http")) return pathWithHash;
    const cleanPath = pathWithHash.startsWith("/")
      ? pathWithHash
      : `/${pathWithHash}`;
    return `${window.location.origin}${cleanPath}`;
  }

  function recordShare() {
    if (clubId && analyticsSection) {
      trackPublicClubEvent({
        clubId,
        section: analyticsSection,
        metric: "share_clicks",
        timeZone,
      });
    }
  }

  function stopEvent(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  function handleWhatsApp(e: React.MouseEvent) {
    stopEvent(e);
    const url = getAbsoluteUrl();
    const message = whatsappTextTemplate.replaceAll("__URL__", url);
    recordShare();
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setOpen(false);
  }

  function handleFacebook(e: React.MouseEvent) {
    stopEvent(e);
    const url = getAbsoluteUrl();
    recordShare();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setOpen(false);
  }

  async function handleCopy(e: React.MouseEvent) {
    stopEvent(e);
    const url = getAbsoluteUrl();
    const ok = await copyShareText(url);
    if (ok) {
      recordShare();
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1200);
    }
  }

  async function handleNative(e: React.MouseEvent) {
    stopEvent(e);
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      return;
    }
    const url = getAbsoluteUrl();
    try {
      await navigator.share({ title: shareTitle, url });
      recordShare();
      setOpen(false);
    } catch {
      // Cancelado por el usuario
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onClick={stopEvent}
    >
      <button
        type="button"
        aria-label={t.shareAria}
        aria-expanded={open}
        title={t.shareAria}
        onClick={(e) => {
          stopEvent(e);
          setOpen((prev) => !prev);
        }}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--club-border)] bg-[var(--club-surface)] text-[var(--club-fg-muted)] transition-colors hover:bg-[var(--club-surface-alt)] hover:text-[var(--club-fg)]",
          buttonClassName
        )}
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          className={cn(
            "absolute top-full z-30 mt-1.5 w-44 rounded-xl border border-[var(--club-border)] bg-[var(--club-surface)] p-1.5 text-[var(--club-fg)] shadow-xl",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--club-fg)] transition-colors hover:bg-[var(--club-surface-alt)]"
          >
            <MessageCircle
              className="h-3.5 w-3.5 shrink-0 text-emerald-600 [[data-club-theme=dark]_&]:text-emerald-400"
              aria-hidden="true"
            />
            <span>{t.whatsapp}</span>
          </button>

          <button
            type="button"
            onClick={handleFacebook}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--club-fg)] transition-colors hover:bg-[var(--club-surface-alt)]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-3.5 w-3.5 shrink-0 text-[#1877F2]"
              aria-hidden="true"
            >
              <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
            </svg>
            <span>{t.facebook}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--club-fg)] transition-colors hover:bg-[var(--club-surface-alt)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 text-[var(--club-fg-subtle)]" aria-hidden="true" />
            )}
            <span>{copied ? t.copied : t.copyLink}</span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNative}
              className="flex w-full items-center gap-2 rounded-lg border-t border-[var(--club-border-subtle)] px-2.5 py-2 text-left text-xs font-medium text-[var(--club-fg)] transition-colors hover:bg-[var(--club-surface-alt)]"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0 text-[var(--club-fg-subtle)]" aria-hidden="true" />
              <span>{t.nativeShare}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
