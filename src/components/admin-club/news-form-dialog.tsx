"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { NewsGalleryUpload } from "@/components/admin-club/news-gallery-upload";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  createNews,
  createNewsCategory,
  updateNews,
} from "@/app/admin/club/[clubId]/noticias-actions";
import type { NewsCategory, NewsItem } from "@/lib/clubs";
import { toClubDateTimeLocal } from "@/lib/format";
import { DEFAULT_LOCALE, getAdminClubCopy, type AppLocale } from "@/lib/i18n";
import { resolveNewsPhotos } from "@/lib/public-helpers";
import { DEFAULT_TIME_ZONE, getTimeZoneShortLabel } from "@/lib/timezones";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/validation";

const NEWS_FORM_EXTRA: Record<
  AppLocale,
  {
    catRequired: string;
    catCreated: string;
    savedToast: string;
    editTitle: string;
    newTitle: string;
    dialogDesc: string;
    step1: string;
    titleLabel: string;
    titlePlaceholder: string;
    subtitleLabel: string;
    subtitlePlaceholder: string;
    categoryLabel: string;
    newCatBtn: string;
    createCatTitle: string;
    catLimitTitle: (max: number) => string;
    noCategoryOpt: string;
    catPlaceholder: string;
    newCatAria: string;
    publicLinkLabel: string;
    autoUrl: string;
    hideUrlBtn: string;
    customUrlBtn: string;
    slugLabel: string;
    slugTitle: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    contentLabel: string;
    contentPlaceholder: string;
    step2: string;
    coverLabel: string;
    coverHint: string;
    tagsLabel: string;
    tagsPlaceholder: string;
    removeTagAria: (tag: string) => string;
    step3: string;
    publishCheckbox: string;
    featuredCheckbox: string;
    publishAtHint: string;
  }
