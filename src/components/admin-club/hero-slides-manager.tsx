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
import {
  createHeroSlide,
  deleteHeroSlide,
  moveHeroSlide,
  updateHeroSlide,
} from "@/app/admin/club/[clubId]/actions";
import type { HeroSlide } from "@/lib/clubs";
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
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState<string | null>(
    slide?.image_url ?? null
  );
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
      toast.success(result.message ?? "Slide guardado.");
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
          <DialogTitle>{slide ? "Editar slide" : "Nuevo slide"}</DialogTitle>
          <DialogDescription>
            Recomendamos imágenes horizontales (formato 16:9) de buena calidad.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              1. Imagen de fondo
            </p>
            <ImageUpload
              clubId={clubId}
              module="hero"
              name="image_url"
              label="Foto panorámica (16:9)"
              value={imageUrl}
              onChange={setImageUrl}
              onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
              aspect="wide"
              hint="PNG, JPG o WEBP hasta 5 MB."
            />
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              2. Textos del slide
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="hs-title">Título</Label>
              <Input
                id="hs-title"
                name="title"
                defaultValue={slide?.title ?? ""}
                placeholder="Ej: Bienvenidos al Club"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hs-text">Bajada / Descripción</Label>
              <Textarea
                id="hs-text"
                name="text"
                rows={3}
                defaultValue={slide?.text ?? ""}
                placeholder="Descripción breve sobre la imagen…"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              3. Botón de acción (opcional)
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="hs-btn-text">Texto del botón</Label>
              <Input
                id="hs-btn-text"
                name="button_text"
                defaultValue={slide?.button_text ?? ""}
                placeholder="Ej: Asociate hoy"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hs-btn-url-mode">Destino del botón</Label>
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
                <option value="">Sin enlace</option>
                {PUBLIC_ROUTES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label} ({r.value})
                  </option>
                ))}
                <option value={EXTERNAL_URL_OPTION}>
                  Enlace externo personalizado (https://…)
                </option>
              </NativeSelect>
            </div>
            {urlMode === EXTERNAL_URL_OPTION && (
              <div className="space-y-1.5">
                <Label htmlFor="hs-btn-url-ext">URL externa *</Label>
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
              Cancelar
            </Button>
            <Button type="submit" className="min-h-10 sm:min-h-9" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {slide ? "Guardar cambios" : "Agregar slide"}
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
      toast.success(result.message ?? "Slide eliminado.");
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
              <CardTitle>Carrusel principal (Hero)</CardTitle>
              <Badge variant="secondary">
                {count} / {MAX_SLIDES}
              </Badge>
            </div>
            <CardDescription>
              Debe tener entre {MIN_SLIDES} y {MAX_SLIDES} slides ordenados.
              {!canDelete && count > 0 && (
                <span>
                  {" "}
                  Cuando hay {MIN_SLIDES} o menos no podés eliminar, pero podés
                  editarlos o reemplazarlos.
                </span>
              )}
            </CardDescription>
          </div>
          <Button
            onClick={() => setEditing("new")}
            disabled={!canAdd || pending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            <Plus />
            Agregar slide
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
                  ? "Te falta 1 slide para llegar al mínimo de 3."
                  : `Te faltan ${missingCount} slides para llegar al mínimo de 3.`}
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300/90">
                Agregá diapositivas con imagen y texto para completar la portada
                de inicio.
              </p>
            </div>
          </div>
        )}

        {count === 0 ? (
          <AdminEmptyState
            icon={ImageIcon}
            title="Todavía no cargaste slides"
            description="Agregá entre 3 y 5 imágenes panorámicas para armar el carrusel principal de tu portada."
            action={
              <Button
                type="button"
                className="min-h-11 sm:min-h-9"
                onClick={() => setEditing("new")}
              >
                <Plus />
                Agregar primer slide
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
                      Sin imagen
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">#{idx + 1}</Badge>
                    <p className="truncate font-semibold text-foreground">
                      {s.title || "Slide sin título"}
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
                      <span>{s.button_text || "Botón"}</span>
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
                      title="Subir"
                      aria-label="Subir slide"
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
                      title="Bajar"
                      aria-label="Bajar slide"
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
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-11 text-destructive sm:size-8"
                      disabled={!canDelete || pending}
                      title={
                        canDelete
                          ? "Eliminar slide"
                          : "Mínimo 3 slides obligatorios"
                      }
                      aria-label="Eliminar slide"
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
            <AlertDialogTitle>¿Eliminar este slide?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrará{" "}
              <strong className="text-foreground">
                {deleting?.title || "este slide"}
              </strong>{" "}
              del carrusel principal.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
