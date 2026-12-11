"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Share2,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { DefaultNewsCoverCard } from "@/components/admin-club/default-news-cover-card";
import { NewsCategoriesDialog } from "@/components/admin-club/news-categories-dialog";
import { NewsFormDialog } from "@/components/admin-club/news-form-dialog";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  deleteNews,
  toggleNewsPublished,
} from "@/app/admin/club/[clubId]/noticias-actions";
import type {
  DefaultNewsImageMode,
  NewsCategory,
  NewsItem,
} from "@/lib/clubs";
import { formatClubDateTime } from "@/lib/format";
import { DEFAULT_LOCALE, getAdminClubCopy, type AppLocale } from "@/lib/i18n";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";
import {
  getNewsStatus,
  type NewsFilterStatus,
} from "@/lib/news";
import {
  buildNewsExcerpt,
  buildNewsWhatsAppMessage,
  resolveNewsPhotos,
} from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

const NEWS_MANAGER_EXTRA: Record<
  AppLocale,
  {
    statusUpdated: string;
    waCopied: string;
    copyError: string;
    deletedToast: string;
    newsSingular: string;
    newsPlural: string;
    catSingular: string;
    catPlural: string;
    overLimitNotice: (count: number, max: number) => string;
    atLimitNotice: (max: number) => string;
    searchAria: string;
    filterCatAria: string;
    filterStatusAria: string;
    onlyFeatured: string;
    clearFilters: string;
    emptyDesc: string;
    createFirstBtn: string;
    noMatchTitle: string;
    noMatchDesc: string;
    noCover: string;
    featuredBadge: string;
    shareAvailableOnPublish: string;
    shareBtn: string;
    shareMenuLabel: string;
    copiedLabel: string;
    copyWaLabel: string;
    viewOnSiteLabel: string;
    waFbCardLabel: string;
    igCardLabel: string;
    unpublishTitle: string;
    publishTitle: string;
    unpublishBtn: string;
    publishBtn: string;
    deleteTitle: string;
    deleteConfirmPre: string;
    deleteConfirmPost: string;
  }
