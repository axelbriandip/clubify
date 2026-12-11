"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImageUpload } from "@/components/admin-club/image-upload";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { updateDefaultNewsCover } from "@/app/admin/club/[clubId]/noticias-actions";
import type { DefaultNewsImageMode } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const COVER_COPY: Record<
  AppLocale,
  {
    title: string;
    desc: string;
    autoTitle: string;
    autoDesc: string;
    customTitle: string;
    customDesc: string;
    uploadLabel: string;
    uploadHint: string;
    previewLabel: string;
    badgeLabel: string;
    savedToast: string;
    modeAutoBadge: string;
    modeCustomBadge: string;
  }
> = {
  "es-AR": {
    title: "Portada por defecto para noticias sin foto",
    desc: "Elegí qué se muestra en las tarjetas, el detalle y al compartir cuando una noticia no tiene fotos cargadas.",
    autoTitle: "Placa institucional automática",
    autoDesc:
      "Genera una portada con los colores y el escudo de tu club más la categoría de la noticia.",
    customTitle: "Imagen por defecto del club",
    customDesc:
      "Usá una placa o foto 16:9 propia (ej. con tu escudo o sponsors) para toda noticia sin fotos.",
    uploadLabel: "Imagen por defecto (16:9)",
    uploadHint: "Recomendado 16:9 (PNG, JPG o WEBP hasta 5 MB).",
    previewLabel: "Vista previa automática",
    badgeLabel: "COMUNICADO OFICIAL",
    savedToast: "Portada por defecto guardada.",
    modeAutoBadge: "Automática",
    modeCustomBadge: "Imagen propia",
  },
  "es-ES": {
    title: "Portada por defecto para noticias sin foto",
    desc: "Elige qué se muestra en las tarjetas, el detalle y al compartir cuando una noticia no tiene fotos.",
    autoTitle: "Placa institucional automática",
    autoDesc:
      "Genera una portada con los colores y el escudo de tu club más la categoría de la noticia.",
    customTitle: "Imagen por defecto del club",
    customDesc:
      "Usa una imagen o foto 16:9 propia para cualquier noticia sin fotos.",
    uploadLabel: "Imagen por defecto (16:9)",
    uploadHint: "Recomendado 16:9 (PNG, JPG o WEBP hasta 5 MB).",
    previewLabel: "Vista previa automática",
    badgeLabel: "COMUNICADO OFICIAL",
    savedToast: "Portada por defecto guardada.",
    modeAutoBadge: "Automática",
    modeCustomBadge: "Imagen propia",
  },
  en: {
    title: "Default cover for articles without photos",
    desc: "Choose what appears on cards, article pages, and social previews when an article has no photos.",
    autoTitle: "Automatic institutional plate",
    autoDesc:
      "Generates a cover using your club's colors, centered crest, and the article category.",
    customTitle: "Custom club default image",
    customDesc:
      "Upload your own 16:9 graphic or photo to display on every article without photos.",
    uploadLabel: "Default cover image (16:9)",
    uploadHint: "Recommended 16:9 (PNG, JPG, or WEBP up to 5 MB).",
    previewLabel: "Automatic preview",
    badgeLabel: "OFFICIAL ANNOUNCEMENT",
    savedToast: "Default cover saved.",
    modeAutoBadge: "Automatic",
    modeCustomBadge: "Custom image",
  },
};

export function DefaultNewsCoverCard({
  clubId,
  clubName,
  primaryColor,
  secondaryColor,
  crestUrl,
  initialMode,
  initialUrl,
}: {
  clubId: string;
  clubName: string;
  primaryColor: string;
  secondaryColor: string | null;
  crestUrl: string | null;
  initialMode: DefaultNewsImageMode;
  initialUrl: string | null;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = COVER_COPY[adminLocale];

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<DefaultNewsImageMode>(initialMode);
  const [customUrl, setCustomUrl] = useState<string | null>(initialUrl);
  const [pending, startTransition] = useTransition();

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const formData = new FormData();
    formData.set("default_news_image_mode", mode);
    if (customUrl) formData.set("default_news_image_url", customUrl);

    startTransition(async () => {
      const res = await updateDefaultNewsCover(clubId, formData);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? t.savedToast);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader
        className="cursor-pointer select-none"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <ImageIcon className="size-4 text-muted-foreground" />
              {t.title}
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                {mode === "CUSTOM" ? t.modeCustomBadge : t.modeAutoBadge}
              </span>
            </CardTitle>
            <CardDescription>{t.desc}</CardDescription>
          </div>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              open && "rotate-180"
            )}
          />
        </div>
      </CardHeader>

      {open && (
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode("AUTO")}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-colors",
                  mode === "AUTO"
                    ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
                    : "border-border hover:bg-muted/40"
                )}
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Sparkles className="size-4 text-primary" />
                  {t.autoTitle}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t.autoDesc}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode("CUSTOM")}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-colors",
                  mode === "CUSTOM"
                    ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
                    : "border-border hover:bg-muted/40"
                )}
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <ImageIcon className="size-4 text-primary" />
                  {t.customTitle}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t.customDesc}
                </span>
              </button>
            </div>

            {mode === "AUTO" ? (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  {t.previewLabel}
                </p>
                <div
                  className="relative flex aspect-video max-w-md flex-col items-center justify-center overflow-hidden rounded-xl border border-border p-6 text-center text-white shadow-xs"
                  style={{
                    background: `radial-gradient(circle at 80% 20%, ${secondaryColor || primaryColor} 0%, ${primaryColor} 55%, #09090b 100%)`,
                  }}
                >
                  {crestUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={crestUrl}
                      alt={clubName}
                      className="mb-3 h-16 w-16 object-contain drop-shadow-md"
                    />
                  ) : (
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-white/15 text-lg font-extrabold">
                      {clubName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-widest uppercase backdrop-blur-xs">
                    {t.badgeLabel}
                  </span>
                </div>
              </div>
            ) : (
              <div className="max-w-md">
                <ImageUpload
                  clubId={clubId}
                  module="news"
                  label={t.uploadLabel}
                  value={customUrl}
                  savedUrl={initialUrl}
                  onChange={setCustomUrl}
                  aspect="wide"
                  hint={t.uploadHint}
                />
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {copy.common.save}
              </Button>
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
