"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/admin-club/image-upload";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  createHeroSlide,
  deleteHeroSlide,
  moveHeroSlide,
  updateHeroSlide,
} from "@/app/admin/club/[clubId]/actions";
import type { HeroSlide } from "@/lib/clubs";
import { getBannerImageStyle } from "@/lib/public-helpers";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import {
  EXTERNAL_URL_OPTION,
  PUBLIC_ROUTES,
  formatButtonUrlLabel,
  resolveButtonUrlSelection,
} from "@/lib/public-routes";
import { createClient } from "@/lib/supabase/client";
import { removeManagedAssets } from "@/lib/storage";

const MIN_SLIDES = 3;
const MAX_SLIDES = 5;

const HERO_EXTRA: Record<
  AppLocale,
  {
    slideSaved: string;
    slideDeleted: string;
    dialogDesc: string;
    step1: string;
    panoramicLabel: string;
    imageHint: string;
    step2: string;
    titlePlaceholder: string;
    textPlaceholder: string;
    step3: string;
    btnTextPlaceholder: string;
    noLink: string;
    customExternal: string;
    externalUrlLabel: string;
    carouselTitle: string;
    carouselDesc: (min: number, max: number) => string;
    minLockNote: (min: number) => string;
    missingOne: string;
    missingMany: (n: number) => string;
    missingHint: string;
    emptyTitle: string;
    emptyDesc: string;
    addFirstBtn: string;
    noImage: string;
    untitledSlide: string;
    defaultButtonLabel: string;
    moveUp: string;
    moveDown: string;
    minRequiredTitle: string;
    deleteTitle: string;
    deleteConfirmPrefix: string;
    deleteConfirmSuffix: string;
    thisSlide: string;
    framingTitle: string;
    framingDragHint: string;
    framingReset: string;
    zoomLabel: string;
    horizontalLabel: string;
    verticalLabel: string;
  }
