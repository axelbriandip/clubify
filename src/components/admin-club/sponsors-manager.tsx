"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ExternalLink,
  Loader2,
  Megaphone,
  Pencil,
  Plus,
  Sparkles,
  Tag,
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
import { ImageUpload } from "@/components/admin-club/image-upload";
import {
  createSponsor,
  createSponsorCategory,
  deleteSponsor,
  deleteSponsorCategory,
  moveSponsor,
  moveSponsorCategory,
  updateSponsor,
  updateSponsorCategory,
} from "@/app/admin/club/[clubId]/phase4-actions";
import type { PlanType, Sponsor, SponsorCategory } from "@/lib/clubs";
import { sanitizeExternalHttpUrl } from "@/lib/public-helpers";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

function CategoryDialog({
  clubId,
  category,
  suggestedName,
  open,
  onOpenChange,
}: {
  clubId: string;
  category: SponsorCategory | null;
  suggestedName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = category
        ? await updateSponsorCategory(clubId, category.id, formData)
        : await createSponsorCategory(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Categoría guardada.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar categoría" : "Nueva categoría de sponsors"}
          </DialogTitle>
          <DialogDescription>
            Agrupa a tus auspiciantes (ej: Main Sponsor, Oro, Plata, Sponsors
            Oficiales).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sc-name">Nombre *</Label>
            <Input
              id="sc-name"
              name="name"
              required
              defaultValue={category?.name ?? suggestedName ?? ""}
              placeholder="Ej: Main Sponsor, Oro, Sponsors Oficiales"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {category ? "Guardar cambios" : "Crear categoría"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SponsorDialog({
  clubId,
  sponsor,
  categories,
  maxCategories,
  open,
  onOpenChange,
}: {
  clubId: string;
  sponsor: Sponsor | null;
  categories: SponsorCategory[];
  maxCategories: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [catPending, startCatTransition] = useTransition();

  const [localCategories, setLocalCategories] =
    useState<SponsorCategory[]>(categories);

  useEffect(() => {
    setLocalCategories((prev) => {
      const byId = new Map(categories.map((c) => [c.id, c]));
      for (const c of prev) {
        if (!byId.has(c.id)) byId.set(c.id, c);
      }
      return Array.from(byId.values());
    });
  }, [categories]);

  const [categoryId, setCategoryId] = useState(
    sponsor?.sponsor_category_id ?? (categories[0]?.id ?? "")
  );
  const [logoUrl, setLogoUrl] = useState<string | null>(
    sponsor?.logo_url ?? null
  );
  const [catInlineOpen, setCatInlineOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const sessionUploadsRef = useRef<string[]>([]);

  const canAddCategoryInline = localCategories.length < maxCategories;

  async function handleCancel() {
    if (sessionUploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        sessionUploadsRef.current,
        clubId,
        "sponsors"
      );
      sessionUploadsRef.current = [];
    }
    onOpenChange(false);
  }

  function handleSaveInlineCategory() {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      toast.error("El nombre de la categoría es obligatorio.");
      return;
    }
    const formData = new FormData();
    formData.set("name", trimmed);
    startCatTransition(async () => {
      const result = await createSponsorCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Categoría creada.");
      if (result.data) {
        const created = result.data;
        setLocalCategories((prev) => [
          ...prev.filter((c) => c.id !== created.id),
          created,
        ]);
        setCategoryId(created.id);
      }
      setNewCatName("");
      setCatInlineOpen(false);
      router.refresh();
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!categoryId) {
      toast.error("Seleccioná o creá una categoría para el sponsor.");
      return;
    }
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = sponsor
        ? await updateSponsor(clubId, sponsor.id, formData)
        : await createSponsor(clubId, formData);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      sessionUploadsRef.current = [];
      toast.success(result.message ?? "Sponsor guardado.");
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
            {sponsor ? "Editar sponsor" : "Nuevo sponsor"}
          </DialogTitle>
          <DialogDescription>
            Cargá el logo y la categoría del auspiciante.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sp-name">Nombre *</Label>
            <Input
              id="sp-name"
              name="name"
              required
              defaultValue={sponsor?.name ?? ""}
              placeholder="Ej: Empresa S.A."
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sp-category">Categoría *</Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={!canAddCategoryInline}
                onClick={() => setCatInlineOpen((v) => !v)}
                title={
                  canAddCategoryInline
                    ? "Crear nueva categoría"
                    : `Límite de ${maxCategories} categorías alcanzado`
                }
              >
                <Plus className="size-3" />
                Nueva
              </Button>
            </div>
            <NativeSelect
              id="sp-category"
              name="sponsor_category_id"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Seleccioná una categoría…</option>
              {localCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>

            {catInlineOpen && (
              <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                <Input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Ej: Main Sponsor, Sponsors Oficiales…"
                  aria-label="Nueva categoría de sponsor"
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
                    Cancelar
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
                    Guardar
                  </Button>
                </div>
              </div>
            )}
          </div>

          <ImageUpload
            clubId={clubId}
            module="sponsors"
            name="logo_url"
            label="Logo (PNG con fondo transparente recomendado)"
            value={logoUrl}
            savedUrl={sponsor?.logo_url ?? null}
            onChange={setLogoUrl}
            onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
            previewTone="light"
            hint="PNG, JPG o WEBP hasta 5 MB."
          />

          <div className="space-y-1.5">
            <Label htmlFor="sp-web">Sitio web o red (opcional)</Label>
            <Input
              id="sp-web"
              name="website_url"
              type="url"
              defaultValue={sponsor?.website_url ?? ""}
              placeholder="https://..."
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void handleCancel()}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {sponsor ? "Guardar cambios" : "Agregar sponsor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SponsorsManager({
  clubId,
  planType,
  categories,
  sponsors,
  maxCategories,
  maxSponsors,
}: {
  clubId: string;
  planType: PlanType;
  categories: SponsorCategory[];
  sponsors: Sponsor[];
  maxCategories: number;
  maxSponsors: number;
}) {
  const router = useRouter();
  const [catDialog, setCatDialog] = useState<
    { mode: "new"; suggested?: string } | { mode: "edit"; category: SponsorCategory } | null
  >(null);
  const [deletingCat, setDeletingCat] = useState<SponsorCategory | null>(null);
  const [sponsorDialog, setSponsorDialog] = useState<Sponsor | "new" | null>(
    null
  );
  const [deletingSponsor, setDeletingSponsor] = useState<Sponsor | null>(null);
  const [pending, startTransition] = useTransition();

  const catCount = categories.length;
  const spCount = sponsors.length;
  const catAtLimit = catCount >= maxCategories;
  const catOverLimit = catCount > maxCategories;
  const spAtLimit = spCount >= maxSponsors;
  const spOverLimit = spCount > maxSponsors;

  const sponsorsByCategory = new Map<string | null, Sponsor[]>();
  for (const s of sponsors) {
    const key = s.sponsor_category_id ?? null;
    const list = sponsorsByCategory.get(key) ?? [];
    list.push(s);
    sponsorsByCategory.set(key, list);
  }
  const uncategorized = sponsorsByCategory.get(null) ?? [];

  function handleQuickCreateBasico() {
    const formData = new FormData();
    formData.set("name", "Sponsors Oficiales");
    startTransition(async () => {
      const result = await createSponsorCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Categoría “Sponsors Oficiales” creada.");
      router.refresh();
    });
  }

  function onMoveCat(id: string, dir: "up" | "down") {
    startTransition(async () => {
      const result = await moveSponsorCategory(clubId, id, dir);
      if (!result.ok) toast.error(result.error);
      else router.refresh();
    });
  }

  function onMoveSponsor(
    id: string,
    catId: string | null,
    dir: "up" | "down"
  ) {
    startTransition(async () => {
      const result = await moveSponsor(clubId, id, catId, dir);
      if (!result.ok) toast.error(result.error);
      else router.refresh();
    });
  }

  function confirmDeleteCategory() {
    if (!deletingCat) return;
    const id = deletingCat.id;
    startTransition(async () => {
      const result = await deleteSponsorCategory(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        setDeletingCat(null);
        return;
      }
      toast.success(result.message ?? "Categoría eliminada.");
      setDeletingCat(null);
      router.refresh();
    });
  }

  function confirmDeleteSponsor() {
    if (!deletingSponsor) return;
    const id = deletingSponsor.id;
    startTransition(async () => {
      const result = await deleteSponsor(clubId, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Sponsor eliminado.");
      setDeletingSponsor(null);
      router.refresh();
    });
  }

  function renderSponsorCard(s: Sponsor, idx: number, list: Sponsor[]) {
    const safeUrl = sanitizeExternalHttpUrl(s.website_url);

    return (
      <div
        key={s.id}
        className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs"
      >
        <div className="space-y-3">
          <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-4 dark:border-slate-300/60 dark:bg-slate-100">
            {s.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.logo_url}
                alt={s.name}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-xs font-medium text-slate-500">
                Sin logo cargado
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-semibold text-foreground">{s.name}</p>
              <Badge variant="outline" className="shrink-0">
                #{idx + 1}
              </Badge>
            </div>

            {safeUrl ? (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="size-3 shrink-0" />
                <span className="truncate">{safeUrl}</span>
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">Sin sitio web</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-border/60 pt-3">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="size-10 sm:size-8"
              disabled={idx === 0 || pending}
              onClick={() => onMoveSponsor(s.id, s.sponsor_category_id, "up")}
              title="Mover antes"
              aria-label="Mover sponsor antes"
            >
              <ArrowLeft />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="size-10 sm:size-8"
              disabled={idx === list.length - 1 || pending}
              onClick={() => onMoveSponsor(s.id, s.sponsor_category_id, "down")}
              title="Mover después"
              aria-label="Mover sponsor después"
            >
              <ArrowRight />
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-8"
              onClick={() => setSponsorDialog(s)}
            >
              <Pencil />
              Editar
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-10 text-destructive sm:size-8"
              disabled={pending}
              onClick={() => setDeletingSponsor(s)}
              title="Eliminar"
              aria-label="Eliminar sponsor"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={spAtLimit ? "outline" : "secondary"}>
            {spCount} / {maxSponsors} sponsors
          </Badge>
          <Badge variant={catAtLimit ? "outline" : "secondary"}>
            {catCount} / {maxCategories}{" "}
            {maxCategories === 1 ? "categoría" : "categorías"}
          </Badge>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            onClick={() => setCatDialog({ mode: "new" })}
            disabled={catAtLimit || pending}
          >
            <Tag />
            Nueva categoría
          </Button>
          <Button
            type="button"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            onClick={() => setSponsorDialog("new")}
            disabled={spAtLimit || pending}
          >
            <Plus />
            Agregar sponsor
          </Button>
        </div>
      </div>

      {(catOverLimit || spOverLimit) ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Tu club supera los límites del plan actual (
            {catOverLimit ? `Categorías: ${catCount}/${maxCategories}` : ""}
            {catOverLimit && spOverLimit ? " · " : ""}
            {spOverLimit ? `Sponsors: ${spCount}/${maxSponsors}` : ""}). Podés
            ver, editar, reordenar y eliminar los existentes, pero no cargar
            nuevos hasta quedar debajo del tope o pasar al Plan Pro.
          </span>
        </div>
      ) : (catAtLimit || spAtLimit) ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {spAtLimit && catAtLimit
              ? `Alcanzaste el tope de ${maxSponsors} sponsors y ${maxCategories} ${maxCategories === 1 ? "categoría" : "categorías"} de tu plan actual.`
              : spAtLimit
                ? `Alcanzaste el tope de ${maxSponsors} sponsors de tu plan actual.`
                : `Alcanzaste el tope de ${maxCategories} ${maxCategories === 1 ? "categoría" : "categorías"} de tu plan actual.`}{" "}
            Podés editar o eliminar los existentes, o pasar al Plan Pro para ampliar los límites.
          </span>
        </div>
      ) : null}

      {/* Categorías */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Categorías / Niveles</CardTitle>
                <Badge variant={catAtLimit ? "outline" : "secondary"}>
                  {catCount} / {maxCategories}
                </Badge>
              </div>
              <CardDescription>
                Definí los niveles o agrupaciones para mostrar arriba del footer.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-9"
              onClick={() => setCatDialog({ mode: "new" })}
              disabled={catAtLimit || pending}
            >
              <Plus />
              Nueva categoría
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {catCount === 0 ? (
            <AdminEmptyState
              icon={Tag}
              title="Todavía no creaste categorías de sponsors"
              description="Creá al menos un nivel (ej: Sponsors Oficiales o Main Sponsor) para organizar tus auspiciantes."
              action={
                <>
                  {planType === "BASICO" && (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 sm:min-h-9"
                      disabled={pending}
                      onClick={handleQuickCreateBasico}
                    >
                      <Sparkles />
                      Crear “Sponsors Oficiales”
                    </Button>
                  )}
                  <Button
                    type="button"
                    className="min-h-11 sm:min-h-9"
                    onClick={() =>
                      setCatDialog({
                        mode: "new",
                        suggested:
                          planType === "BASICO"
                            ? "Sponsors Oficiales"
                            : "Main Sponsor",
                      })
                    }
                  >
                    <Plus />
                    Crear categoría
                  </Button>
                </>
              }
            />
          ) : (
            <div className="space-y-2">
              {categories.map((cat, idx) => {
                const countInCat = (sponsorsByCategory.get(cat.id) ?? []).length;
                return (
                  <div
                    key={cat.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Badge variant="outline">#{idx + 1}</Badge>
                      <span className="truncate font-medium text-foreground">
                        {cat.name}
                      </span>
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        {countInCat}{" "}
                        {countInCat === 1 ? "sponsor" : "sponsors"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        className="size-10 sm:size-8"
                        disabled={idx === 0 || pending}
                        onClick={() => onMoveCat(cat.id, "up")}
                        title="Subir"
                        aria-label="Subir categoría"
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        className="size-10 sm:size-8"
                        disabled={idx === catCount - 1 || pending}
                        onClick={() => onMoveCat(cat.id, "down")}
                        title="Bajar"
                        aria-label="Bajar categoría"
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-10 sm:min-h-8"
                        onClick={() =>
                          setCatDialog({ mode: "edit", category: cat })
                        }
                      >
                        <Pencil />
                        Editar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-10 text-destructive sm:size-8"
                        disabled={pending}
                        onClick={() => setDeletingCat(cat)}
                        title="Eliminar"
                        aria-label="Eliminar categoría"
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

      {/* Sponsors agrupados */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Sponsors</CardTitle>
                <Badge variant={spAtLimit ? "outline" : "secondary"}>
                  {spCount} / {maxSponsors}
                </Badge>
              </div>
              <CardDescription>
                Logos agrupados por categoría y ordenados según aparecerán en el
                carrusel público.
              </CardDescription>
            </div>
            <Button
              type="button"
              className="min-h-10 sm:min-h-9"
              onClick={() => setSponsorDialog("new")}
              disabled={spAtLimit || pending}
            >
              <Plus />
              Agregar sponsor
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {spCount === 0 ? (
            <AdminEmptyState
              icon={Megaphone}
              title="Todavía no cargaste sponsors"
              description={
                catCount === 0
                  ? "Creá una categoría arriba o directamente al agregar tu primer auspiciante."
                  : "Sumá los logos y sitios web de tus auspiciantes para mostrarlos en el sitio."
              }
              action={
                <Button
                  type="button"
                  className="min-h-11 sm:min-h-9"
                  disabled={spAtLimit || pending}
                  onClick={() => setSponsorDialog("new")}
                >
                  <Plus />
                  Agregar primer sponsor
                </Button>
              }
            />
          ) : (
            <>
              {categories.map((cat) => {
                const list = sponsorsByCategory.get(cat.id) ?? [];
                return (
                  <div key={cat.id} className="space-y-3">
                    <div className="flex items-center gap-2 border-b border-border pb-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {cat.name}
                      </h3>
                      <Badge variant="outline">{list.length}</Badge>
                    </div>
                    {list.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-5 text-center text-xs text-muted-foreground">
                        Sin sponsors asignados en esta categoría.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map((s, idx) => renderSponsorCard(s, idx, list))}
                      </div>
                    )}
                  </div>
                );
              })}

              {uncategorized.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-border pb-2">
                    <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                      Sin categoría
                    </h3>
                    <Badge variant="outline">{uncategorized.length}</Badge>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {uncategorized.map((s, idx) =>
                      renderSponsorCard(s, idx, uncategorized)
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {catDialog && (
        <CategoryDialog
          key={catDialog.mode === "edit" ? catDialog.category.id : "new-cat"}
          clubId={clubId}
          category={catDialog.mode === "edit" ? catDialog.category : null}
          suggestedName={catDialog.mode === "new" ? catDialog.suggested : undefined}
          open
          onOpenChange={(o) => !o && setCatDialog(null)}
        />
      )}

      {sponsorDialog && (
        <SponsorDialog
          key={sponsorDialog === "new" ? "new-sp" : sponsorDialog.id}
          clubId={clubId}
          sponsor={sponsorDialog === "new" ? null : sponsorDialog}
          categories={categories}
          maxCategories={maxCategories}
          open
          onOpenChange={(o) => !o && setSponsorDialog(null)}
        />
      )}

      <AlertDialog
        open={!!deletingCat}
        onOpenChange={(o) => !o && setDeletingCat(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar categoría?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará la categoría{" "}
              <strong className="text-foreground">{deletingCat?.name}</strong>.
              Solo se puede eliminar si no tiene sponsors asignados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDeleteCategory}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deletingSponsor}
        onOpenChange={(o) => !o && setDeletingSponsor(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar sponsor?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará{" "}
              <strong className="text-foreground">
                {deletingSponsor?.name}
              </strong>{" "}
              y su logo del almacenamiento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDeleteSponsor}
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
