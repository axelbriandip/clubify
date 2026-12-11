"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { compressImageForUpload } from "@/lib/client-image-compression";
import type { AppLocale } from "@/lib/i18n/types";
import {
  CLUB_ASSETS_BUCKET,
  buildAssetPath,
  getImageValidationMessage,
  removeManagedAssets,
  validateFinalAssetSize,
  validateRawImageInput,
} from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const GALLERY_EXTRA: Record<
  AppLocale,
  {
    label: string;
    dropHint: string;
    uploadBtn: string;
    optimizing: string;
    uploading: string;
    coverBadge: string;
    setCover: string;
    moveLeft: string;
    moveRight: string;
    remove: string;
    limitReached: (max: number) => string;
    overLimitNotice: (count: number, max: number) => string;
    truncatedNotice: (added: number, max: number) => string;
    uploadError: string;
  }
> = {
  "es-AR": {
    label: "Galería de fotos (16:9)",
    dropHint: "Arrastrá y soltá una o varias fotos acá, o elegilas desde tu dispositivo.",
    uploadBtn: "Agregar fotos",
    optimizing: "Optimizando fotos…",
    uploading: "Subiendo fotos…",
    coverBadge: "Portada #1",
    setCover: "Hacer portada",
    moveLeft: "Mover antes",
    moveRight: "Mover después",
    remove: "Quitar",
    limitReached: (max) => `Alcanzaste el máximo de ${max} fotos por noticia.`,
    overLimitNotice: (count, max) =>
      `Esta noticia tiene ${count} fotos y tu plan actual permite ${max}. Podés reordenar o quitar fotos, pero no sumar nuevas.`,
    truncatedNotice: (added, max) =>
      `Se subieron ${added} fotos hasta alcanzar el límite de ${max} de tu plan.`,
    uploadError: "No se pudo subir una o más fotos.",
  },
  "es-ES": {
    label: "Galería de fotos (16:9)",
    dropHint: "Arrastra y suelta una o varias fotos aquí, o selecciónalas desde tu dispositivo.",
    uploadBtn: "Añadir fotos",
    optimizing: "Optimizando fotos…",
    uploading: "Subiendo fotos…",
    coverBadge: "Portada #1",
    setCover: "Usar de portada",
    moveLeft: "Mover antes",
    moveRight: "Mover después",
    remove: "Quitar",
    limitReached: (max) => `Has alcanzado el máximo de ${max} fotos por noticia.`,
    overLimitNotice: (count, max) =>
      `Esta noticia tiene ${count} fotos y tu plan actual permite ${max}. Puedes reordenar o quitar fotos, pero no añadir nuevas.`,
    truncatedNotice: (added, max) =>
      `Se subieron ${added} fotos hasta alcanzar el límite de ${max} de tu plan.`,
    uploadError: "No se pudo subir una o más fotos.",
  },
  en: {
    label: "Photo gallery (16:9)",
    dropHint: "Drag and drop one or multiple photos here, or pick from your device.",
    uploadBtn: "Add photos",
    optimizing: "Optimizing photos…",
    uploading: "Uploading photos…",
    coverBadge: "Cover #1",
    setCover: "Make cover",
    moveLeft: "Move earlier",
    moveRight: "Move later",
    remove: "Remove",
    limitReached: (max) => `Maximum of ${max} photos per article reached.`,
    overLimitNotice: (count, max) =>
      `This article has ${count} photos and your current plan allows ${max}. You can reorder or remove photos, but not add new ones.`,
    truncatedNotice: (added, max) =>
      `Uploaded ${added} photos up to your plan limit of ${max}.`,
    uploadError: "Could not upload one or more photos.",
  },
};