> = {
  "es-AR": {
    catRequired: "El nombre de la categoría es obligatorio.",
    catCreated: "Categoría creada.",
    savedToast: "Noticia guardada.",
    editTitle: "Editar noticia",
    newTitle: "Nueva noticia",
    dialogDesc:
      "Completá los datos de la publicación. El contenido se guarda en texto plano multi-párrafo.",
    step1: "1. Contenido principal",
    titleLabel: "Título *",
    titlePlaceholder: "Ej: Gran victoria de local en el clásico",
    subtitleLabel: "Subtítulo / Volanta (opcional)",
    subtitlePlaceholder: "Ej: Torneo Apertura — Fecha 8",
    categoryLabel: "Categoría",
    newCatBtn: "Nueva",
    createCatTitle: "Crear nueva categoría",
    catLimitTitle: (max) => `Límite de ${max} categorías alcanzado`,
    noCategoryOpt: "Sin categoría",
    catPlaceholder: "Ej: Fútbol, Institucional…",
    newCatAria: "Nueva categoría de noticia",
    publicLinkLabel: "Enlace público:",
    autoUrl: "url-automatica",
    hideUrlBtn: "Ocultar URL",
    customUrlBtn: "Personalizar URL",
    slugLabel: "Slug de la URL *",
    slugTitle: "Minúsculas, números y guiones",
    summaryLabel: "Resumen breve (opcional)",
    summaryPlaceholder:
      "Copete corto para mostrar en las tarjetas de portada…",
    contentLabel: "Cuerpo de la noticia",
    contentPlaceholder:
      "Escribí el desarrollo completo de la noticia separado en párrafos…",
    step2: "2. Portada y etiquetas",
    coverLabel: "Foto principal (formato 16:9)",
    coverHint: "PNG, JPG o WEBP hasta 5 MB.",
    tagsLabel: "Etiquetas libres (opcional)",
    tagsPlaceholder: "Ej: Primera, Clásico, Juveniles…",
    removeTagAria: (tag) => `Quitar etiqueta ${tag}`,
    step3: "3. Publicación",
    publishCheckbox: "Publicar noticia",
    featuredCheckbox: "Noticia destacada",
    publishAtHint:
      "Si publicás sin fecha, se asigna ahora. Si elegís una fecha futura, queda como Programada.",
  },
  "es-ES": {
    catRequired: "El nombre de la categoría es obligatorio.",
    catCreated: "Categoría creada.",
    savedToast: "Noticia guardada.",
    editTitle: "Editar noticia",
    newTitle: "Nueva noticia",
    dialogDesc:
      "Completa los datos de la publicación. El contenido se guarda en texto plano multipárrafo.",
    step1: "1. Contenido principal",
    titleLabel: "Título *",
    titlePlaceholder: "Ej: Gran victoria en casa en el derbi",
    subtitleLabel: "Subtítulo / Antetítulo (opcional)",
    subtitlePlaceholder: "Ej: Liga — Jornada 8",
    categoryLabel: "Categoría",
    newCatBtn: "Nueva",
    createCatTitle: "Crear nueva categoría",
    catLimitTitle: (max) => `Límite de ${max} categorías alcanzado`,
    noCategoryOpt: "Sin categoría",
    catPlaceholder: "Ej: Fútbol, Institucional…",
    newCatAria: "Nueva categoría de noticia",
    publicLinkLabel: "Enlace público:",
    autoUrl: "url-automatica",
    hideUrlBtn: "Ocultar URL",
    customUrlBtn: "Personalizar URL",
    slugLabel: "Slug de la URL *",
    slugTitle: "Minúsculas, números y guiones",
    summaryLabel: "Resumen breve (opcional)",
    summaryPlaceholder:
      "Entradilla corta para mostrar en las tarjetas de portada…",
    contentLabel: "Cuerpo de la noticia",
    contentPlaceholder:
      "Escribe el desarrollo completo de la noticia separado en párrafos…",
    step2: "2. Portada y etiquetas",
    coverLabel: "Foto principal (formato 16:9)",
    coverHint: "PNG, JPG o WEBP hasta 5 MB.",
    tagsLabel: "Etiquetas libres (opcional)",
    tagsPlaceholder: "Ej: Primera, Derbi, Cantera…",
    removeTagAria: (tag) => `Quitar etiqueta ${tag}`,
    step3: "3. Publicación",
    publishCheckbox: "Publicar noticia",
    featuredCheckbox: "Noticia destacada",
    publishAtHint:
      "Si publicas sin fecha, se asigna ahora. Si eliges una fecha futura, queda como Programada.",
  },
  en: {
    catRequired: "Category name is required.",
    catCreated: "Category created.",
    savedToast: "Article saved.",
    editTitle: "Edit article",
    newTitle: "New article",
    dialogDesc:
      "Fill in the article details. Content is saved as plain multi-paragraph text.",
    step1: "1. Main content",
    titleLabel: "Title *",
    titlePlaceholder: "e.g. Big home win in the derby",
    subtitleLabel: "Subtitle / Eyebrow (optional)",
    subtitlePlaceholder: "e.g. League — Matchday 8",
    categoryLabel: "Category",
    newCatBtn: "New",
    createCatTitle: "Create new category",
    catLimitTitle: (max) => `Limit of ${max} categories reached`,
    noCategoryOpt: "No category",
    catPlaceholder: "e.g. Soccer, Institutional…",
    newCatAria: "New news category",
    publicLinkLabel: "Public link:",
    autoUrl: "auto-url",
    hideUrlBtn: "Hide URL",
    customUrlBtn: "Customize URL",
    slugLabel: "URL slug *",
    slugTitle: "Lowercase letters, numbers, and hyphens",
    summaryLabel: "Short summary (optional)",
    summaryPlaceholder: "Brief excerpt shown on home cards…",
    contentLabel: "Article body",
    contentPlaceholder:
      "Write the full article separated into paragraphs…",
    step2: "2. Cover & tags",
    coverLabel: "Main photo (16:9 ratio)",
    coverHint: "PNG, JPG, or WEBP up to 5 MB.",
    tagsLabel: "Custom tags (optional)",
    tagsPlaceholder: "e.g. First Team, Derby, Youth…",
    removeTagAria: (tag) => `Remove tag ${tag}`,
    step3: "3. Publishing",
    publishCheckbox: "Publish article",
    featuredCheckbox: "Featured article",
    publishAtHint:
      "If published without a date, it uses now. A future date marks it as Scheduled.",
  },
};