> = {
  "es-AR": {
    slideSaved: "Slide guardado.",
    slideDeleted: "Slide eliminado.",
    dialogDesc:
      "Recomendamos imágenes horizontales (formato 16:9) de buena calidad.",
    step1: "1. Imagen de fondo",
    panoramicLabel: "Foto panorámica (16:9)",
    imageHint: "PNG, JPG o WEBP hasta 5 MB.",
    step2: "2. Textos del slide",
    titlePlaceholder: "Ej: Bienvenidos al Club",
    textPlaceholder: "Descripción breve sobre la imagen…",
    step3: "3. Botón de acción (opcional)",
    btnTextPlaceholder: "Ej: Asociate hoy",
    noLink: "Sin enlace",
    customExternal: "Enlace externo personalizado (https://…)",
    externalUrlLabel: "URL externa *",
    carouselTitle: "Carrusel principal (Hero)",
    carouselDesc: (min, max) =>
      `Debe tener entre ${min} y ${max} slides ordenados.`,
    minLockNote: (min) =>
      `Cuando hay ${min} o menos no podés eliminar, pero podés editarlos o reemplazarlos.`,
    missingOne: "Te falta 1 slide para llegar al mínimo de 3.",
    missingMany: (n) => `Te faltan ${n} slides para llegar al mínimo de 3.`,
    missingHint:
      "Agregá diapositivas con imagen y texto para completar la portada de inicio.",
    emptyTitle: "Todavía no cargaste slides",
    emptyDesc:
      "Agregá entre 3 y 5 imágenes panorámicas para armar el carrusel principal de tu portada.",
    addFirstBtn: "Agregar primer slide",
    noImage: "Sin imagen",
    untitledSlide: "Slide sin título",
    defaultButtonLabel: "Botón",
    moveUp: "Subir",
    moveDown: "Bajar",
    minRequiredTitle: "Mínimo 3 slides obligatorios",
    deleteTitle: "¿Eliminar este slide?",
    deleteConfirmPrefix: "Se borrará",
    deleteConfirmSuffix: "del carrusel principal.",
    thisSlide: "este slide",
    framingTitle: "Encuadre y zoom de la imagen",
    framingDragHint: "Arrastrá la imagen o usá los controles para encuadrarla.",
    framingReset: "Centrar / Restablecer",
    zoomLabel: "Zoom",
    horizontalLabel: "Horizontal X",
    verticalLabel: "Vertical Y",
  },
  "es-ES": {
    slideSaved: "Slide guardado.",
    slideDeleted: "Slide eliminado.",
    dialogDesc:
      "Recomendamos imágenes horizontales (formato 16:9) de buena calidad.",
    step1: "1. Imagen de fondo",
    panoramicLabel: "Foto panorámica (16:9)",
    imageHint: "PNG, JPG o WEBP hasta 5 MB.",
    step2: "2. Textos del slide",
    titlePlaceholder: "Ej: Bienvenidos al Club",
    textPlaceholder: "Descripción breve sobre la imagen…",
    step3: "3. Botón de acción (opcional)",
    btnTextPlaceholder: "Ej: Hazte socio hoy",
    noLink: "Sin enlace",
    customExternal: "Enlace externo personalizado (https://…)",
    externalUrlLabel: "URL externa *",
    carouselTitle: "Carrusel principal (Hero)",
    carouselDesc: (min, max) =>
      `Debe tener entre ${min} y ${max} slides ordenados.`,
    minLockNote: (min) =>
      `Cuando hay ${min} o menos no puedes eliminar, pero puedes editarlos o reemplazarlos.`,
    missingOne: "Te falta 1 slide para llegar al mínimo de 3.",
    missingMany: (n) => `Te faltan ${n} slides para llegar al mínimo de 3.`,
    missingHint:
      "Añade diapositivas con imagen y texto para completar la portada de inicio.",
    emptyTitle: "Todavía no has añadido slides",
    emptyDesc:
      "Añade entre 3 y 5 imágenes panorámicas para crear el carrusel principal de tu portada.",
    addFirstBtn: "Añadir primer slide",
    noImage: "Sin imagen",
    untitledSlide: "Slide sin título",
    defaultButtonLabel: "Botón",
    moveUp: "Subir",
    moveDown: "Bajar",
    minRequiredTitle: "Mínimo 3 slides obligatorios",
    deleteTitle: "¿Eliminar este slide?",
    deleteConfirmPrefix: "Se borrará",
    deleteConfirmSuffix: "del carrusel principal.",
    thisSlide: "este slide",
    framingTitle: "Encuadre y zoom de la imagen",
    framingDragHint: "Arrastra la imagen o usa los controles para encuadrarla.",
    framingReset: "Centrar / Restablecer",
    zoomLabel: "Zoom",
    horizontalLabel: "Horizontal X",
    verticalLabel: "Vertical Y",
  },
  en: {
    slideSaved: "Slide saved.",
    slideDeleted: "Slide deleted.",
    dialogDesc: "We recommend high-quality landscape (16:9) images.",
    step1: "1. Background image",
    panoramicLabel: "Panoramic photo (16:9)",
    imageHint: "PNG, JPG, or WEBP up to 5 MB.",
    step2: "2. Slide text",
    titlePlaceholder: "e.g. Welcome to our Club",
    textPlaceholder: "Short description over the image…",
    step3: "3. Action button (optional)",
    btnTextPlaceholder: "e.g. Join today",
    noLink: "No link",
    customExternal: "Custom external link (https://…)",
    externalUrlLabel: "External URL *",
    carouselTitle: "Main carousel (Hero)",
    carouselDesc: (min, max) => `Must have between ${min} and ${max} ordered slides.`,
    minLockNote: (min) =>
      `With ${min} or fewer slides you cannot delete, but you can edit or replace them.`,
    missingOne: "You need 1 more slide to reach the minimum of 3.",
    missingMany: (n) => `You need ${n} more slides to reach the minimum of 3.`,
    missingHint:
      "Add slides with an image and text to complete the home hero.",
    emptyTitle: "No slides added yet",
    emptyDesc:
      "Add between 3 and 5 panoramic images to build the main home carousel.",
    addFirstBtn: "Add first slide",
    noImage: "No image",
    untitledSlide: "Untitled slide",
    defaultButtonLabel: "Button",
    moveUp: "Move up",
    moveDown: "Move down",
    minRequiredTitle: "Minimum 3 slides required",
    deleteTitle: "Delete this slide?",
    deleteConfirmPrefix: "This will remove",
    deleteConfirmSuffix: "from the main carousel.",
    thisSlide: "this slide",
    framingTitle: "Image framing & zoom",
    framingDragHint: "Drag the image or use the sliders to adjust framing.",
    framingReset: "Center / Reset",
    zoomLabel: "Zoom",
    horizontalLabel: "Horizontal X",
    verticalLabel: "Vertical Y",
  },
};