> = {
  "es-AR": {
    statusUpdated: "Estado actualizado.",
    waCopied: "¡Mensaje de WhatsApp copiado!",
    copyError: "No se pudo copiar al portapapeles.",
    deletedToast: "Noticia eliminada.",
    newsSingular: "noticia",
    newsPlural: "noticias",
    catSingular: "categoría",
    catPlural: "categorías",
    overLimitNotice: (count, max) =>
      `Tenés ${count} noticias cargadas y tu plan actual permite hasta ${max}. Podés ver, editar, despublicar y eliminar existentes, pero no crear nuevas hasta quedar debajo del límite o ampliar tu plan.`,
    atLimitNotice: (max) =>
      `Alcanzaste el tope de ${max} noticias de tu plan actual. Eliminá una noticia para crear otra o ampliá tu plan.`,
    searchAria: "Buscar noticias",
    filterCatAria: "Filtrar por categoría",
    filterStatusAria: "Filtrar por estado",
    onlyFeatured: "Solo destacadas",
    clearFilters: "Limpiar filtros",
    emptyDesc:
      "Publicá novedades, crónicas de partidos o comunicados institucionales para tu comunidad.",
    createFirstBtn: "Crear primera noticia",
    noMatchTitle: "No encontramos noticias con esos filtros",
    noMatchDesc:
      "Probá limpiar la búsqueda o cambiar el estado y la categoría.",
    noCover: "Sin portada",
    featuredBadge: "Destacada",
    shareAvailableOnPublish: "Difusión disponible al publicar",
    shareBtn: "Difundir",
    shareMenuLabel: "Difusión y placas",
    copiedLabel: "¡Copiado!",
    copyWaLabel: "Copiar texto WhatsApp",
    viewOnSiteLabel: "Ver en el sitio",
    waFbCardLabel: "Placa WhatsApp / FB",
    igCardLabel: "Placa Instagram",
    unpublishTitle: "Pasar a borrador",
    publishTitle: "Publicar noticia",
    unpublishBtn: "Despublicar",
    publishBtn: "Publicar",
    deleteTitle: "¿Eliminar esta noticia?",
    deleteConfirmPre: "Se eliminará",
    deleteConfirmPost: "y su imagen de portada.",
  },
  "es-ES": {
    statusUpdated: "Estado actualizado.",
    waCopied: "¡Mensaje de WhatsApp copiado!",
    copyError: "No se pudo copiar al portapapeles.",
    deletedToast: "Noticia eliminada.",
    newsSingular: "noticia",
    newsPlural: "noticias",
    catSingular: "categoría",
    catPlural: "categorías",
    overLimitNotice: (count, max) =>
      `Tienes ${count} noticias cargadas y tu plan actual permite hasta ${max}. Puedes ver, editar, despublicar y eliminar existentes, pero no crear nuevas hasta quedar por debajo del límite o ampliar tu plan.`,
    atLimitNotice: (max) =>
      `Has alcanzado el tope de ${max} noticias de tu plan actual. Elimina una noticia para crear otra o amplía tu plan.`,
    searchAria: "Buscar noticias",
    filterCatAria: "Filtrar por categoría",
    filterStatusAria: "Filtrar por estado",
    onlyFeatured: "Solo destacadas",
    clearFilters: "Limpiar filtros",
    emptyDesc:
      "Publica novedades, crónicas de partidos o comunicados institucionales para tu comunidad.",
    createFirstBtn: "Crear primera noticia",
    noMatchTitle: "No encontramos noticias con esos filtros",
    noMatchDesc:
      "Prueba a limpiar la búsqueda o cambiar el estado y la categoría.",
    noCover: "Sin portada",
    featuredBadge: "Destacada",
    shareAvailableOnPublish: "Difusión disponible al publicar",
    shareBtn: "Difundir",
    shareMenuLabel: "Difusión y tarjetas",
    copiedLabel: "¡Copiado!",
    copyWaLabel: "Copiar texto WhatsApp",
    viewOnSiteLabel: "Ver en el sitio",
    waFbCardLabel: "Tarjeta WhatsApp / FB",
    igCardLabel: "Tarjeta Instagram",
    unpublishTitle: "Pasar a borrador",
    publishTitle: "Publicar noticia",
    unpublishBtn: "Despublicar",
    publishBtn: "Publicar",
    deleteTitle: "¿Eliminar esta noticia?",
    deleteConfirmPre: "Se eliminará",
    deleteConfirmPost: "y su imagen de portada.",
  },
  en: {
    statusUpdated: "Status updated.",
    waCopied: "WhatsApp message copied!",
    copyError: "Could not copy to clipboard.",
    deletedToast: "News article deleted.",
    newsSingular: "article",
    newsPlural: "articles",
    catSingular: "category",
    catPlural: "categories",
    overLimitNotice: (count, max) =>
      `You have ${count} news articles and your current plan allows up to ${max}. You can view, edit, unpublish, and delete existing ones, but cannot create new ones until below the limit or upgraded.`,
    atLimitNotice: (max) =>
      `You reached the limit of ${max} news articles on your current plan. Delete one to create another or upgrade your plan.`,
    searchAria: "Search news",
    filterCatAria: "Filter by category",
    filterStatusAria: "Filter by status",
    onlyFeatured: "Featured only",
    clearFilters: "Clear filters",
    emptyDesc:
      "Publish club news, match reports, or official announcements for your community.",
    createFirstBtn: "Create first article",
    noMatchTitle: "No news articles match those filters",
    noMatchDesc:
      "Try clearing the search or changing status and category.",
    noCover: "No cover",
    featuredBadge: "Featured",
    shareAvailableOnPublish: "Sharing available once published",
    shareBtn: "Share",
    shareMenuLabel: "Share & social cards",
    copiedLabel: "Copied!",
    copyWaLabel: "Copy WhatsApp text",
    viewOnSiteLabel: "View on site",
    waFbCardLabel: "WhatsApp / FB Card",
    igCardLabel: "Instagram Card",
    unpublishTitle: "Move to draft",
    publishTitle: "Publish article",
    unpublishBtn: "Unpublish",
    publishBtn: "Publish",
    deleteTitle: "Delete this article?",
    deleteConfirmPre: "This will delete",
    deleteConfirmPost: "and its cover image.",
  },
};

