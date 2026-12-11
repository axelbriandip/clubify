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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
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
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import { cn } from "@/lib/utils";
import type { AppLocale } from "@/lib/i18n/types";
import { sanitizeExternalHttpUrl } from "@/lib/public-helpers";
import { removeManagedAssets } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const SPONSORS_EXTRA: Record<
  AppLocale,
  {
    catSavedToast: string;
    catEditTitle: string;
    catNewTitle: string;
    catDesc: string;
    catNameLabel: string;
    catNamePlaceholder: string;
    catNameRequired: string;
    catCreatedToast: string;
    selectCatError: string;
    spSavedToast: string;
    spEditTitle: string;
    spNewTitle: string;
    spDesc: string;
    spNameLabel: string;
    spNamePlaceholder: string;
    catRequiredLabel: string;
    newCatBtn: string;
    createCatTitle: string;
    catLimitTitle: (max: number) => string;
    selectCatOpt: string;
    inlineCatPlaceholder: string;
    inlineCatAria: string;
    logoLabel: string;
    logoHint: string;
    webLabel: string;
    officialSponsorsName: string;
    quickCatCreated: string;
    catDeletedToast: string;
    spDeletedToast: string;
    noLogo: string;
    noWebsite: string;
    moveBefore: string;
    moveAfter: string;
    catSingular: string;
    catPlural: string;
    newCatBtnLabel: string;
    categoriesBtnLabel: (n: number) => string;
    overLimitPre: string;
    overLimitCats: (c: number, m: number) => string;
    overLimitSponsors: (c: number, m: number) => string;
    overLimitPost: string;
    atLimitBoth: (ms: number, mc: number, catWord: string) => string;
    atLimitSponsors: (ms: number) => string;
    atLimitCats: (mc: number, catWord: string) => string;
    atLimitHint: string;
    levelsTitle: string;
    levelsDesc: string;
    emptyCatsTitle: string;
    emptyCatsDesc: string;
    quickCreateBtn: string;
    createCatBtn: string;
    moveUp: string;
    moveDown: string;
    sponsorsCardDesc: string;
    emptySpNoCatDesc: string;
    emptySpWithCatDesc: string;
    addFirstSpBtn: string;
    emptyInCat: string;
    uncategorizedTitle: string;
    deleteCatTitle: string;
    deleteCatPre: string;
    deleteCatPost: string;
    deleteSpTitle: string;
    deleteSpPre: string;
    deleteSpPost: string;
  }
