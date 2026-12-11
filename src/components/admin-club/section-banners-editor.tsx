"use client";

import { useRef, useState } from "react";
import {
  Eye,
  ImagePlus,
  Loader2,
  Move,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  SECTION_BANNER_KEYS,
  type SectionBannerKey,
  type SectionBannerSlot,
  type SectionBanners,
} from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import {
  getBannerImageStyle,
  getClubTheme,
  normalizeSectionBanners,
  sanitizeExternalHttpUrl,
} from "@/lib/public-helpers";
import { compressImageForUpload } from "@/lib/client-image-compression";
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

type SlotMeta = {
  key: SectionBannerKey;
  label: string;
  badge?: string;
};

const SLOT_META_BY_LOCALE: Record<AppLocale, SlotMeta[]> = {
  "es-AR": [
    { key: "quienes_somos", label: "Club — Quiénes Somos" },
    { key: "historia", label: "Club — Historia" },
    { key: "contacto", label: "Club — Contacto" },
    { key: "planteles", label: "Planteles (listado)" },
    { key: "plantel_detalle", label: "Planteles — Ficha", badge: "CLUB+" },
    { key: "noticias", label: "Noticias" },
    { key: "socios", label: "Socios (página y Home)" },
  ],
  "es-ES": [
    { key: "quienes_somos", label: "Club — Quiénes Somos" },
    { key: "historia", label: "Club — Historia" },
    { key: "contacto", label: "Club — Contacto" },
    { key: "planteles", label: "Plantillas (listado)" },
    { key: "plantel_detalle", label: "Plantillas — Ficha", badge: "CLUB+" },
    { key: "noticias", label: "Noticias" },
    { key: "socios", label: "Socios (página e Inicio)" },
  ],
  en: [
    { key: "quienes_somos", label: "Club — About Us" },
    { key: "historia", label: "Club — History" },
    { key: "contacto", label: "Club — Contact" },
    { key: "planteles", label: "Squads (directory)" },
    { key: "plantel_detalle", label: "Squads — Profile", badge: "CLUB+" },
    { key: "noticias", label: "News" },
    { key: "socios", label: "Members (page & Home)" },
  ],
};

const BANNERS_EXTRA: Record<
  AppLocale,
  {
    uploadError: string;
    uploadSuccess: string;
    genericError: string;
    cardTitle: string;
    cardDescPrefix: string;
    cardDescFallback: string;
    dragHint: string;
    inheritingHint: string;
    fallbackHint: string;
    institutionalBgHint: string;
    duotoneOn: string;
    duotoneOff: string;
    uploadBannerBtn: string;
    optimizingLabel: string;
    uploadingLabel: string;
    previewAltPrefix: string;
    noBannerInSlot: string;
    dropFileHint: string;
    resetBtn: string;
  }
> = {
  "es-AR": {
    uploadError: "No se pudo subir la imagen. Intentá de nuevo.",
    uploadSuccess: "Portada cargada. Guardá los ajustes para aplicarla.",
    genericError: "Ocurrió un error al subir la imagen.",
    cardTitle: "Portadas de secciones internas",
    cardDescPrefix:
      "Configurá una imagen independiente y su encuadre para cada sección del sitio público. Si una sección no tiene foto propia, usará el fondo institucional del club",
    cardDescFallback: "o la portada general",
    dragHint: "Arrastrá la imagen o ajustá los controles para encuadrar.",
    inheritingHint:
      "Sin foto propia — heredando la portada de Planteles (listado).",
    fallbackHint: "Sin foto propia — usando portada general de respaldo.",
    institutionalBgHint:
      "Sin foto propia — usando fondo institucional del club.",
    duotoneOn: "Duotono: Sí",
    duotoneOff: "Duotono: No",
    uploadBannerBtn: "Subir portada",
    optimizingLabel: "Optimizando…",
    uploadingLabel: "Subiendo…",
    previewAltPrefix: "Vista previa",
    noBannerInSlot: "Sin portada cargada en esta sección",
    dropFileHint: "Arrastrá y soltá una imagen acá o usá el botón Subir portada",
    resetBtn: "Centrar / Restablecer",
  },
  "es-ES": {
    uploadError: "No se pudo subir la imagen. Inténtalo de nuevo.",
    uploadSuccess: "Portada cargada. Guarda los ajustes para aplicarla.",
    genericError: "Ocurrió un error al subir la imagen.",
    cardTitle: "Portadas de secciones internas",
    cardDescPrefix:
      "Configura una imagen independiente y su encuadre para cada sección del sitio público. Si una sección no tiene foto propia, usará el fondo institucional del club",
    cardDescFallback: "o la portada general",
    dragHint: "Arrastra la imagen o ajusta los controles para encuadrar.",
    inheritingHint:
      "Sin foto propia — heredando la portada de Plantillas (listado).",
    fallbackHint: "Sin foto propia — usando portada general de respaldo.",
    institutionalBgHint:
      "Sin foto propia — usando fondo institucional del club.",
    duotoneOn: "Duotono: Sí",
    duotoneOff: "Duotono: No",
    uploadBannerBtn: "Subir portada",
    optimizingLabel: "Optimizando…",
    uploadingLabel: "Subiendo…",
    previewAltPrefix: "Vista previa",
    noBannerInSlot: "Sin portada cargada en esta sección",
    dropFileHint: "Arrastra y suelta una imagen aquí o usa el botón Subir portada",
    resetBtn: "Centrar / Restablecer",
  },
  en: {
    uploadError: "Could not upload image. Please try again.",
    uploadSuccess: "Banner uploaded. Save settings to apply it.",
    genericError: "An error occurred while uploading the image.",
    cardTitle: "Internal section banners",
    cardDescPrefix:
      "Configure an independent image and framing for each public site section. If a section has no custom photo, it will use the club's institutional background",
    cardDescFallback: "or the general banner",
    dragHint: "Drag the image or adjust the controls to frame it.",
    inheritingHint:
      "No custom photo — inheriting the Squads (directory) banner.",
    fallbackHint: "No custom photo — using general fallback banner.",
    institutionalBgHint:
      "No custom photo — using club institutional background.",
    duotoneOn: "Duotone: On",
    duotoneOff: "Duotone: Off",
    uploadBannerBtn: "Upload banner",
    optimizingLabel: "Optimizing…",
    uploadingLabel: "Uploading…",
    previewAltPrefix: "Preview",
    noBannerInSlot: "No banner uploaded for this section",
    dropFileHint: "Drag and drop an image here or use the Upload banner button",
    resetBtn: "Center / Reset",
  },
};

