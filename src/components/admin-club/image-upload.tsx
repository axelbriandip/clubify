"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import { createClient } from "@/lib/supabase/client";
import { compressImageForUpload } from "@/lib/client-image-compression";
import {
  CLUB_ASSETS_BUCKET,
  buildAssetPath,
  getImageValidationMessage,
  removeManagedAssets,
  validateFinalAssetSize,
  validateRawImageInput,
  type AssetModule,
} from "@/lib/storage";
import { cn } from "@/lib/utils";

const UPLOAD_EXTRA: Record<
  AppLocale,
  {
    uploadError: string;
    uploadSuccess: string;
    genericError: string;
    optimizingLabel: string;
    uploadingLabel: string;
    previewAlt: string;
    emptyLabel: string;
    dropHint: string;
  }
> = {
  "es-AR": {
    uploadError: "No se pudo subir la imagen. Intentá de nuevo.",
    uploadSuccess: "Imagen subida. Guardá los cambios para aplicarla.",
    genericError: "Ocurrió un error al subir la imagen.",
    optimizingLabel: "Optimizando imagen…",
    uploadingLabel: "Subiendo imagen…",
    previewAlt: "Vista previa",
    emptyLabel: "Sin imagen cargada",
    dropHint: "Arrastrá y soltá una imagen acá o usá el botón",
  },
  "es-ES": {
    uploadError: "No se pudo subir la imagen. Inténtalo de nuevo.",
    uploadSuccess: "Imagen subida. Guarda los cambios para aplicarla.",
    genericError: "Ocurrió un error al subir la imagen.",
    optimizingLabel: "Optimizando imagen…",
    uploadingLabel: "Subiendo imagen…",
    previewAlt: "Vista previa",
    emptyLabel: "Sin imagen cargada",
    dropHint: "Arrastra y suelta una imagen aquí o usa el botón",
  },
  en: {
    uploadError: "Could not upload image. Please try again.",
    uploadSuccess: "Image uploaded. Save changes to apply it.",
    genericError: "An error occurred while uploading the image.",
    optimizingLabel: "Optimizing image…",
    uploadingLabel: "Uploading image…",
    previewAlt: "Preview",
    emptyLabel: "No image uploaded",
    dropHint: "Drag and drop an image here or use the button",
  },
};

export type PreviewTone = "neutral" | "dark" | "light";

const TONE_CLASSES: Record<PreviewTone, string> = {
  neutral: "bg-muted/60 border-border",
  dark: "bg-zinc-950 border-zinc-800",
  light: "bg-white dark:bg-zinc-100 border-border dark:border-zinc-300/60",
};