> = {
  "es-AR": {
    catSavedToast: "Categoría guardada.",
    catEditTitle: "Editar categoría",
    catNewTitle: "Nueva categoría de sponsors",
    catDesc:
      "Agrupa a tus auspiciantes (ej: Main Sponsor, Oro, Plata, Sponsors Oficiales).",
    catNameLabel: "Nombre *",
    catNamePlaceholder: "Ej: Main Sponsor, Oro, Sponsors Oficiales",
    catNameRequired: "El nombre de la categoría es obligatorio.",
    catCreatedToast: "Categoría creada.",
    selectCatError: "Seleccioná o creá una categoría para el sponsor.",
    spSavedToast: "Sponsor guardado.",
    spEditTitle: "Editar sponsor",
    spNewTitle: "Nuevo sponsor",
    spDesc: "Cargá el logo y la categoría del auspiciante.",
    spNameLabel: "Nombre *",
    spNamePlaceholder: "Ej: Empresa S.A.",
    catRequiredLabel: "Categoría *",
    newCatBtn: "Nueva",
    createCatTitle: "Crear nueva categoría",
    catLimitTitle: (max) => `Límite de ${max} categorías alcanzado`,
    selectCatOpt: "Seleccioná una categoría…",
    inlineCatPlaceholder: "Ej: Main Sponsor, Sponsors Oficiales…",
    inlineCatAria: "Nueva categoría de sponsor",
    logoLabel: "Logo (PNG con fondo transparente recomendado)",
    logoHint: "PNG, JPG o WEBP hasta 5 MB.",
    webLabel: "Sitio web o red (opcional)",
    officialSponsorsName: "Sponsors Oficiales",
    quickCatCreated: "Categoría “Sponsors Oficiales” creada.",
    catDeletedToast: "Categoría eliminada.",
    spDeletedToast: "Sponsor eliminado.",
    noLogo: "Sin logo cargado",
    noWebsite: "Sin sitio web",
    moveBefore: "Mover antes",
    moveAfter: "Mover después",
    catSingular: "categoría",
    catPlural: "categorías",
    newCatBtnLabel: "Nueva categoría",
    categoriesBtnLabel: (n) => `Categorías (${n})`,
    overLimitPre: "Tu club supera los límites del plan actual (",
    overLimitCats: (c, m) => `Categorías: ${c}/${m}`,
    overLimitSponsors: (c, m) => `Sponsors: ${c}/${m}`,
    overLimitPost:
      "). Podés ver, editar, reordenar y eliminar los existentes, pero no cargar nuevos hasta quedar debajo del tope o ampliar tu plan.",
    atLimitBoth: (ms, mc, catWord) =>
      `Alcanzaste el tope de ${ms} sponsors y ${mc} ${catWord} de tu plan actual.`,
    atLimitSponsors: (ms) =>
      `Alcanzaste el tope de ${ms} sponsors de tu plan actual.`,
    atLimitCats: (mc, catWord) =>
      `Alcanzaste el tope de ${mc} ${catWord} de tu plan actual.`,
    atLimitHint:
      "Podés editar o eliminar los existentes, o ampliar tu plan para aumentar los límites.",
    levelsTitle: "Categorías / Niveles",
    levelsDesc: "Definí los niveles o agrupaciones para mostrar arriba del footer.",
    emptyCatsTitle: "Todavía no creaste categorías de sponsors",
    emptyCatsDesc:
      "Creá al menos un nivel (ej: Sponsors Oficiales o Main Sponsor) para organizar tus auspiciantes.",
    quickCreateBtn: "Crear “Sponsors Oficiales”",
    createCatBtn: "Crear categoría",
    moveUp: "Subir",
    moveDown: "Bajar",
    sponsorsCardDesc:
      "Logos agrupados por categoría y ordenados según aparecerán en el carrusel público.",
    emptySpNoCatDesc:
      "Creá una categoría arriba o directamente al agregar tu primer auspiciante.",
    emptySpWithCatDesc:
      "Sumá los logos y sitios web de tus auspiciantes para mostrarlos en el sitio.",
    addFirstSpBtn: "Agregar primer sponsor",
    emptyInCat: "Sin sponsors asignados en esta categoría.",
    uncategorizedTitle: "Sin categoría",
    deleteCatTitle: "¿Eliminar categoría?",
    deleteCatPre: "Se eliminará la categoría",
    deleteCatPost: "Solo se puede eliminar si no tiene sponsors asignados.",
    deleteSpTitle: "¿Eliminar sponsor?",
    deleteSpPre: "Se eliminará",
    deleteSpPost: "y su logo del almacenamiento.",
  },
  "es-ES": {
    catSavedToast: "Categoría guardada.",
    catEditTitle: "Editar categoría",
    catNewTitle: "Nueva categoría de patrocinadores",
    catDesc:
      "Agrupa a tus patrocinadores (ej: Patrocinador Principal, Oro, Plata, Oficiales).",
    catNameLabel: "Nombre *",
    catNamePlaceholder: "Ej: Patrocinador Principal, Oro, Oficiales",
    catNameRequired: "El nombre de la categoría es obligatorio.",
    catCreatedToast: "Categoría creada.",
    selectCatError: "Selecciona o crea una categoría para el patrocinador.",
    spSavedToast: "Patrocinador guardado.",
    spEditTitle: "Editar patrocinador",
    spNewTitle: "Nuevo patrocinador",
    spDesc: "Sube el logotipo y la categoría del patrocinador.",
    spNameLabel: "Nombre *",
    spNamePlaceholder: "Ej: Empresa S.L.",
    catRequiredLabel: "Categoría *",
    newCatBtn: "Nueva",
    createCatTitle: "Crear nueva categoría",
    catLimitTitle: (max) => `Límite de ${max} categorías alcanzado`,
    selectCatOpt: "Selecciona una categoría…",
    inlineCatPlaceholder: "Ej: Patrocinador Principal, Oficiales…",
    inlineCatAria: "Nueva categoría de patrocinador",
    logoLabel: "Logotipo (PNG con fondo transparente recomendado)",
    logoHint: "PNG, JPG o WEBP hasta 5 MB.",
    webLabel: "Sitio web o red (opcional)",
    officialSponsorsName: "Patrocinadores Oficiales",
    quickCatCreated: "Categoría “Patrocinadores Oficiales” creada.",
    catDeletedToast: "Categoría eliminada.",
    spDeletedToast: "Patrocinador eliminado.",
    noLogo: "Sin logotipo",
    noWebsite: "Sin sitio web",
    moveBefore: "Mover antes",
    moveAfter: "Mover después",
    catSingular: "categoría",
    catPlural: "categorías",
    newCatBtnLabel: "Nueva categoría",
    categoriesBtnLabel: (n) => `Categorías (${n})`,
    overLimitPre: "Tu club supera los límites del plan actual (",
    overLimitCats: (c, m) => `Categorías: ${c}/${m}`,
    overLimitSponsors: (c, m) => `Patrocinadores: ${c}/${m}`,
    overLimitPost:
      "). Puedes ver, editar, reordenar y eliminar los existentes, pero no añadir nuevos hasta quedar por debajo del límite o ampliar tu plan.",
    atLimitBoth: (ms, mc, catWord) =>
      `Has alcanzado el límite de ${ms} patrocinadores y ${mc} ${catWord} de tu plan actual.`,
    atLimitSponsors: (ms) =>
      `Has alcanzado el límite de ${ms} patrocinadores de tu plan actual.`,
    atLimitCats: (mc, catWord) =>
      `Has alcanzado el límite de ${mc} ${catWord} de tu plan actual.`,
    atLimitHint:
      "Puedes editar o eliminar los existentes, o ampliar tu plan para aumentar los límites.",
    levelsTitle: "Categorías / Niveles",
    levelsDesc: "Define los niveles o grupos para mostrar encima del pie de página.",
    emptyCatsTitle: "Todavía no has creado categorías",
    emptyCatsDesc:
      "Crea al menos un nivel (ej: Patrocinadores Oficiales o Principal) para organizar tus patrocinadores.",
    quickCreateBtn: "Crear “Patrocinadores Oficiales”",
    createCatBtn: "Crear categoría",
    moveUp: "Subir",
    moveDown: "Bajar",
    sponsorsCardDesc:
      "Logotipos agrupados por categoría y ordenados según aparecerán en el carrusel público.",
    emptySpNoCatDesc:
      "Crea una categoría arriba o directamente al añadir tu primer patrocinador.",
    emptySpWithCatDesc:
      "Añade los logotipos y sitios web de tus patrocinadores para mostrarlos en el sitio.",
    addFirstSpBtn: "Añadir primer patrocinador",
    emptyInCat: "Sin patrocinadores asignados en esta categoría.",
    uncategorizedTitle: "Sin categoría",
    deleteCatTitle: "¿Eliminar categoría?",
    deleteCatPre: "Se eliminará la categoría",
    deleteCatPost: "Solo se puede eliminar si no tiene patrocinadores asignados.",
    deleteSpTitle: "¿Eliminar patrocinador?",
    deleteSpPre: "Se eliminará",
    deleteSpPost: "y su logotipo del almacenamiento.",
  },
  en: {
    catSavedToast: "Category saved.",
    catEditTitle: "Edit category",
    catNewTitle: "New sponsor category",
    catDesc:
      "Group your sponsors (e.g. Main Sponsor, Gold, Silver, Official Sponsors).",
    catNameLabel: "Name *",
    catNamePlaceholder: "e.g. Main Sponsor, Gold, Official Sponsors",
    catNameRequired: "Category name is required.",
    catCreatedToast: "Category created.",
    selectCatError: "Select or create a category for the sponsor.",
    spSavedToast: "Sponsor saved.",
    spEditTitle: "Edit sponsor",
    spNewTitle: "New sponsor",
    spDesc: "Upload the sponsor's logo and select a category.",
    spNameLabel: "Name *",
    spNamePlaceholder: "e.g. Acme Corp.",
    catRequiredLabel: "Category *",
    newCatBtn: "New",
    createCatTitle: "Create new category",
    catLimitTitle: (max) => `Limit of ${max} categories reached`,
    selectCatOpt: "Select a category…",
    inlineCatPlaceholder: "e.g. Main Sponsor, Official Sponsors…",
    inlineCatAria: "New sponsor category",
    logoLabel: "Logo (transparent PNG recommended)",
    logoHint: "PNG, JPG, or WEBP up to 5 MB.",
    webLabel: "Website or social link (optional)",
    officialSponsorsName: "Official Sponsors",
    quickCatCreated: "“Official Sponsors” category created.",
    catDeletedToast: "Category deleted.",
    spDeletedToast: "Sponsor deleted.",
    noLogo: "No logo uploaded",
    noWebsite: "No website",
    moveBefore: "Move earlier",
    moveAfter: "Move later",
    catSingular: "category",
    catPlural: "categories",
    newCatBtnLabel: "New category",
    categoriesBtnLabel: (n) => `Categories (${n})`,
    overLimitPre: "Your club exceeds current plan limits (",
    overLimitCats: (c, m) => `Categories: ${c}/${m}`,
    overLimitSponsors: (c, m) => `Sponsors: ${c}/${m}`,
    overLimitPost:
      "). You can view, edit, reorder, and delete existing items, but cannot add new ones until below the limit or upgraded.",
    atLimitBoth: (ms, mc, catWord) =>
      `You reached the limit of ${ms} sponsors and ${mc} ${catWord} on your current plan.`,
    atLimitSponsors: (ms) =>
      `You reached the limit of ${ms} sponsors on your current plan.`,
    atLimitCats: (mc, catWord) =>
      `You reached the limit of ${mc} ${catWord} on your current plan.`,
    atLimitHint:
      "You can edit or delete existing ones, or upgrade your plan for higher limits.",
    levelsTitle: "Categories / Tiers",
    levelsDesc: "Define tiers or groups to display above the footer.",
    emptyCatsTitle: "No sponsor categories created yet",
    emptyCatsDesc:
      "Create at least one tier (e.g. Official Sponsors or Main Sponsor) to organize your sponsors.",
    quickCreateBtn: "Create “Official Sponsors”",
    createCatBtn: "Create category",
    moveUp: "Move up",
    moveDown: "Move down",
    sponsorsCardDesc:
      "Logos grouped by category and ordered as they will appear in the public carousel.",
    emptySpNoCatDesc:
      "Create a category above or directly when adding your first sponsor.",
    emptySpWithCatDesc:
      "Add logos and website links for your sponsors to display them on the site.",
    addFirstSpBtn: "Add first sponsor",
    emptyInCat: "No sponsors assigned to this category.",
    uncategorizedTitle: "Uncategorized",
    deleteCatTitle: "Delete category?",
    deleteCatPre: "This will delete category",
    deleteCatPost: "Can only be deleted if it has no assigned sponsors.",
    deleteSpTitle: "Delete sponsor?",
    deleteSpPre: "This will delete",
    deleteSpPost: "and its logo from storage.",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = SPONSORS_EXTRA[adminLocale];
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
      toast.success(result.message ?? t.catSavedToast);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {category ? t.catEditTitle : t.catNewTitle}
          </DialogTitle>
          <DialogDescription>{t.catDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sc-name">{t.catNameLabel}</Label>
            <Input
              id="sc-name"
              name="name"
              required
              defaultValue={category?.name ?? suggestedName ?? ""}
              placeholder={t.catNamePlaceholder}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {copy.common.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.save}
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
  maxCategories: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = SPONSORS_EXTRA[adminLocale];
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

  const canAddCategoryInline =
    maxCategories === null || localCategories.length < maxCategories;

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
      toast.error(t.catNameRequired);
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
      toast.success(result.message ?? t.catCreatedToast);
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
      toast.error(t.selectCatError);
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
      toast.success(result.message ?? t.spSavedToast);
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
          <DialogTitle>{sponsor ? t.spEditTitle : t.spNewTitle}</DialogTitle>
          <DialogDescription>{t.spDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sp-name">{t.spNameLabel}</Label>
            <Input
              id="sp-name"
              name="name"
              required
              defaultValue={sponsor?.name ?? ""}
              placeholder={t.spNamePlaceholder}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sp-category">{t.catRequiredLabel}</Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={!canAddCategoryInline}
                onClick={() => setCatInlineOpen((v) => !v)}
                title={
                  canAddCategoryInline
                    ? t.createCatTitle
                    : t.catLimitTitle(maxCategories ?? 0)
                }
              >
                <Plus className="size-3" />
                {t.newCatBtn}
              </Button>
            </div>
            <NativeSelect
              id="sp-category"
              name="sponsor_category_id"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">{t.selectCatOpt}</option>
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
                  placeholder={t.inlineCatPlaceholder}
                  aria-label={t.inlineCatAria}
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

          <ImageUpload
            clubId={clubId}
            module="sponsors"
            name="logo_url"
            label={t.logoLabel}
            value={logoUrl}
            savedUrl={sponsor?.logo_url ?? null}
            onChange={setLogoUrl}
            onSessionUpload={(url) => sessionUploadsRef.current.push(url)}
            previewTone="light"
            hint={t.logoHint}
          />

          <div className="space-y-1.5">
            <Label htmlFor="sp-web">{t.webLabel}</Label>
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
              {copy.common.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.save}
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
  maxCategories: number | null;
  maxSponsors: number | null;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = SPONSORS_EXTRA[adminLocale];
  const [catDialog, setCatDialog] = useState<
    { mode: "new"; suggested?: string } | { mode: "edit"; category: SponsorCategory } | null
  >(null);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [deletingCat, setDeletingCat] = useState<SponsorCategory | null>(null);
  const [sponsorDialog, setSponsorDialog] = useState<Sponsor | "new" | null>(
    null
  );
  const [deletingSponsor, setDeletingSponsor] = useState<Sponsor | null>(null);
  const [pending, startTransition] = useTransition();

  const catCount = categories.length;
  const spCount = sponsors.length;
  const catAtLimit = maxCategories !== null && catCount >= maxCategories;
  const catOverLimit = maxCategories !== null && catCount > maxCategories;
  const spAtLimit = maxSponsors !== null && spCount >= maxSponsors;
  const spOverLimit = maxSponsors !== null && spCount > maxSponsors;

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
    formData.set("name", t.officialSponsorsName);
    startTransition(async () => {
      const result = await createSponsorCategory(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(t.quickCatCreated);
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
      toast.success(result.message ?? t.catDeletedToast);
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
      toast.success(result.message ?? t.spDeletedToast);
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
          <div
            className={cn(
              "flex h-28 w-full items-center justify-center overflow-hidden rounded-lg border p-4",
              s.logo_url
                ? "border-border bg-white dark:border-zinc-300/60 dark:bg-zinc-100"
                : "border-dashed border-border bg-muted/40 dark:border-zinc-700/70 dark:bg-zinc-900/60"
            )}
          >
            {s.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.logo_url}
                alt={s.name}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-xs font-medium text-muted-foreground">
                {t.noLogo}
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
              <p className="text-xs text-muted-foreground">{t.noWebsite}</p>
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
              title={t.moveBefore}
              aria-label={t.moveBefore}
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
              title={t.moveAfter}
              aria-label={t.moveAfter}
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
              {copy.common.edit}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-10 text-destructive sm:size-8"
              disabled={pending}
              onClick={() => setDeletingSponsor(s)}
              title={copy.common.delete}
              aria-label={copy.common.delete}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const catWord = maxCategories === 1 ? t.catSingular : t.catPlural;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={spAtLimit ? "outline" : "secondary"}>
            {maxSponsors !== null
              ? `${spCount} / ${maxSponsors} sponsors`
              : `${spCount} sponsors · ${copy.common.unlimited}`}
          </Badge>
          <Badge variant={catAtLimit ? "outline" : "secondary"}>
            {maxCategories !== null
              ? `${catCount} / ${maxCategories} ${catWord}`
              : `${catCount} ${catWord} · ${copy.common.unlimited}`}
          </Badge>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            onClick={() => setCategoriesModalOpen(true)}
            disabled={pending}
          >
            <Tag />
            {t.categoriesBtnLabel(catCount)}
          </Button>
          <Button
            type="button"
            className="min-h-11 flex-1 sm:min-h-9 sm:flex-none"
            onClick={() => setSponsorDialog("new")}
            disabled={spAtLimit || pending}
          >
            <Plus />
            {copy.sponsorsModule.newSponsorBtn}
          </Button>
        </div>
      </div>

      {(catOverLimit || spOverLimit) ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {t.overLimitPre}
            {catOverLimit && maxCategories !== null
              ? t.overLimitCats(catCount, maxCategories)
              : ""}
            {catOverLimit && spOverLimit ? " · " : ""}
            {spOverLimit && maxSponsors !== null
              ? t.overLimitSponsors(spCount, maxSponsors)
              : ""}
            {t.overLimitPost}
          </span>
        </div>
      ) : (catAtLimit || spAtLimit) ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {spAtLimit &&
            catAtLimit &&
            maxSponsors !== null &&
            maxCategories !== null
              ? t.atLimitBoth(maxSponsors, maxCategories, catWord)
              : spAtLimit && maxSponsors !== null
                ? t.atLimitSponsors(maxSponsors)
                : maxCategories !== null
                  ? t.atLimitCats(maxCategories, catWord)
                  : ""}{" "}
            {t.atLimitHint}
          </span>
        </div>
      ) : null}

      {/* Sponsors agrupados */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>{copy.nav.sponsors}</CardTitle>
                <Badge variant={spAtLimit ? "outline" : "secondary"}>
                  {maxSponsors !== null ? `${spCount} / ${maxSponsors}` : spCount}
                </Badge>
              </div>
              <CardDescription>{t.sponsorsCardDesc}</CardDescription>
            </div>
            <Button
              type="button"
              className="min-h-10 sm:min-h-9"
              onClick={() => setSponsorDialog("new")}
              disabled={spAtLimit || pending}
            >
              <Plus />
              {copy.sponsorsModule.newSponsorBtn}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {spCount === 0 ? (
            <AdminEmptyState
              icon={Megaphone}
              title={copy.sponsorsModule.emptyTitle}
              description={
                catCount === 0 ? t.emptySpNoCatDesc : t.emptySpWithCatDesc
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {catCount === 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 sm:min-h-9"
                      disabled={pending}
                      onClick={() => setCategoriesModalOpen(true)}
                    >
                      <Tag />
                      {t.categoriesBtnLabel(catCount)}
                    </Button>
                  )}
                  <Button
                    type="button"
                    className="min-h-11 sm:min-h-9"
                    disabled={spAtLimit || pending}
                    onClick={() => setSponsorDialog("new")}
                  >
                    <Plus />
                    {t.addFirstSpBtn}
                  </Button>
                </div>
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
                        {t.emptyInCat}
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
                      {t.uncategorizedTitle}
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

      <Dialog open={categoriesModalOpen} onOpenChange={setCategoriesModalOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
              <div className="flex items-center gap-2">
                <DialogTitle>{t.levelsTitle}</DialogTitle>
                <Badge variant={catAtLimit ? "outline" : "secondary"}>
                  {maxCategories !== null ? `${catCount} / ${maxCategories}` : catCount}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-9"
                onClick={() => setCatDialog({ mode: "new" })}
                disabled={catAtLimit || pending}
              >
                <Plus />
                {t.newCatBtnLabel}
              </Button>
            </div>
            <DialogDescription>{t.levelsDesc}</DialogDescription>
          </DialogHeader>

          {catCount === 0 ? (
            <AdminEmptyState
              icon={Tag}
              title={t.emptyCatsTitle}
              description={t.emptyCatsDesc}
              action={
                <>
                  {planType === "BASICO" && (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-10 sm:min-h-9"
                      disabled={pending}
                      onClick={handleQuickCreateBasico}
                    >
                      <Sparkles />
                      {t.quickCreateBtn}
                    </Button>
                  )}
                  <Button
                    type="button"
                    className="min-h-10 sm:min-h-9"
                    onClick={() =>
                      setCatDialog({
                        mode: "new",
                        suggested:
                          planType === "BASICO"
                            ? t.officialSponsorsName
                            : "Main Sponsor",
                      })
                    }
                  >
                    <Plus />
                    {t.createCatBtn}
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
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5"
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
                        className="size-9 sm:size-8"
                        disabled={idx === 0 || pending}
                        onClick={() => onMoveCat(cat.id, "up")}
                        title={t.moveUp}
                        aria-label={t.moveUp}
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        className="size-9 sm:size-8"
                        disabled={idx === catCount - 1 || pending}
                        onClick={() => onMoveCat(cat.id, "down")}
                        title={t.moveDown}
                        aria-label={t.moveDown}
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-9 sm:min-h-8"
                        onClick={() =>
                          setCatDialog({ mode: "edit", category: cat })
                        }
                      >
                        <Pencil />
                        {copy.common.edit}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-9 text-destructive sm:size-8"
                        disabled={pending}
                        onClick={() => setDeletingCat(cat)}
                        title={copy.common.delete}
                        aria-label={copy.common.delete}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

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
            <AlertDialogTitle>{t.deleteCatTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteCatPre}{" "}
              <strong className="text-foreground">{deletingCat?.name}</strong>.{" "}
              {t.deleteCatPost}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {copy.common.cancel}
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDeleteCategory}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              {copy.common.delete}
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
            <AlertDialogTitle>{t.deleteSpTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteSpPre}{" "}
              <strong className="text-foreground">
                {deletingSponsor?.name}
              </strong>{" "}
              {t.deleteSpPost}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {copy.common.cancel}
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDeleteSponsor}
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