function SlideEditorDialog({
  clubId,
  slide,
  open,
  onOpenChange,
}: {
  clubId: string;
  slide: HeroSlide | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = HERO_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState<string | null>(
    slide?.image_url ?? null
  );
  const [imageX, setImageX] = useState<number>(slide?.image_x ?? 50);
  const [imageY, setImageY] = useState<number>(slide?.image_y ?? 50);
  const [imageZoom, setImageZoom] = useState<number>(slide?.image_zoom ?? 1);
  const dragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    width: number;
    height: number;
  } | null>(null);
  const initialUrl = resolveButtonUrlSelection(slide?.button_url);
  const [urlMode, setUrlMode] = useState(initialUrl.mode);
  const [externalUrl, setExternalUrl] = useState(initialUrl.externalUrl);
  const sessionUploadsRef = useRef<string[]>([]);

  async function handleCancel() {
    if (sessionUploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        sessionUploadsRef.current,
        clubId,
        "hero"
      );
      sessionUploadsRef.current = [];
    }
    onOpenChange(false);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = slide
        ? await updateHeroSlide(clubId, slide.id, formData)
        : await createHeroSlide(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      sessionUploadsRef.current = [];
      toast.success(result.message ?? t.slideSaved);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) void handleCancel();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {slide ? copy.inicio.editSlideTitle : copy.inicio.newSlideTitle}
          </DialogTitle>
          <DialogDescription>{t.dialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.step1}
            </p>
            <ImageUpload
              clubId={clubId}
              module="hero"
              name="image_url"
              label={t.panoramicLabel}
              value={imageUrl}
              onChange={(nextUrl) => {
                setImageUrl(nextUrl);
                if (!nextUrl || nextUrl !== imageUrl) {
                  setImageX(50);
                  setImageY(50);
                  setImageZoom(1);
                }
              }}
              onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
              aspect="wide"
              hint={t.imageHint}
            />
            <input type="hidden" name="image_x" value={imageX} />
            <input type="hidden" name="image_y" value={imageY} />
            <input type="hidden" name="image_zoom" value={imageZoom} />

            {imageUrl && (
              <div className="space-y-3 rounded-lg border border-border bg-background/80 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      {t.framingTitle}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {t.framingDragHint}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => {
                      setImageX(50);
                      setImageY(50);
                      setImageZoom(1);
                    }}
                  >
                    <RotateCcw className="size-3" />
                    {t.framingReset}
                  </Button>
                </div>

                <div
                  className="relative aspect-[16/7] w-full overflow-hidden rounded-md border border-border bg-muted select-none touch-none cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragRef.current = {
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      startX: imageX,
                      startY: imageY,
                      width: rect.width || 1,
                      height: rect.height || 1,
                    };
                  }}
                  onPointerMove={(e) => {
                    const d = dragRef.current;
                    if (!d) return;
                    const dx = ((e.clientX - d.startClientX) / d.width) * 100;
                    const dy = ((e.clientY - d.startClientY) / d.height) * 100;
                    setImageX(Math.round(Math.min(100, Math.max(0, d.startX - dx))));
                    setImageY(Math.round(Math.min(100, Math.max(0, d.startY - dy))));
                  }}
                  onPointerUp={() => {
                    dragRef.current = null;
                  }}
                  onPointerCancel={() => {
                    dragRef.current = null;
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={t.framingTitle}
                    draggable={false}
                    className="h-full w-full object-cover pointer-events-none"
                    style={getBannerImageStyle({
                      url: imageUrl,
                      x: imageX,
                      y: imageY,
                      zoom: imageZoom,
                    })}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                </div>

                <div className="grid gap-2.5 sm:grid-cols-3">
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span>{t.zoomLabel}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {Math.round(imageZoom * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2}
                      step={0.05}
                      value={imageZoom}
                      onChange={(e) => setImageZoom(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span>{t.horizontalLabel}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {imageX}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={imageX}
                      onChange={(e) => setImageX(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span>{t.verticalLabel}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {imageY}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={imageY}
                      onChange={(e) => setImageY(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.step2}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="hs-title">{copy.inicio.slideTitleLabel}</Label>
              <Input
                id="hs-title"
                name="title"
                defaultValue={slide?.title ?? ""}
                placeholder={t.titlePlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hs-text">{copy.inicio.slideTextLabel}</Label>
              <Textarea
                id="hs-text"
                name="text"
                rows={3}
                defaultValue={slide?.text ?? ""}
                placeholder={t.textPlaceholder}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.step3}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="hs-btn-text">{copy.inicio.slideBtnTextLabel}</Label>
              <Input
                id="hs-btn-text"
                name="button_text"
                defaultValue={slide?.button_text ?? ""}
                placeholder={t.btnTextPlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hs-btn-url-mode">
                {copy.inicio.slideBtnUrlLabel}
              </Label>
              <NativeSelect
                id="hs-btn-url-mode"
                name="button_url_mode"
                value={urlMode}
                onChange={(e) => {
                  const val = e.target.value;
                  setUrlMode(val);
                  if (val !== EXTERNAL_URL_OPTION) setExternalUrl("");
                }}
              >
                <option value="">{t.noLink}</option>
                {PUBLIC_ROUTES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label} ({r.value})
                  </option>
                ))}
                <option value={EXTERNAL_URL_OPTION}>
                  {t.customExternal}
                </option>
              </NativeSelect>
            </div>
            {urlMode === EXTERNAL_URL_OPTION && (
              <div className="space-y-1.5">
                <Label htmlFor="hs-btn-url-ext">{t.externalUrlLabel}</Label>
                <Input
                  id="hs-btn-url-ext"
                  name="button_url_external"
                  type="url"
                  required
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="min-h-10 sm:min-h-9"
              disabled={pending}
              onClick={() => void handleCancel()}
            >
              {copy.common.cancel}
            </Button>
            <Button type="submit" className="min-h-10 sm:min-h-9" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function HeroSlidesManager({
  clubId,
  slides,
}: {
  clubId: string;
  slides: HeroSlide[];
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = HERO_EXTRA[adminLocale];
  const [editing, setEditing] = useState<HeroSlide | "new" | null>(null);
  const [deleting, setDeleting] = useState<HeroSlide | null>(null);
  const [pending, startTransition] = useTransition();

  const count = slides.length;
  const missingCount = Math.max(0, MIN_SLIDES - count);
  const canAdd = count < MAX_SLIDES;
  const canDelete = count > MIN_SLIDES;

  function onMove(slideId: string, direction: "up" | "down") {
    startTransition(async () => {
      const result = await moveHeroSlide(clubId, slideId, direction);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteHeroSlide(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.slideDeleted);
      setDeleting(null);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{t.carouselTitle}</CardTitle>
              <Badge variant="secondary">
                {count} / {MAX_SLIDES}
              </Badge>
            </div>
            <CardDescription>
              {t.carouselDesc(MIN_SLIDES, MAX_SLIDES)}
              {!canDelete && count > 0 && <span> {t.minLockNote(MIN_SLIDES)}</span>}
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={!canAdd || pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            {copy.inicio.addSlideBtn}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {missingCount > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-medium">
                {missingCount === 1
                  ? t.missingOne
                  : t.missingMany(missingCount)}
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300/90">
                {t.missingHint}
              </p>
            </div>
          </div>
        )}

        {count === 0 ? (
          <AdminEmptyState
            icon={ImageIcon}
            title={t.emptyTitle}
            description={t.emptyDesc}
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                onClick={() => setEditing("new")}
              >
                <Plus />
                {t.addFirstBtn}
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {slides.map((s, idx) => (
              <div
                key={s.id}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center"
              >
                <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-44">
                  {s.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.image_url}
                      alt={s.title ?? `Slide ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                      {t.noImage}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">#{idx + 1}</Badge>
                    <p className="truncate font-semibold text-foreground">
                      {s.title || t.untitledSlide}
                    </p>
                  </div>
                  {s.text && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {s.text}
                    </p>
                  )}
                  {(s.button_text || s.button_url) && (
                    <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <ExternalLink className="size-3 shrink-0" />
                      <span>{s.button_text || t.defaultButtonLabel}</span>
                      {s.button_url && (
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                          {formatButtonUrlLabel(s.button_url)}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-11 sm:size-8"
                      disabled={idx === 0 || pending}
                      onClick={() => onMove(s.id, "up")}
                      title={t.moveUp}
                      aria-label={t.moveUp}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-11 sm:size-8"
                      disabled={idx === count - 1 || pending}
                      onClick={() => onMove(s.id, "down")}
                      title={t.moveDown}
                      aria-label={t.moveDown}
                    >
                      <ArrowDown />
                    </Button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-11 sm:min-h-8"
                      onClick={() => setEditing(s)}
                    >
                      <Pencil />
                      {copy.common.edit}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-11 text-destructive sm:size-8"
                      disabled={!canDelete || pending}
                      title={
                        canDelete ? copy.common.delete : t.minRequiredTitle
                      }
                      aria-label={copy.common.delete}
                      onClick={() => setDeleting(s)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {editing && (
        <SlideEditorDialog
          key={editing === "new" ? "new" : editing.id}
          clubId={clubId}
          slide={editing === "new" ? null : editing}
          open
          onOpenChange={(o) => !o && setEditing(null)}
        />
      )}

      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteConfirmPrefix}{" "}
              <strong className="text-foreground">
                {deleting?.title || t.thisSlide}
              </strong>{" "}
              {t.deleteConfirmSuffix}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {copy.common.cancel}
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.delete}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