const STATUS_BADGE_CLASSES = {
  published:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300",
  scheduled:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300",
  draft:
    "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300",
} as const;

export function NewsManager({
  clubId,
  clubName,
  clubSlug,
  clubLocale = DEFAULT_LOCALE,
  clubTimezone = DEFAULT_TIME_ZONE,
  clubPrimaryColor,
  clubSecondaryColor = null,
  clubLogoUrl = null,
  defaultNewsImageMode = "AUTO",
  defaultNewsImageUrl = null,
  categories,
  news,
  maxCategories,
  maxNews,
  maxPhotosPerNews = 1,
  canFeatureNews = true,
  canScheduleNews = true,
  canUseCategoriesAndTags = true,
}: {
  clubId: string;
  clubName: string;
  clubSlug: string;
  clubLocale?: AppLocale;
  clubTimezone?: string;
  clubPrimaryColor: string;
  clubSecondaryColor?: string | null;
  clubLogoUrl?: string | null;
  defaultNewsImageMode?: DefaultNewsImageMode;
  defaultNewsImageUrl?: string | null;
  categories: NewsCategory[];
  news: NewsItem[];
  maxCategories: number | null;
  maxNews: number | null;
  maxPhotosPerNews?: number;
  canFeatureNews?: boolean;
  canScheduleNews?: boolean;
  canUseCategoriesAndTags?: boolean;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = NEWS_MANAGER_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();

  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [editing, setEditing] = useState<NewsItem | "new" | null>(null);
  const [deleting, setDeleting] = useState<NewsItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<NewsFilterStatus>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const totalCount = news.length;
  const atOrOverLimit = maxNews !== null && totalCount >= maxNews;
  const overLimit = maxNews !== null && totalCount > maxNews;

  const hasActiveFilters =
    query.trim() !== "" ||
    categoryFilter !== "" ||
    statusFilter !== "all" ||
    featuredOnly;

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  function clearFilters() {
    setQuery("");
    setCategoryFilter("");
    setStatusFilter("all");
    setFeaturedOnly(false);
  }

  function onTogglePublish(item: NewsItem) {
    startTransition(async () => {
      const result = await toggleNewsPublished(
        clubId,
        item.id,
        !item.is_published
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.statusUpdated);
      router.refresh();
    });
  }

  async function onCopyWhatsApp(item: NewsItem, categoryName: string | null) {
    const publicPath = `/${clubSlug}/noticias/${item.slug}`;
    const absoluteUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${publicPath}`
        : publicPath;

    const text = buildNewsWhatsAppMessage({
      clubName,
      title: item.title,
      excerpt: buildNewsExcerpt(item.summary, item.subtitle, item.content),
      categoryName,
      url: absoluteUrl,
    });

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      toast.success(t.waCopied);
      setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? null : cur));
      }, 2200);
    } catch {
      toast.error(t.copyError);
    }
  }

  function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const result = await deleteNews(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.deletedToast);
      setDeleting(null);
      router.refresh();
    });
  }

  const term = query.trim().toLowerCase();
  const filtered = news.filter((item) => {
    const status = getNewsStatus(item);
    if (statusFilter !== "all" && status !== statusFilter) return false;
    if (categoryFilter && item.category_id !== categoryFilter) return false;
    if (featuredOnly && !item.is_featured) return false;
    if (term) {
      const haystack = [
        item.title,
        item.summary ?? "",
        ...(item.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={atOrOverLimit ? "outline" : "secondary"}>
            {maxNews !== null
              ? `${totalCount} / ${maxNews} ${t.newsPlural}`
              : `${totalCount} ${totalCount === 1 ? t.newsSingular : t.newsPlural} · ${copy.common.unlimited}`}
          </Badge>
          {canUseCategoriesAndTags && (
            <Badge variant="outline">
              {maxCategories !== null
                ? `${categories.length} / ${maxCategories} ${t.catPlural}`
                : `${categories.length} ${categories.length === 1 ? t.catSingular : t.catPlural}`}
            </Badge>
          )}
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {canUseCategoriesAndTags && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
              onClick={() => setCategoriesOpen(true)}
            >
              <Tag />
              {copy.noticiasModule.categoriesBtn}
            </Button>
          )}
          <Button
            type="button"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            disabled={atOrOverLimit || pending}
            onClick={() => setEditing("new")}
          >
            <Plus />
            {copy.noticiasModule.newNewsBtn}
          </Button>
        </div>
      </div>

      {overLimit ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{t.overLimitNotice(totalCount, maxNews!)}</span>
        </div>
      ) : atOrOverLimit ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{t.atLimitNotice(maxNews!)}</span>
        </div>
      ) : null}

      <DefaultNewsCoverCard
        clubId={clubId}
        clubName={clubName}
        primaryColor={clubPrimaryColor}
        secondaryColor={clubSecondaryColor}
        crestUrl={clubLogoUrl}
        initialMode={defaultNewsImageMode}
        initialUrl={defaultNewsImageUrl}
      />

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.noticiasModule.searchPlaceholder}
                className="min-h-10 pl-8"
                aria-label={t.searchAria}
              />
            </div>

            <NativeSelect
              className="min-h-10 lg:w-48"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={t.filterCatAria}
            >
              <option value="">{copy.noticiasModule.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>

            <NativeSelect
              className="min-h-10 lg:w-44"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as NewsFilterStatus)
              }
              aria-label={t.filterStatusAria}
            >
              <option value="all">{copy.noticiasModule.allStatuses}</option>
              <option value="published">{copy.news.publishedBadge}</option>
              <option value="scheduled">{copy.news.scheduledBadge}</option>
              <option value="draft">{copy.news.draftBadge}</option>
            </NativeSelect>

            <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm whitespace-nowrap">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
              />
              {t.onlyFeatured}
            </label>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-10 text-muted-foreground hover:text-foreground"
                onClick={clearFilters}
              >
                <X className="size-4" />
                {t.clearFilters}
              </Button>
            )}
          </div>

          {filtered.length === 0 ? (
            totalCount === 0 ? (
              <AdminEmptyState
                icon={Newspaper}
                title={copy.noticiasModule.emptyTitle}
                description={t.emptyDesc}
                action={
                  <Button
                    type="button"
                    className="min-h-11 sm:min-h-9"
                    disabled={atOrOverLimit || pending}
                    onClick={() => setEditing("new")}
                  >
                    <Plus />
                    {t.createFirstBtn}
                  </Button>
                }
              />
            ) : (
              <AdminEmptyState
                icon={Search}
                title={t.noMatchTitle}
                description={t.noMatchDesc}
                action={
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 sm:min-h-9"
                    onClick={clearFilters}
                  >
                    <X />
                    {t.clearFilters}
                  </Button>
                }
              />
            )
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const status = getNewsStatus(item);
                const isPubliclyVisible = status === "published";
                const categoryName = item.category_id
                  ? (categoryNameById.get(item.category_id) ?? null)
                  : null;
                const publicUrl = `/${clubSlug}/noticias/${item.slug}`;
                const ogUrl = `${publicUrl}/opengraph-image`;
                const igUrl = `${publicUrl}/share-image`;
                const isCopied = copiedId === item.id;
                const statusLabel =
                  status === "published"
                    ? copy.news.publishedBadge
                    : status === "scheduled"
                      ? copy.news.scheduledBadge
                      : copy.news.draftBadge;

                const photosCount = resolveNewsPhotos(item).length;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center"
                  >
                    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-44">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          {t.noCover}
                        </div>
                      )}
                      {photosCount > 1 && (
                        <span className="absolute right-1.5 bottom-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {photosCount} fotos
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={cn(STATUS_BADGE_CLASSES[status])}
                        >
                          {statusLabel}
                        </Badge>
                        {item.is_featured && (
                          <Badge
                            variant="outline"
                            className="gap-1 border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                          >
                            <Star className="size-3 fill-amber-500 text-amber-500" />
                            {t.featuredBadge}
                          </Badge>
                        )}
                        {categoryName && (
                          <Badge variant="secondary">{categoryName}</Badge>
                        )}
                      </div>

                      <p className="truncate font-semibold text-foreground">
                        {item.title}
                      </p>

                      {item.summary && (
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.summary}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          {item.published_at
                            ? formatClubDateTime(item.published_at, clubTimezone, adminLocale)
                            : `${copy.news.createdPrefix} ${formatClubDateTime(item.created_at, clubTimezone, adminLocale)}`}
                        </span>
                        {item.tags.length > 0 && (
                          <span className="truncate">
                            · {item.tags.map((tg) => `#${tg}`).join(" ")}
                          </span>
                        )}
                        {!isPubliclyVisible && (
                          <span className="text-[11px] italic text-muted-foreground/80">
                            · {t.shareAvailableOnPublish}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 border-t border-border/60 pt-3 sm:border-t-0 sm:pt-0">
                      {isPubliclyVisible && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="min-h-11 sm:min-h-8"
                              />
                            }
                          >
                            <Share2 />
                            {t.shareBtn}
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>
                                {t.shareMenuLabel}
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() =>
                                  void onCopyWhatsApp(item, categoryName)
                                }
                                className="cursor-pointer"
                              >
                                {isCopied ? (
                                  <Check className="text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy />
                                )}
                                {isCopied ? t.copiedLabel : t.copyWaLabel}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                render={
                                  <a
                                    href={publicUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  />
                                }
                              >
                                <ExternalLink />
                                {t.viewOnSiteLabel}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                render={
                                  <a
                                    href={ogUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  />
                                }
                              >
                                <ImageIcon />
                                {t.waFbCardLabel}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                render={
                                  <a
                                    href={igUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  />
                                }
                              >
                                <ImageIcon />
                                {t.igCardLabel}
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-11 sm:min-h-8"
                        disabled={pending}
                        onClick={() => onTogglePublish(item)}
                        title={
                          item.is_published ? t.unpublishTitle : t.publishTitle
                        }
                      >
                        {item.is_published ? <EyeOff /> : <Eye />}
                        {item.is_published ? t.unpublishBtn : t.publishBtn}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-11 sm:min-h-8"
                        onClick={() => setEditing(item)}
                      >
                        <Pencil />
                        {copy.common.edit}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-11 text-destructive sm:size-8"
                        disabled={pending}
                        onClick={() => setDeleting(item)}
                        aria-label={`${copy.common.delete} ${item.title}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <NewsCategoriesDialog
        clubId={clubId}
        categories={categories}
        limit={maxCategories}
        open={categoriesOpen}
        onOpenChange={setCategoriesOpen}
      />

      {editing && (
        <NewsFormDialog
          key={editing === "new" ? "new-news" : editing.id}
          clubId={clubId}
          clubLocale={clubLocale}
          clubTimezone={clubTimezone}
          newsItem={editing === "new" ? null : editing}
          categories={categories}
          maxCategories={maxCategories}
          maxPhotosPerNews={maxPhotosPerNews}
          canFeatureNews={canFeatureNews}
          canScheduleNews={canScheduleNews}
          canUseCategoriesAndTags={canUseCategoriesAndTags}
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
              {t.deleteConfirmPre}{" "}
              <strong className="text-foreground">{deleting?.title}</strong>{" "}
              {t.deleteConfirmPost}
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
    </div>
  );
}
