"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, MessageCircle } from "lucide-react";
import { useNewsActivePhoto } from "@/components/public/news-detail-interactive";
import { Button } from "@/components/ui/button";
import { DEFAULT_LOCALE, getPublicClubCopy, type AppLocale } from "@/lib/i18n";
import {
  buildNewsInstagramCaption,
  buildNewsWhatsAppMessage,
} from "@/lib/public-helpers";

type ShareNewsButtonsProps = {
  slug: string;
  newsSlug: string;
  clubName: string;
  title: string;
  excerpt: string | null;
  categoryName: string | null;
  shareUrl: string;
  locale?: AppLocale;
};

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Continúa al fallback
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

export function ShareNewsButtons({
  slug,
  newsSlug,
  clubName,
  title,
  excerpt,
  categoryName,
  shareUrl,
  locale = DEFAULT_LOCALE,
}: ShareNewsButtonsProps) {
  const copy = getPublicClubCopy(locale).news.share;
  const { activePhoto } = useNewsActivePhoto();
  const [copied, setCopied] = useState(false);
  const [igLoading, setIgLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const copyTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  function showFeedback(kind: "success" | "error", text: string) {
    setFeedback({ kind, text });
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 5000);
  }

  function getCleanUrl(): string {
    let base = "";
    if (shareUrl) base = shareUrl;
    else if (typeof window !== "undefined") {
      base = `${window.location.origin}${window.location.pathname}`;
    }
    if (!base) return "";
    if (activePhoto > 1) {
      const sep = base.includes("?") ? "&" : "?";
      return `${base}${sep}foto=${activePhoto}`;
    }
    return base;
  }

  function handleWhatsApp() {
    const cleanUrl = getCleanUrl();
    if (!cleanUrl) return;
    const message = buildNewsWhatsAppMessage({
      clubName,
      title,
      excerpt,
      categoryName,
      url: cleanUrl,
    });
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleFacebook() {
    const cleanUrl = getCleanUrl();
    if (!cleanUrl) return;
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(cleanUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function handleInstagram() {
    if (igLoading) return;
    const cleanUrl = getCleanUrl();
    if (!cleanUrl) return;

    setIgLoading(true);
    setFeedback(null);
    try {
      const fotoQuery = activePhoto > 1 ? `?foto=${activePhoto}` : "";
      const res = await fetch(
        `/${encodeURIComponent(slug)}/noticias/${encodeURIComponent(newsSlug)}/share-image${fotoQuery}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        showFeedback("error", "No pudimos generar la placa. Probá de nuevo.");
        return;
      }

      const blob = await res.blob();
      const fileName = `${newsSlug}-instagram.png`;
      const file = new File([blob], fileName, { type: "image/png" });
      const caption = buildNewsInstagramCaption({
        clubName,
        title,
        excerpt,
        categoryName,
        url: cleanUrl,
      });

      const canShareFile =
        typeof navigator !== "undefined" &&
        typeof navigator.canShare === "function" &&
        typeof navigator.share === "function" &&
        navigator.canShare({ files: [file] });

      if (canShareFile) {
        await copyTextWithFallback(caption);
        try {
          await navigator.share({
            files: [file],
            title,
            text: caption,
          });
          return;
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") return;
          // Si falló el share nativo, cae al fallback de descarga
        }
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      const copiedCaption = await copyTextWithFallback(caption);
      showFeedback(
        "success",
        copiedCaption ? copy.igSuccessWithCaption : copy.igSuccessNoCaption
      );
    } catch {
      showFeedback("error", copy.igError);
    } finally {
      setIgLoading(false);
    }
  }

  async function handleCopy() {
    const cleanUrl = getCleanUrl();
    if (!cleanUrl) return;
    const ok = await copyTextWithFallback(cleanUrl);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2500);
  }

  const outlineShareClass =
    "gap-1.5 rounded-lg border-[var(--club-border)] bg-[var(--club-surface-alt)] text-[var(--club-fg)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--club-surface)] hover:text-[var(--club-fg)]";

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handleWhatsApp}
          aria-label={copy.waAria}
          className="gap-1.5 rounded-lg font-semibold transition-transform duration-200 hover:-translate-y-0.5"
          style={{
            backgroundColor: "var(--club-primary)",
            color: "var(--club-primary-fg)",
          }}
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          WhatsApp
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleFacebook}
          aria-label={copy.fbAria}
          className={outlineShareClass}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
          Facebook
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={igLoading}
          onClick={handleInstagram}
          aria-label={copy.igAria}
          className={outlineShareClass}
        >
          {igLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          )}
          {igLoading ? copy.igGenerating : copy.igLabel}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          aria-label={copy.copyAria}
          className={outlineShareClass}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              {copy.copiedLink}
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.copyLink}
            </>
          )}
        </Button>
      </div>

      {feedback && (
        <p
          role={feedback.kind === "error" ? "alert" : "status"}
          className={
            feedback.kind === "error"
              ? "text-xs font-medium text-red-500"
              : "text-xs font-medium text-emerald-500"
          }
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