type SectionBannersEditorProps = {
  clubId: string;
  initialBanners: SectionBanners | null | undefined;
  fallbackBannerUrl: string | null;
  primaryColor: string;
  headerAction?: React.ReactNode;
};

export function SectionBannersEditor({
  clubId,
  initialBanners,
  fallbackBannerUrl,
  primaryColor,
  headerAction,
}: SectionBannersEditorProps) {
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = BANNERS_EXTRA[adminLocale];
  const slotMeta = SLOT_META_BY_LOCALE[adminLocale];
  const [banners, setBanners] = useState<SectionBanners>(() =>
    normalizeSectionBanners(initialBanners)
  );
  const [activeKey, setActiveKey] =
    useState<SectionBannerKey>("quienes_somos");
  const [showDuotone, setShowDuotone] = useState(true);
  const [uploadStage, setUploadStage] = useState<
    "idle" | "optimizing" | "uploading"
  >("idle");
  const [fileDragging, setFileDragging] = useState(false);
  const uploading = uploadStage !== "idle";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    width: number;
    height: number;
  } | null>(null);

  const pendingUrlsRef = useRef<Set<string>>(new Set());
  const savedUrls = new Set<string>(
    Object.values(normalizeSectionBanners(initialBanners)).map((s) => s.url)
  );
  const safeFallback = sanitizeExternalHttpUrl(fallbackBannerUrl);
  if (safeFallback) savedUrls.add(safeFallback);

  const activeSlot = banners[activeKey] ?? null;
  const previewBanner: SectionBannerSlot | null =
    activeSlot ??
    (activeKey === "plantel_detalle" && banners.planteles
      ? banners.planteles
      : null) ??
    (safeFallback ? { url: safeFallback, x: 50, y: 50, zoom: 1 } : null);

  const theme = getClubTheme(primaryColor, null);

  function updateActiveSlot(patch: Partial<SectionBannerSlot>) {
    setBanners((prev) => {
      const current = prev[activeKey];
      if (!current) return prev;
      return {
        ...prev,
        [activeKey]: {
          ...current,
          ...patch,
        },
      };
    });
  }

  function isUrlStillReferenced(url: string, nextBanners: SectionBanners): boolean {
    if (safeFallback === url) return true;
    return SECTION_BANNER_KEYS.some((k) => nextBanners[k]?.url === url);
  }

  async function handleFileChange(file: File | undefined) {
    if (!file || uploading) return;
    const rawError = validateRawImageInput(file);
    if (rawError) {
      toast.error(getImageValidationMessage(rawError, adminLocale));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const targetKey = activeKey;
    const prevUrl = banners[targetKey]?.url ?? null;

    setUploadStage("optimizing");
    try {
      const { file: optimizedFile } = await compressImageForUpload(
        file,
        "banners"
      );

      const finalError = validateFinalAssetSize(optimizedFile);
      if (finalError) {
        toast.error(getImageValidationMessage(finalError, adminLocale));
        return;
      }

      setUploadStage("uploading");
      const supabase = createClient();
      const path = buildAssetPath(
        clubId,
        "banners",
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

      const nextBanners: SectionBanners = {
        ...banners,
        [targetKey]: {
          url: publicUrl,
          x: 50,
          y: 50,
          zoom: 1,
        },
      };

      // Si había una subida temporal en este slot sin guardar en DB ni usada en otro slot, limpiarla
      if (
        prevUrl &&
        !savedUrls.has(prevUrl) &&
        pendingUrlsRef.current.has(prevUrl) &&
        !isUrlStillReferenced(prevUrl, nextBanners)
      ) {
        await removeManagedAssets(supabase, [prevUrl], clubId, "banners");
        pendingUrlsRef.current.delete(prevUrl);
      }

      pendingUrlsRef.current.add(publicUrl);
      setBanners(nextBanners);
      toast.success(t.uploadSuccess);
    } catch {
      toast.error(t.genericError);
    } finally {
      setUploadStage("idle");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleRemoveSlot() {
    if (!activeSlot || uploading) return;
    const removedUrl = activeSlot.url;
    const nextBanners: SectionBanners = { ...banners };
    delete nextBanners[activeKey];

    if (
      !savedUrls.has(removedUrl) &&
      pendingUrlsRef.current.has(removedUrl) &&
      !isUrlStillReferenced(removedUrl, nextBanners)
    ) {
      const supabase = createClient();
      await removeManagedAssets(supabase, [removedUrl], clubId, "banners");
      pendingUrlsRef.current.delete(removedUrl);
    }

    setBanners(nextBanners);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!activeSlot) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: activeSlot.x,
      originY: activeSlot.y,
      width: rect.width || 1,
      height: rect.height || 1,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current || !activeSlot) return;
    const { startX, startY, originX, originY, width, height } = dragRef.current;
    const dx = ((e.clientX - startX) / width) * 100;
    const dy = ((e.clientY - startY) / height) * 100;
    const nextX = Math.max(0, Math.min(100, Math.round(originX - dx)));
    const nextY = Math.max(0, Math.min(100, Math.round(originY - dy)));
    updateActiveSlot({ x: nextX, y: nextY });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
  }

  const activeMeta = slotMeta.find((s) => s.key === activeKey)!;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>{t.cardTitle}</CardTitle>
          <CardDescription>
            {t.cardDescPrefix}
            {safeFallback ? ` ${t.cardDescFallback}` : ""}.
          </CardDescription>
        </div>
        {headerAction}
      </CardHeader>
      <CardContent className="space-y-5">
        <input
          type="hidden"
          name="section_banners_json"
          value={JSON.stringify(banners)}
        />
        <input
          type="hidden"
          name="section_banner_url"
          value={fallbackBannerUrl ?? ""}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={uploading}
          onChange={(e) => handleFileChange(e.target.files?.[0])}
        />

        {/* Selector compacto de 7 secciones */}
        <div className="flex flex-wrap gap-1.5">
          {slotMeta.map((slot) => {
            const isSelected = slot.key === activeKey;
            const hasOwn = Boolean(banners[slot.key]?.url);
            return (
              <button
                key={slot.key}
                type="button"
                disabled={uploading}
                onClick={() => setActiveKey(slot.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-60",
                  isSelected
                    ? "font-semibold shadow-2xs"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                style={
                  isSelected
                    ? {
                        backgroundColor: "var(--admin-club-btn-bg)",
                        color: "var(--admin-club-btn-fg)",
                        borderColor: "var(--admin-club-btn-bg)",
                      }
                    : undefined
                }
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    hasOwn ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600"
                  )}
                  aria-hidden="true"
                />
                <span>{slot.label}</span>
                {slot.badge && (
                  <span
                    className={cn(
                      "rounded px-1 py-0 text-[10px] font-bold uppercase",
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {slot.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Editor panorámico para el slot activo */}
        <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">{activeMeta.label}</p>
              <p className="text-xs text-muted-foreground">
                {activeSlot
                  ? t.dragHint
                  : activeKey === "plantel_detalle" && banners.planteles
                    ? t.inheritingHint
                    : safeFallback
                      ? t.fallbackHint
                      : t.institutionalBgHint}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {previewBanner && (
                <Button
                  type="button"
                  variant={showDuotone ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setShowDuotone((v) => !v)}
                  className="gap-1.5"
                >
                  <Eye className="size-3.5" />
                  {showDuotone ? t.duotoneOn : t.duotoneOff}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="gap-1.5"
              >
                {uploading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Upload className="size-3.5" />
                )}
                {uploadStage === "optimizing"
                  ? t.optimizingLabel
                  : uploadStage === "uploading"
                    ? t.uploadingLabel
                    : activeSlot
                      ? copy.media.changeBtn
                      : t.uploadBannerBtn}
              </Button>
              {activeSlot && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={uploading}
                  onClick={handleRemoveSlot}
                  className="gap-1 text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  {copy.media.removeBtn}
                </Button>
              )}
            </div>
          </div>

          {/* Marco panorámico real de PublicPageHeader (pan & zoom + Drag & Drop) */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDragOver={(e) => {
              if (uploading) return;
              if (e.dataTransfer?.types?.includes("Files")) {
                e.preventDefault();
                setFileDragging(true);
              }
            }}
            onDragLeave={() => setFileDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setFileDragging(false);
              if (uploading) return;
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) void handleFileChange(dropped);
            }}
            className={cn(
              "relative h-48 sm:h-56 w-full overflow-hidden rounded-xl border border-slate-800 select-none transition-all",
              activeSlot
                ? "cursor-grab active:cursor-grabbing touch-none"
                : "cursor-default",
              fileDragging && "ring-2 ring-primary ring-offset-2 border-primary"
            )}
            style={{ backgroundColor: theme.surfaceDark }}
          >
            {previewBanner ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewBanner.url}
                  alt={`${t.previewAltPrefix} ${activeMeta.label}`}
                  draggable={false}
                  className={cn(
                    "h-full w-full object-cover",
                    showDuotone && "grayscale contrast-110 brightness-95"
                  )}
                  style={getBannerImageStyle(previewBanner)}
                />

                {showDuotone && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-0 mix-blend-multiply opacity-85"
                      style={{ backgroundColor: theme.duotoneTint }}
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background: `linear-gradient(100deg, ${theme.surfaceDark}E6 0%, ${theme.surfaceDark}80 48%, transparent 100%)`,
                      }}
                    />
                  </>
                )}

                {/* Overlay simulado de PublicPageHeader */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-center px-5 sm:px-8">
                  <span className="text-[10px] font-semibold tracking-wider text-white/75 uppercase">
                    Inicio / {activeMeta.label}
                  </span>
                  <p className="mt-1 text-lg font-extrabold tracking-tight text-white drop-shadow-xs sm:text-2xl">
                    {activeMeta.label}
                  </p>
                </div>

                <div className="pointer-events-none absolute right-3 bottom-2.5 flex items-center gap-2 rounded-md bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                  {activeSlot && <Move className="size-3" />}
                  <span>
                    X: {previewBanner.x}% · Y: {previewBanner.y}% · Zoom:{" "}
                    {Math.round(previewBanner.zoom * 100)}%
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-xs text-slate-300">
                <ImagePlus className="size-6 text-slate-400" />
                <span className="font-medium">{t.noBannerInSlot}</span>
                <span className="text-[11px] text-slate-400">{t.dropFileHint}</span>
              </div>
            )}

            {fileDragging && (
              <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/65 text-sm font-semibold text-white backdrop-blur-[2px]">
                <Upload className="size-6" />
                <span>{t.dropFileHint}</span>
              </div>
            )}
          </div>

          {/* Sliders de encuadre (solo cuando tiene foto propia) */}
          {activeSlot && (
            <div className="grid gap-4 border-t pt-3 sm:grid-cols-4 sm:items-end">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="banner-zoom">Zoom</Label>
                  <span className="font-mono text-muted-foreground">
                    {Math.round(activeSlot.zoom * 100)}%
                  </span>
                </div>
                <input
                  id="banner-zoom"
                  type="range"
                  min={1}
                  max={2}
                  step={0.05}
                  value={activeSlot.zoom}
                  onChange={(e) =>
                    updateActiveSlot({ zoom: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--admin-club-accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="banner-x">Horizontal (X)</Label>
                  <span className="font-mono text-muted-foreground">
                    {activeSlot.x}%
                  </span>
                </div>
                <input
                  id="banner-x"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={activeSlot.x}
                  onChange={(e) =>
                    updateActiveSlot({ x: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--admin-club-accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="banner-y">Vertical (Y)</Label>
                  <span className="font-mono text-muted-foreground">
                    {activeSlot.y}%
                  </span>
                </div>
                <input
                  id="banner-y"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={activeSlot.y}
                  onChange={(e) =>
                    updateActiveSlot({ y: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--admin-club-accent)]"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => updateActiveSlot({ x: 50, y: 50, zoom: 1 })}
                className="gap-1.5"
              >
                <RotateCcw className="size-3.5" />
                {t.resetBtn}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