export function NewsFormDialog({
  clubId,
  clubLocale = DEFAULT_LOCALE,
  clubTimezone = DEFAULT_TIME_ZONE,
  newsItem,
  categories,
  maxCategories,
  maxPhotosPerNews = 1,
  canFeatureNews = true,
  canScheduleNews = true,
  canUseCategoriesAndTags = true,
  open,
  onOpenChange,
}: {
  clubId: string;
  clubLocale?: AppLocale;
  clubTimezone?: string;
  newsItem: NewsItem | null;
  categories: NewsCategory[];
  maxCategories: number | null;
  maxPhotosPerNews?: number;
  canFeatureNews?: boolean;
  canScheduleNews?: boolean;
  canUseCategoriesAndTags?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = NEWS_FORM_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [catPending, startCatTransition] = useTransition();

  const [localCategories, setLocalCategories] =
    useState<NewsCategory[]>(categories);

  useEffect(() => {
    setLocalCategories((prev) => {
      const byId = new Map(categories.map((c) => [c.id, c]));
      for (const c of prev) {
        if (!byId.has(c.id)) byId.set(c.id, c);
      }
      return Array.from(byId.values()).sort((a, b) =>
        a.name.localeCompare(b.name, "es", { sensitivity: "base" })
      );
    });
  }, [categories]);

  const isEdit = !!newsItem;
  const [title, setTitle] = useState(newsItem?.title ?? "");
  const [slug, setSlug] = useState(newsItem?.slug ?? "");

  const [categoryId, setCategoryId] = useState(newsItem?.category_id ?? "");
  const [catInlineOpen, setCatInlineOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");

  const savedImages = newsItem ? resolveNewsPhotos(newsItem) : [];
  const [galleryImages, setGalleryImages] = useState<string[]>(() => savedImages);
  const [tags, setTags] = useState<string[]>(newsItem?.tags ?? []);
  const [tagInput, setTagInput] = useState("");

  const [isFeatured, setIsFeatured] = useState(newsItem?.is_featured ?? false);
  const [isPublished, setIsPublished] = useState(
    newsItem?.is_published ?? false
  );

  const sessionUploadsRef = useRef<string[]>([]);

  const canAddCatInline =
    maxCategories === null || localCategories.length < maxCategories;

  async function handleCancel() {
    if (sessionUploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        sessionUploadsRef.current,
        clubId,
        "news"
      );
      sessionUploadsRef.current = [];
    }
    onOpenChange(false);
  }

  function addTag() {
    const t = tagInput.trim();
    if (!t) return;
    if (tags.some((existing) => existing.toLowerCase() === t.toLowerCase())) {
      setTagInput("");
      return;
    }
    setTags((prev) => [...prev, t]);
    setTagInput("");
  }

  function handleSaveInlineCategory() {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      toast.error(t.catRequired);
      return;
    }
    const formData = new FormData();
    formData.set("name", trimmed);
    startCatTransition(async () => {
      const result = await createNewsCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.catCreated);
      if (result.data) {
        const created = result.data;
        setLocalCategories((prev) =>
          [...prev.filter((c) => c.id !== created.id), created].sort((a, b) =>
            a.name.localeCompare(b.name, "es", { sensitivity: "base" })
          )
        );
        setCategoryId(created.id);
      }
      setNewCatName("");
      setCatInlineOpen(false);
      router.refresh();
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = newsItem
        ? await updateNews(clubId, newsItem.id, formData)
        : await createNews(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      sessionUploadsRef.current = [];
      toast.success(result.message ?? t.savedToast);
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? t.editTitle : t.newTitle}</DialogTitle>
          <DialogDescription>{t.dialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          <input type="hidden" name="slug_manual" value="0" />
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="tags_json" value={JSON.stringify(tags)} />
          <input
            type="hidden"
            name="gallery_images_json"
            value={JSON.stringify(galleryImages)}
          />

          {/* 1. Contenido principal */}
          <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.step1}
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="nw-title">{t.titleLabel}</Label>
              <Input
                id="nw-title"
                name="title"
                required
                value={title}
                onChange={(e) => {
                  const v = e.target.value;
                  setTitle(v);
                  if (!isEdit) setSlug(slugify(v));
                }}
                placeholder={t.titlePlaceholder}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nw-subtitle">{t.subtitleLabel}</Label>
                <Input
                  id="nw-subtitle"
                  name="subtitle"
                  defaultValue={newsItem?.subtitle ?? ""}
                  placeholder={t.subtitlePlaceholder}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="nw-category">{t.categoryLabel}</Label>
                  {canUseCategoriesAndTags && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={!canAddCatInline}
                      onClick={() => setCatInlineOpen((v) => !v)}
                      title={
                        canAddCatInline
                          ? t.createCatTitle
                          : t.catLimitTitle(maxCategories ?? 0)
                      }
                    >
                      <Plus className="size-3" />
                      {t.newCatBtn}
                    </Button>
                  )}
                </div>
                <NativeSelect
                  id="nw-category"
                  name="category_id"
                  value={categoryId}
                  disabled={!canUseCategoriesAndTags}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">{t.noCategoryOpt}</option>
                  {localCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
                {!canUseCategoriesAndTags && (
                  <p className="text-[11px] text-muted-foreground">
                    {adminLocale === "en"
                      ? "Available from Club Plan."
                      : "Disponible desde el Plan Club."}
                  </p>
                )}

                {canUseCategoriesAndTags && catInlineOpen && (
                  <div className="space-y-2 rounded-lg border bg-background p-2.5">
                    <Input
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder={t.catPlaceholder}
                      aria-label={t.newCatAria}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSaveInlineCategory();
                        } else if (e.key === "Escape") {
                          setCatInlineOpen(false);
                          setNewCatName("");
                        }
                      }}
                    />
                    <div className="flex justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        disabled={catPending}
                        onClick={() => {
                          setCatInlineOpen(false);
                          setNewCatName("");
                        }}
                      >
                        {copy.common.cancel}
                      </Button>
                      <Button
                        type="button"
                        size="xs"
                        disabled={catPending || !newCatName.trim()}
                        onClick={handleSaveInlineCategory}
                      >
                        {catPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Check />
                        )}
                        {copy.common.save}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="text-xs text-muted-foreground">
              {t.publicLinkLabel}{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-foreground">
                /noticias/{slug || t.autoUrl}
              </code>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nw-summary">{t.summaryLabel}</Label>
              <Textarea
                id="nw-summary"
                name="summary"
                rows={2}
                defaultValue={newsItem?.summary ?? ""}
                placeholder={t.summaryPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nw-content">{t.contentLabel}</Label>
              <Textarea
                id="nw-content"
                name="content"
                rows={7}
                defaultValue={newsItem?.content ?? ""}
                placeholder={t.contentPlaceholder}
              />
            </div>
          </div>

          {/* 2. Portada y etiquetas */}
          <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.step2}
            </p>

            {maxPhotosPerNews === 1 && galleryImages.length <= 1 ? (
              <div className="space-y-2">
                <ImageUpload
                  clubId={clubId}
                  module="news"
                  name="image_url"
                  label={t.coverLabel}
                  value={galleryImages[0] ?? null}
                  savedUrl={savedImages[0] ?? null}
                  onChange={(url) => setGalleryImages(url ? [url] : [])}
                  onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
                  aspect="wide"
                  hint={t.coverHint}
                />
                <p className="text-[11px] text-muted-foreground">
                  {adminLocale === "en"
                    ? "Base Plan includes 1 photo per article. Club Plan unlocks up to 10 photos and Pro Plan up to 40 photos."
                    : "Plan Base incluye 1 foto por noticia. Plan Club habilita hasta 10 fotos y Plan Pro hasta 40 fotos por noticia."}
                </p>
              </div>
            ) : (
              <NewsGalleryUpload
                clubId={clubId}
                images={galleryImages}
                savedImages={savedImages}
                maxPhotos={maxPhotosPerNews}
                onChange={setGalleryImages}
                onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
              />
            )}

            <div className="space-y-2">
              <Label htmlFor="nw-tag-input">{t.tagsLabel}</Label>
              <div className="flex gap-2">
                <Input
                  id="nw-tag-input"
                  value={tagInput}
                  disabled={!canUseCategoriesAndTags}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder={t.tagsPlaceholder}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addTag}
                  disabled={!canUseCategoriesAndTags || !tagInput.trim()}
                >
                  <Plus />
                  {copy.common.add}
                </Button>
              </div>
              {!canUseCategoriesAndTags && (
                <p className="text-[11px] text-muted-foreground">
                  {adminLocale === "en"
                    ? "Tags are available from Club Plan."
                    : "Las etiquetas están disponibles desde el Plan Club."}
                </p>
              )}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="gap-1 pr-1"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTags((prev) => prev.filter((tg) => tg !== tag))
                        }
                        className="rounded-full p-0.5 hover:bg-muted"
                        aria-label={t.removeTagAria(tag)}
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 3. Publicación */}
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.step3}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-3">
                <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-medium">
                  <input
                    type="checkbox"
                    name="is_published"
                    className="size-4 accent-primary"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  {t.publishCheckbox}
                </label>
                <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-medium">
                  <input
                    type="checkbox"
                    name="is_featured"
                    className="size-4 accent-primary"
                    checked={isFeatured}
                    disabled={!canFeatureNews}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  <span>
                    {t.featuredCheckbox}
                    {!canFeatureNews && (
                      <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
                        ({adminLocale === "en" ? "Club Plan" : "Plan Club"})
                      </span>
                    )}
                  </span>
                </label>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nw-date">
                  {copy.news.publishAtLabel} (
                  {getTimeZoneShortLabel(clubTimezone, adminLocale)})
                </Label>
                <Input
                  id="nw-date"
                  name="published_at"
                  type="datetime-local"
                  disabled={!canScheduleNews}
                  defaultValue={toClubDateTimeLocal(newsItem?.published_at, clubTimezone)}
                />
                <p className="text-[11px] text-muted-foreground">
                  {!canScheduleNews
                    ? adminLocale === "en"
                      ? "Scheduled publishing is available from Club Plan."
                      : "La programación a futuro está disponible desde el Plan Club."
                    : t.publishAtHint}
                </p>
              </div>
            </div>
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
