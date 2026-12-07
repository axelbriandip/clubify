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
import { NewsCategoriesDialog } from "@/components/admin-club/news-categories-dialog";
import { NewsFormDialog } from "@/components/admin-club/news-form-dialog";
import {
  deleteNews,
  toggleNewsPublished,
} from "@/app/admin/club/[clubId]/noticias-actions";
import type { NewsCategory, NewsItem } from "@/lib/clubs";
import { formatClubDateTime } from "@/lib/format";
import { DEFAULT_LOCALE, getAdminClubCopy, type AppLocale } from "@/lib/i18n";
import { DEFAULT_TIME_ZONE } from "@/lib/timezones";
import {
  NEWS_STATUS_LABELS,
  getNewsStatus,
  type NewsFilterStatus,
} from "@/lib/news";
import { buildNewsExcerpt, buildNewsWhatsAppMessage } from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

const STATUS_BADGE_CLASSES = {
  published:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300",
  scheduled:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300",
  draft:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300",
} as const;

export function NewsManager({
  clubId,
  clubName,
  clubSlug,
  clubLocale = DEFAULT_LOCALE,
  clubTimezone = DEFAULT_TIME_ZONE,
  categories,
  news,
  maxCategories,
  maxNews,
}: {
  clubId: string;
  clubName: string;
  clubSlug: string;
  clubLocale?: AppLocale;
  clubTimezone?: string;
  categories: NewsCategory[];
  news: NewsItem[];
  maxCategories: number | null;
  maxNews: number | null;
}) {
  const router = useRouter();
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
      toast.success(result.message ?? "Estado actualizado.");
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
      toast.success("¡Mensaje de WhatsApp copiado!");
      setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? null : cur));
      }, 2200);
    } catch {
      toast.error("No se pudo copiar al portapapeles.");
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
      toast.success(result.message ?? "Noticia eliminada.");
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
              ? `${totalCount} / ${maxNews} noticias`
              : `${totalCount} ${totalCount === 1 ? "noticia" : "noticias"} · Ilimitadas`}
          </Badge>
          <Badge variant="outline">
            {maxCategories !== null
              ? `${categories.length} / ${maxCategories} categorías`
              : `${categories.length} ${categories.length === 1 ? "categoría" : "categorías"}`}
          </Badge>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            onClick={() => setCategoriesOpen(true)}
          >
            <Tag />
            Categorías
          </Button>
          <Button
            type="button"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            disabled={atOrOverLimit || pending}
            onClick={() => setEditing("new")}
          >
            <Plus />
            Nueva noticia
          </Button>
        </div>
      </div>

      {overLimit ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Tenés <strong>{totalCount}</strong> noticias cargadas y tu plan
            actual permite hasta <strong>{maxNews}</strong>. Podés ver, editar,
            despublicar y eliminar existentes, pero no crear nuevas hasta quedar
            debajo del límite o pasar al Plan Pro.
          </span>
        </div>
      ) : atOrOverLimit ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Alcanzaste el tope de <strong>{maxNews}</strong> noticias del Plan
            Básico. Eliminá una noticia para crear otra o pasá al Plan Pro.
          </span>
        </div>
      ) : null}

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por título, resumen o etiqueta…"
                className="min-h-10 pl-8"
                aria-label="Buscar noticias"
              />
            </div>

            <NativeSelect
              className="min-h-10 lg:w-48"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filtrar por categoría"
            >
              <option value="">Todas las categorías</option>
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
              aria-label="Filtrar por estado"
            >
              <option value="all">Todos los estados</option>
              <option value="published">Publicadas</option>
              <option value="scheduled">Programadas</option>
              <option value="draft">Borradores</option>
            </NativeSelect>

            <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm whitespace-nowrap">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
              />
              Solo destacadas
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
                Limpiar filtros
              </Button>
            )}
          </div>

          {filtered.length === 0 ? (
            totalCount === 0 ? (
              <AdminEmptyState
                icon={Newspaper}
                title="Todavía no cargaste noticias"
                description="Publicá novedades, crónicas de partidos o comunicados institucionales para tu comunidad."
                action={
                  <Button
                    type="button"
                    className="min-h-11 sm:min-h-9"
                    disabled={atOrOverLimit || pending}
                    onClick={() => setEditing("new")}
                  >
                    <Plus />
                    Crear primera noticia
                  </Button>
                }
              />
            ) : (
              <AdminEmptyState
                icon={Search}
                title="No encontramos noticias con esos filtros"
                description="Probá limpiar la búsqueda o cambiar el estado y la categoría."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 sm:min-h-9"
                    onClick={clearFilters}
                  >
                    <X />
                    Limpiar filtros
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

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center"
                  >
                    <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-44">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          Sin portada
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={cn(STATUS_BADGE_CLASSES[status])}
                        >
                          {NEWS_STATUS_LABELS[status]}
                        </Badge>
                        {item.is_featured && (
                          <Badge
                            variant="outline"
                            className="gap-1 border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                          >
                            <Star className="size-3 fill-amber-500 text-amber-500" />
                            Destacada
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
                            ? formatClubDateTime(item.published_at, clubTimezone, clubLocale)
                            : `${getAdminClubCopy(clubLocale).news.createdPrefix} ${formatClubDateTime(item.created_at, clubTimezone, clubLocale)}`}
                        </span>
                        {item.tags.length > 0 && (
                          <span className="truncate">
                            · {item.tags.map((t) => `#${t}`).join(" ")}
                          </span>
                        )}
                        {!isPubliclyVisible && (
                          <span className="text-[11px] italic text-muted-foreground/80">
                            · Difusión disponible al publicar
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
                            Difundir
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>
                                Difusión y placas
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
                                {isCopied
                                  ? "¡Copiado!"
                                  : "Copiar texto WhatsApp"}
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
                                Ver en el sitio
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
                                Placa WhatsApp / FB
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
                                Placa Instagram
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
                          item.is_published
                            ? "Pasar a borrador"
                            : "Publicar noticia"
                        }
                      >
                        {item.is_published ? <EyeOff /> : <Eye />}
                        {item.is_published ? "Despublicar" : "Publicar"}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-11 sm:min-h-8"
                        onClick={() => setEditing(item)}
                      >
                        <Pencil />
                        Editar
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-11 text-destructive sm:size-8"
                        disabled={pending}
                        onClick={() => setDeleting(item)}
                        aria-label={`Eliminar ${item.title}`}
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
            <AlertDialogTitle>¿Eliminar esta noticia?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará{" "}
              <strong className="text-foreground">{deleting?.title}</strong> y
              su imagen de portada.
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
    </div>
  );
}