export function NewsGalleryUpload({
  clubId,
  images,
  savedImages,
  maxPhotos,
  onChange,
  onSessionUpload,
}: {
  clubId: string;
  images: string[];
  savedImages: string[];
  maxPhotos: number;
  onChange: (next: string[]) => void;
  onSessionUpload: (url: string) => void;
}) {
  const adminLocale = useAdminClubLocale();
  const t = GALLERY_EXTRA[adminLocale];
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [stage, setStage] = useState<"idle" | "optimizing" | "uploading">("idle");
  const busy = stage !== "idle";

  const savedSet = new Set(savedImages);
  const atOrOverLimit = images.length >= maxPhotos;
  const overLimit = images.length > maxPhotos;

  async function handleFiles(fileList: FileList | File[] | null | undefined) {
    if (!fileList || fileList.length === 0 || busy) return;

    const remaining = maxPhotos - images.length;
    if (remaining <= 0) {
      toast.error(t.limitReached(maxPhotos));
      return;
    }

    const incoming = Array.from(fileList);
    const toProcess = incoming.slice(0, remaining);
    const wasTruncated = incoming.length > remaining;

    const supabase = createClient();
    const uploaded: string[] = [];

    try {
      for (const file of toProcess) {
        const rawErr = validateRawImageInput(file);
        if (rawErr) {
          toast.error(getImageValidationMessage(rawErr, adminLocale));
          continue;
        }

        setStage("optimizing");
        const { file: optimizedFile } = await compressImageForUpload(file, "news");
        const finalErr = validateFinalAssetSize(optimizedFile);
        if (finalErr) {
          toast.error(getImageValidationMessage(finalErr, adminLocale));
          continue;
        }

        setStage("uploading");
        const path = buildAssetPath(
          clubId,
          "news",
          optimizedFile.name,
          optimizedFile.type
        );
        const { error: uploadError } = await supabase.storage
          .from(CLUB_ASSETS_BUCKET)
          .upload(path, optimizedFile, {
            contentType: optimizedFile.type,
            upsert: false,
          });
        if (uploadError) {
          toast.error(uploadError.message || t.uploadError);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from(CLUB_ASSETS_BUCKET).getPublicUrl(path);
        uploaded.push(publicUrl);
        onSessionUpload(publicUrl);
      }

      if (uploaded.length > 0) {
        onChange([...images, ...uploaded]);
        if (wasTruncated) {
          toast.info(t.truncatedNotice(uploaded.length, maxPhotos));
        }
      }
    } catch {
      toast.error(t.uploadError);
    } finally {
      setStage("idle");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleRemove(idx: number) {
    const url = images[idx];
    if (!url || busy) return;
    if (!savedSet.has(url)) {
      await removeManagedAssets(createClient(), [url], clubId, "news");
    }
    onChange(images.filter((_, i) => i !== idx));
  }

  function move(idx: number, delta: -1 | 1) {
    const target = idx + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  function makeCover(idx: number) {
    if (idx <= 0 || idx >= images.length) return;
    const next = [...images];
    const [item] = next.splice(idx, 1);
    next.unshift(item);
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">{t.label}</span>
        <Badge variant={overLimit ? "destructive" : "secondary"}>
          {images.length} / {maxPhotos}
        </Badge>
      </div>

      {overLimit && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          {t.overLimitNotice(images.length, maxPhotos)}
        </p>
      )}

      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        disabled={busy || atOrOverLimit}
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {/* Área Drag & Drop 16:9 (o dropzone compacto cuando ya hay fotos) */}
      <div
        onDragOver={(e) => {
          if (busy || atOrOverLimit) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (busy || atOrOverLimit) return;
          void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center transition-colors dark:border-zinc-700/70 dark:bg-zinc-900/60",
          images.length === 0 && "aspect-video",
          dragging && "border-primary bg-primary/10 ring-2 ring-primary/30",
          atOrOverLimit && "opacity-65"
        )}
      >
        {busy ? (
          <div className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span>{stage === "optimizing" ? t.optimizing : t.uploading}</span>
          </div>
        ) : (
          <>
            <ImagePlus className="size-5 text-muted-foreground" />
            <p className="max-w-sm text-xs text-muted-foreground">{t.dropHint}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={atOrOverLimit}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="size-3.5" />
              {t.uploadBtn}
            </Button>
          </>
        )}
      </div>

      {/* Grilla de fotos cargadas */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={cn(
                "overflow-hidden rounded-xl border bg-background",
                idx === 0 ? "border-primary ring-1 ring-primary/30" : "border-border"
              )}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Foto ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                {idx === 0 ? (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground shadow-xs">
                    <Star className="size-3 fill-current" />
                    {t.coverBadge}
                  </span>
                ) : (
                  <span className="absolute top-2 left-2 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                    #{idx + 1}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={idx === 0 || busy}
                    onClick={() => move(idx, -1)}
                    title={t.moveLeft}
                    aria-label={t.moveLeft}
                  >
                    <ArrowLeft className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={idx === images.length - 1 || busy}
                    onClick={() => move(idx, 1)}
                    title={t.moveRight}
                    aria-label={t.moveRight}
                  >
                    <ArrowRight className="size-3.5" />
                  </Button>
                  {idx > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={busy}
                      onClick={() => makeCover(idx)}
                      className="text-[11px]"
                    >
                      {t.setCover}
                    </Button>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive"
                  disabled={busy}
                  onClick={() => void handleRemove(idx)}
                  title={t.remove}
                  aria-label={t.remove}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