export function ImageUpload({
  clubId,
  module,
  name,
  value,
  defaultValue = null,
  savedUrl,
  onChange,
  onSessionUpload,
  label,
  hint,
  previewTone = "neutral",
  aspect = "square",
  disabled = false,
}: {
  clubId: string;
  module: AssetModule;
  name?: string;
  value?: string | null;
  defaultValue?: string | null;
  /** URL actualmente persistida en DB (evita borrarla como temporal tras guardar sin recargar). */
  savedUrl?: string | null;
  onChange?: (url: string | null) => void;
  /** Notifica cada URL nueva subida en la sesión del form para rollback si se cancela sin guardar. */
  onSessionUpload?: (url: string) => void;
  label?: string;
  hint?: string;
  previewTone?: PreviewTone;
  aspect?: "square" | "wide";
  disabled?: boolean;
}) {
  const inputId = useId();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = UPLOAD_EXTRA[adminLocale];
  const fileRef = useRef<HTMLInputElement>(null);
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<string | null>(defaultValue);
  const [uploadStage, setUploadStage] = useState<
    "idle" | "optimizing" | "uploading"
  >("idle");
  const [dragging, setDragging] = useState(false);
  const uploading = uploadStage !== "idle";

  // URL guardada inicialmente (para nunca borrarla hasta que la Server Action guarde en DB)
  const effectiveSaved = savedUrl !== undefined ? savedUrl : (isControlled ? value ?? null : defaultValue ?? null);
  const savedUrlRef = useRef<string | null>(effectiveSaved);
  const pendingUploadsRef = useRef<Set<string>>(new Set());

  const currentUrl = isControlled ? (value ?? null) : internal;

  useEffect(() => {
    if (savedUrl !== undefined) {
      savedUrlRef.current = savedUrl ?? null;
      if (savedUrl) pendingUploadsRef.current.delete(savedUrl);
    }
  }, [savedUrl]);

  useEffect(() => {
    if (!isControlled) setInternal(defaultValue ?? null);
  }, [defaultValue, isControlled]);

  function commitUrl(next: string | null) {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }

  async function handleFile(file: File | undefined) {
    if (!file || disabled || uploading) return;

    const rawError = validateRawImageInput(file);
    if (rawError) {
      toast.error(getImageValidationMessage(rawError, adminLocale));
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    setUploadStage("optimizing");
    try {
      const { file: optimizedFile } = await compressImageForUpload(file, module);

      const finalError = validateFinalAssetSize(optimizedFile);
      if (finalError) {
        toast.error(getImageValidationMessage(finalError, adminLocale));
        return;
      }

      setUploadStage("uploading");
      const supabase = createClient();
      const path = buildAssetPath(
        clubId,
        module,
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
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(CLUB_ASSETS_BUCKET).getPublicUrl(path);

      // Si había otra subida temporal en esta misma sesión sin guardar en DB, la limpiamos.
      if (
        currentUrl &&
        currentUrl !== savedUrlRef.current &&
        pendingUploadsRef.current.has(currentUrl)
      ) {
        await removeManagedAssets(supabase, [currentUrl], clubId, module);
        pendingUploadsRef.current.delete(currentUrl);
      }

      pendingUploadsRef.current.add(publicUrl);
      onSessionUpload?.(publicUrl);
      commitUrl(publicUrl);
      toast.success(t.uploadSuccess);
    } catch {
      toast.error(t.genericError);
    } finally {
      setUploadStage("idle");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleRemove() {
    if (disabled || uploading || !currentUrl) return;
    if (
      currentUrl !== savedUrlRef.current &&
      pendingUploadsRef.current.has(currentUrl)
    ) {
      const supabase = createClient();
      await removeManagedAssets(supabase, [currentUrl], clubId, module);
      pendingUploadsRef.current.delete(currentUrl);
    }
    commitUrl(null);
  }

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium">
          {label}
        </label>
      )}
      {name && <input type="hidden" name={name} value={currentUrl ?? ""} />}
      <input
        ref={fileRef}
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        disabled={disabled || uploading}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <div
        onDragOver={(e) => {
          if (disabled || uploading) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (disabled || uploading) return;
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void handleFile(dropped);
        }}
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-lg border border-dashed transition-colors",
          TONE_CLASSES[previewTone],
          aspect === "wide" ? "aspect-video w-full" : "h-32 w-full p-3",
          aspect === "wide" && !currentUrl && "p-3",
          dragging && "border-primary bg-primary/10 ring-2 ring-primary/30"
        )}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span>
              {uploadStage === "optimizing"
                ? t.optimizingLabel
                : t.uploadingLabel}
            </span>
          </div>
        ) : currentUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentUrl}
            alt={label ?? t.previewAlt}
            className={cn(
              "max-h-full max-w-full",
              aspect === "wide"
                ? "h-full w-full object-cover"
                : "rounded object-contain"
            )}
          />
        ) : (
          <div
            className={cn(
              "flex flex-col items-center gap-1 text-center text-xs",
              previewTone === "dark"
                ? "text-zinc-400"
                : previewTone === "light"
                  ? "text-zinc-500"
                  : "text-muted-foreground"
            )}
          >
            <ImagePlus className="size-5" />
            <span className="font-medium">{t.emptyLabel}</span>
            <span className="text-[11px] opacity-80">{t.dropHint}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10 sm:min-h-8"
          disabled={disabled || uploading}
          onClick={() => fileRef.current?.click()}
        >
          <Upload />
          {currentUrl ? copy.media.changeBtn : copy.media.uploadBtn}
        </Button>
        {currentUrl && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="min-h-10 text-destructive sm:min-h-8"
            disabled={disabled || uploading}
            onClick={handleRemove}
          >
            <Trash2 />
            {copy.media.removeBtn}
          </Button>
        )}
      </div>

      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
