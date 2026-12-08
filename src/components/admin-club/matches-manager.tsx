"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Check,
  Loader2,
  Pencil,
  Plus,
  Shield,
  Sparkles,
  Tag,
  Trash2,
  Trophy,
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
import { MatchCategoriesDialog } from "@/components/admin-club/match-categories-dialog";
import { RivalsDialog } from "@/components/admin-club/rivals-dialog";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  clearMatchSlot,
  createClubRival,
  createMatchCategory,
  upsertMatchSlot,
} from "@/app/admin/club/[clubId]/actions";
import type {
  Club,
  ClubRival,
  MatchCategory,
  MatchSlot,
  MatchType,
} from "@/lib/clubs";
import { formatClubDateTime, toClubDateTimeLocal } from "@/lib/format";
import { getAdminClubCopy, type AppLocale } from "@/lib/i18n";
import { getTimeZoneShortLabel } from "@/lib/timezones";
import { createClient } from "@/lib/supabase/client";
import { removeManagedAssets } from "@/lib/storage";

const MATCHES_EXTRA: Record<
  AppLocale,
  {
    rivalNameRequired: string;
    rivalAdded: string;
    newRivalTitle: string;
    closeQuickRival: string;
    rivalNamePlaceholder: string;
    rivalNameAria: string;
    crestOptional: string;
    imageHint: string;
    catNameRequired: string;
    catCreated: string;
    selectBothSides: string;
    sameSideError: string;
    matchSaved: string;
    slotDialogTitle: (slot: number) => string;
    slotDialogDesc: string;
    typeRequiredLabel: string;
    newCatBtn: string;
    noCategory: string;
    catPlaceholder: string;
    noCatHint: string;
    seasonPlaceholder: string;
    leaguePlaceholder: string;
    tournamentPlaceholder: string;
    stagePlaceholder: string;
    noRivalsHint: string;
    weAreHome: string;
    weAreAway: string;
    clubRequired: string;
    newClubBtn: string;
    selectClub: string;
    ourClubPrefix: string;
    unlinkedSuffix: string;
    goalsLabel: string;
    saveMatchBtn: string;
    slotCleared: string;
    cardTitle: string;
    cardDesc: string;
    upcomingShort: string;
    noCompDetails: string;
    clearSlotBtn: string;
    emptySlotDesc: string;
    configureSlotBtn: (slot: number) => string;
    clearConfirmTitle: (slot: number | null) => string;
    clearConfirmDesc: string;
  }
> = {
  "es-AR": {
    rivalNameRequired: "El nombre del club rival es obligatorio.",
    rivalAdded: "Club rival agregado.",
    newRivalTitle: "Nuevo club rival",
    closeQuickRival: "Cerrar alta rápida de club rival",
    rivalNamePlaceholder: "Nombre del club rival…",
    rivalNameAria: "Nombre del club rival",
    crestOptional: "Escudo (opcional)",
    imageHint: "PNG, JPG o WEBP hasta 5 MB.",
    catNameRequired: "El nombre de la categoría es obligatorio.",
    catCreated: "Categoría creada.",
    selectBothSides: "Seleccioná tanto el equipo local como el visitante.",
    sameSideError: "El equipo local y el visitante no pueden ser el mismo club.",
    matchSaved: "Partido guardado.",
    slotDialogTitle: (slot) => `Bloque de partido #${slot}`,
    slotDialogDesc: "Configurá un resultado reciente o un próximo encuentro.",
    typeRequiredLabel: "Tipo de bloque *",
    newCatBtn: "Nueva",
    noCategory: "Sin categoría",
    catPlaceholder: "Ej: Primera, Reserva…",
    noCatHint: "Creá una categoría con “+ Nueva” o desde “Categorías”.",
    seasonPlaceholder: "Ej: 2026",
    leaguePlaceholder: "Ej: Liga Profesional",
    tournamentPlaceholder: "Ej: Apertura",
    stagePlaceholder: "Ej: Fecha 12 / Semifinal",
    noRivalsHint:
      "Todavía no cargaste clubes rivales. Podés crear uno acá mismo con “+ Nuevo club” o desde “Clubes rivales”.",
    weAreHome: "Somos Local",
    weAreAway: "Somos Visitante",
    clubRequired: "Club *",
    newClubBtn: "Nuevo club",
    selectClub: "Seleccioná un club…",
    ourClubPrefix: "Nuestro club —",
    unlinkedSuffix: "(sin vincular)",
    goalsLabel: "Goles / Tantos",
    saveMatchBtn: "Guardar partido",
    slotCleared: "Bloque vaciado.",
    cardTitle: "Bloque de partidos (3 espacios)",
    cardDesc:
      "Cada espacio se configura de manera independiente: podés combinar últimos resultados y próximos partidos como prefieras.",
    upcomingShort: "Próximo",
    noCompDetails: "Sin detalles de competencia",
    clearSlotBtn: "Vaciar bloque",
    emptySlotDesc: "Espacio vacío sin partido asignado.",
    configureSlotBtn: (slot) => `Configurar bloque #${slot}`,
    clearConfirmTitle: (slot) => `¿Vaciar el bloque de partido #${slot}?`,
    clearConfirmDesc:
      "Se quitará el partido de la portada. Los clubes rivales, las categorías y los escudos oficiales del club se conservan.",
  },
  "es-ES": {
    rivalNameRequired: "El nombre del club rival es obligatorio.",
    rivalAdded: "Club rival añadido.",
    newRivalTitle: "Nuevo club rival",
    closeQuickRival: "Cerrar alta rápida de club rival",
    rivalNamePlaceholder: "Nombre del club rival…",
    rivalNameAria: "Nombre del club rival",
    crestOptional: "Escudo (opcional)",
    imageHint: "PNG, JPG o WEBP hasta 5 MB.",
    catNameRequired: "El nombre de la categoría es obligatorio.",
    catCreated: "Categoría creada.",
    selectBothSides: "Selecciona tanto el equipo local como el visitante.",
    sameSideError: "El equipo local y el visitante no pueden ser el mismo club.",
    matchSaved: "Partido guardado.",
    slotDialogTitle: (slot) => `Bloque de partido #${slot}`,
    slotDialogDesc: "Configura un resultado reciente o un próximo encuentro.",
    typeRequiredLabel: "Tipo de bloque *",
    newCatBtn: "Nueva",
    noCategory: "Sin categoría",
    catPlaceholder: "Ej: Primera, Filial…",
    noCatHint: "Crea una categoría con “+ Nueva” o desde “Categorías”.",
    seasonPlaceholder: "Ej: 2026",
    leaguePlaceholder: "Ej: Primera División",
    tournamentPlaceholder: "Ej: Liga",
    stagePlaceholder: "Ej: Jornada 12 / Semifinal",
    noRivalsHint:
      "Todavía no has añadido clubes rivales. Puedes crear uno aquí mismo con “+ Nuevo club” o desde “Clubes rivales”.",
    weAreHome: "Somos Local",
    weAreAway: "Somos Visitante",
    clubRequired: "Club *",
    newClubBtn: "Nuevo club",
    selectClub: "Selecciona un club…",
    ourClubPrefix: "Nuestro club —",
    unlinkedSuffix: "(sin vincular)",
    goalsLabel: "Goles / Tantos",
    saveMatchBtn: "Guardar partido",
    slotCleared: "Bloque vaciado.",
    cardTitle: "Bloque de partidos (3 espacios)",
    cardDesc:
      "Cada espacio se configura de forma independiente: puedes combinar últimos resultados y próximos partidos como prefieras.",
    upcomingShort: "Próximo",
    noCompDetails: "Sin detalles de competición",
    clearSlotBtn: "Vaciar bloque",
    emptySlotDesc: "Espacio vacío sin partido asignado.",
    configureSlotBtn: (slot) => `Configurar bloque #${slot}`,
    clearConfirmTitle: (slot) => `¿Vaciar el bloque de partido #${slot}?`,
    clearConfirmDesc:
      "Se quitará el partido de la portada. Los clubes rivales, las categorías y los escudos oficiales del club se conservan.",
  },
  en: {
    rivalNameRequired: "Rival club name is required.",
    rivalAdded: "Rival club added.",
    newRivalTitle: "New rival club",
    closeQuickRival: "Close quick rival form",
    rivalNamePlaceholder: "Rival club name…",
    rivalNameAria: "Rival club name",
    crestOptional: "Crest (optional)",
    imageHint: "PNG, JPG, or WEBP up to 5 MB.",
    catNameRequired: "Category name is required.",
    catCreated: "Category created.",
    selectBothSides: "Select both home and away teams.",
    sameSideError: "Home and away teams cannot be the same club.",
    matchSaved: "Match saved.",
    slotDialogTitle: (slot) => `Match block #${slot}`,
    slotDialogDesc: "Configure a recent result or an upcoming fixture.",
    typeRequiredLabel: "Block type *",
    newCatBtn: "New",
    noCategory: "No category",
    catPlaceholder: "e.g. First Team, Reserve…",
    noCatHint: "Create a category with “+ New” or from “Categories”.",
    seasonPlaceholder: "e.g. 2026",
    leaguePlaceholder: "e.g. Premier League",
    tournamentPlaceholder: "e.g. Spring Cup",
    stagePlaceholder: "e.g. Matchday 12 / Semifinal",
    noRivalsHint:
      "No rival clubs yet. You can create one right here with “+ New club” or from “Rival clubs”.",
    weAreHome: "We're Home",
    weAreAway: "We're Away",
    clubRequired: "Club *",
    newClubBtn: "New club",
    selectClub: "Select a club…",
    ourClubPrefix: "Our club —",
    unlinkedSuffix: "(unlinked)",
    goalsLabel: "Goals / Points",
    saveMatchBtn: "Save match",
    slotCleared: "Block cleared.",
    cardTitle: "Match blocks (3 slots)",
    cardDesc:
      "Each slot is configured independently: combine recent results and upcoming fixtures as you prefer.",
    upcomingShort: "Upcoming",
    noCompDetails: "No competition details",
    clearSlotBtn: "Clear block",
    emptySlotDesc: "Empty slot with no match assigned.",
    configureSlotBtn: (slot) => `Configure block #${slot}`,
    clearConfirmTitle: (slot) => `Clear match block #${slot}?`,
    clearConfirmDesc:
      "The match will be removed from home. Rival clubs, categories, and official club crests are preserved.",
  },
};

function TeamLogoPreview({
  url,
  name,
}: {
  url: string | null;
  name: string | null;
}) {
  if (url) {
    return (
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-0.5 dark:border-slate-300/60 dark:bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={name ?? "Escudo"}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-[10px] font-semibold text-muted-foreground">
      {(name ?? "?").slice(0, 2).toUpperCase()}
    </div>
  );
}

function initialSideValue(
  rivalId: string | null | undefined,
  name: string | null | undefined,
  ownNames: string[]
): string {
  if (rivalId) return `rival:${rivalId}`;
  if (!name) return "";
  if (ownNames.includes(name)) return "__self__";
  return "__legacy__";
}

function resolvePreview(
  sideValue: string,
  club: Pick<Club, "name" | "short_name" | "logo_original_url">,
  rivalsById: Map<string, ClubRival>,
  legacy: { name: string | null; logo_url: string | null }
): { name: string; logoUrl: string | null } | null {
  if (!sideValue) return null;
  if (sideValue === "__self__") {
    return {
      name: club.short_name || club.name,
      logoUrl: club.logo_original_url,
    };
  }
  if (sideValue === "__legacy__" && legacy.name) {
    return { name: legacy.name, logoUrl: legacy.logo_url };
  }
  if (sideValue.startsWith("rival:")) {
    const rival = rivalsById.get(sideValue.slice("rival:".length));
    if (rival) return { name: rival.name, logoUrl: rival.logo_url };
  }
  return null;
}

function sortByName<T extends { name: string }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    a.name.localeCompare(b.name, "es", { sensitivity: "base" })
  );
}

function InlineRivalForm({
  clubId,
  onCreated,
  onCancel,
}: {
  clubId: string;
  onCreated: (rival: ClubRival) => void;
  onCancel: () => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = MATCHES_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const uploadsRef = useRef<string[]>([]);

  async function handleCancel() {
    if (uploadsRef.current.length > 0) {
      await removeManagedAssets(
        createClient(),
        uploadsRef.current,
        clubId,
        "rivals"
      );
      uploadsRef.current = [];
    }
    onCancel();
  }

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error(t.rivalNameRequired);
      return;
    }
    const formData = new FormData();
    formData.set("name", trimmed);
    if (logoUrl) formData.set("logo_url", logoUrl);

    startTransition(async () => {
      const result = await createClubRival(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      uploadsRef.current = [];
      toast.success(result.message ?? t.rivalAdded);
      if (result.data) onCreated(result.data);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3 rounded-lg border bg-background p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold">{t.newRivalTitle}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={pending}
          onClick={() => void handleCancel()}
          aria-label={t.closeQuickRival}
        >
          <X />
        </Button>
      </div>
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t.rivalNamePlaceholder}
        aria-label={t.rivalNameAria}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleSave();
          }
        }}
      />
      <ImageUpload
        clubId={clubId}
        module="rivals"
        label={t.crestOptional}
        value={logoUrl}
        onChange={setLogoUrl}
        onSessionUpload={(url) => uploadsRef.current.push(url)}
        previewTone="light"
        hint={t.imageHint}
      />
      <div className="flex justify-end gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => void handleCancel()}
        >
          {copy.common.cancel}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={pending || !name.trim()}
          onClick={handleSave}
        >
          {pending ? <Loader2 className="animate-spin" /> : <Check />}
          {copy.common.save}
        </Button>
      </div>
    </div>
  );
}

function MatchEditorDialog({
  club,
  rivals,
  categories,
  slotOrder,
  match,
  open,
  onOpenChange,
}: {
  club: Pick<Club, "id" | "name" | "short_name" | "logo_original_url" | "locale" | "timezone">;
  rivals: ClubRival[];
  categories: MatchCategory[];
  slotOrder: 1 | 2 | 3;
  match: MatchSlot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = MATCHES_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const [catPending, startCatTransition] = useTransition();

  const [localRivals, setLocalRivals] = useState<ClubRival[]>(() =>
    sortByName(rivals)
  );
  const [localCategories, setLocalCategories] = useState<MatchCategory[]>(() =>
    sortByName(categories)
  );

  useEffect(() => {
    setLocalRivals((prev) => {
      const byId = new Map(rivals.map((r) => [r.id, r]));
      for (const r of prev) {
        if (!byId.has(r.id)) byId.set(r.id, r);
      }
      return sortByName(Array.from(byId.values()));
    });
  }, [rivals]);

  useEffect(() => {
    setLocalCategories((prev) => {
      const byId = new Map(categories.map((c) => [c.id, c]));
      for (const c of prev) {
        if (!byId.has(c.id)) byId.set(c.id, c);
      }
      return sortByName(Array.from(byId.values()));
    });
  }, [categories]);

  const ownName = club.short_name || club.name;
  const ownNames = [club.short_name, club.name].filter((v): v is string =>
    Boolean(v)
  );
  const rivalsById = new Map(localRivals.map((r) => [r.id, r]));

  const [matchType, setMatchType] = useState<MatchType>(
    match?.match_type ?? "PROXIMO"
  );
  const [categoryId, setCategoryId] = useState(
    match?.match_category_id ?? ""
  );
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [rivalFormSide, setRivalFormSide] = useState<"home" | "away" | null>(
    null
  );

  const initHome = initialSideValue(
    match?.home_rival_id,
    match?.home_name,
    ownNames
  );
  const initAway = initialSideValue(
    match?.away_rival_id,
    match?.away_name,
    ownNames
  );

  const [homeSide, setHomeSide] = useState(
    initHome.startsWith("rival:") && !rivalsById.has(initHome.slice(6))
      ? ""
      : initHome
  );
  const [awaySide, setAwaySide] = useState(
    initAway.startsWith("rival:") && !rivalsById.has(initAway.slice(6))
      ? ""
      : initAway
  );

  const [homeGoals, setHomeGoals] = useState(
    match?.home_goals !== null && match?.home_goals !== undefined
      ? String(match.home_goals)
      : ""
  );
  const [awayGoals, setAwayGoals] = useState(
    match?.away_goals !== null && match?.away_goals !== undefined
      ? String(match.away_goals)
      : ""
  );

  const homePreview = resolvePreview(homeSide, club, rivalsById, {
    name: match?.home_name ?? null,
    logo_url: match?.home_logo_url ?? null,
  });
  const awayPreview = resolvePreview(awaySide, club, rivalsById, {
    name: match?.away_name ?? null,
    logo_url: match?.away_logo_url ?? null,
  });

  function handleSaveCategory() {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      toast.error(t.catNameRequired);
      return;
    }
    const formData = new FormData();
    formData.set("name", trimmed);
    startCatTransition(async () => {
      const result = await createMatchCategory(club.id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.catCreated);
      if (result.data) {
        const created = result.data;
        setLocalCategories((prev) =>
          sortByName([...prev.filter((c) => c.id !== created.id), created])
        );
        setCategoryId(created.id);
      }
      setNewCatName("");
      setCatFormOpen(false);
      router.refresh();
    });
  }

  function handleRivalCreated(side: "home" | "away", created: ClubRival) {
    setLocalRivals((prev) =>
      sortByName([...prev.filter((r) => r.id !== created.id), created])
    );
    const value = `rival:${created.id}`;
    if (side === "home") setHomeSide(value);
    else setAwaySide(value);
    setRivalFormSide(null);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!homeSide || !awaySide) {
      toast.error(t.selectBothSides);
      return;
    }
    if (homeSide === awaySide && homeSide !== "__legacy__") {
      toast.error(t.sameSideError);
      return;
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await upsertMatchSlot(club.id, slotOrder, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.matchSaved);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t.slotDialogTitle(slotOrder)}</DialogTitle>
          <DialogDescription>{t.slotDialogDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-type">{t.typeRequiredLabel}</Label>
              <NativeSelect
                id="m-type"
                name="match_type"
                value={matchType}
                onChange={(e) => {
                  const next = e.target.value as MatchType;
                  setMatchType(next);
                  if (next === "PROXIMO") {
                    setHomeGoals("");
                    setAwayGoals("");
                  }
                }}
              >
                <option value="PROXIMO">{copy.inicio.upcomingLabel}</option>
                <option value="RESULTADO">{copy.inicio.resultLabel}</option>
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="m-category">{copy.inicio.categoryLabel}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setCatFormOpen((v) => !v)}
                >
                  <Plus className="size-3" />
                  {t.newCatBtn}
                </Button>
              </div>
              <NativeSelect
                id="m-category"
                name="match_category_id"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">{t.noCategory}</option>
                {localCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
              {catFormOpen && (
                <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                  <Input
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder={t.catPlaceholder}
                    aria-label={t.newCatBtn}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveCategory();
                      } else if (e.key === "Escape") {
                        setCatFormOpen(false);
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
                        setCatFormOpen(false);
                        setNewCatName("");
                      }}
                    >
                      {copy.common.cancel}
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      disabled={catPending || !newCatName.trim()}
                      onClick={handleSaveCategory}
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
              {localCategories.length === 0 && !catFormOpen && (
                <p className="text-[11px] text-muted-foreground">
                  {t.noCatHint}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-date">
                {copy.matches.dateTimeLabel} (
                {getTimeZoneShortLabel(club.timezone, adminLocale)})
              </Label>
              <Input
                id="m-date"
                name="match_date"
                type="datetime-local"
                defaultValue={toClubDateTimeLocal(match?.match_date, club.timezone)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-season">{copy.inicio.seasonLabel}</Label>
              <Input
                id="m-season"
                name="season"
                defaultValue={match?.season ?? ""}
                placeholder={t.seasonPlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-league">{copy.inicio.leagueLabel}</Label>
              <Input
                id="m-league"
                name="league"
                defaultValue={match?.league ?? ""}
                placeholder={t.leaguePlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-tournament">{copy.inicio.tournamentLabel}</Label>
              <Input
                id="m-tournament"
                name="tournament"
                defaultValue={match?.tournament ?? ""}
                placeholder={t.tournamentPlaceholder}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="m-stage">{copy.inicio.stageLabel}</Label>
              <Input
                id="m-stage"
                name="stage"
                defaultValue={match?.stage ?? ""}
                placeholder={t.stagePlaceholder}
              />
            </div>
          </div>

          {localRivals.length === 0 && !rivalFormSide && (
            <p className="rounded-lg border border-dashed bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              {t.noRivalsHint}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Local */}
            <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {copy.inicio.homeLabel}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setHomeSide("__self__")}
                >
                  <Sparkles className="size-3" />
                  {t.weAreHome}
                </Button>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="m-home-side">{t.clubRequired}</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      setRivalFormSide((s) => (s === "home" ? null : "home"))
                    }
                  >
                    <Plus className="size-3" />
                    {t.newClubBtn}
                  </Button>
                </div>
                <NativeSelect
                  id="m-home-side"
                  name="home_side"
                  required
                  value={homeSide}
                  onChange={(e) => setHomeSide(e.target.value)}
                >
                  <option value="">{t.selectClub}</option>
                  <option value="__self__">
                    {t.ourClubPrefix} {ownName}
                  </option>
                  {initHome === "__legacy__" && match?.home_name && (
                    <option value="__legacy__">
                      {match.home_name} {t.unlinkedSuffix}
                    </option>
                  )}
                  {localRivals.map((r) => (
                    <option key={r.id} value={`rival:${r.id}`}>
                      {r.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>

              {rivalFormSide === "home" && (
                <InlineRivalForm
                  clubId={club.id}
                  onCreated={(r) => handleRivalCreated("home", r)}
                  onCancel={() => setRivalFormSide(null)}
                />
              )}

              {homePreview && (
                <div className="flex items-center gap-2.5 rounded-lg border bg-background px-3 py-2">
                  <TeamLogoPreview
                    url={homePreview.logoUrl}
                    name={homePreview.name}
                  />
                  <span className="truncate text-sm font-medium">
                    {homePreview.name}
                  </span>
                </div>
              )}

              {matchType === "RESULTADO" && (
                <div className="space-y-1.5">
                  <Label htmlFor="m-home-goals">{t.goalsLabel}</Label>
                  <Input
                    id="m-home-goals"
                    name="home_goals"
                    type="number"
                    min={0}
                    step={1}
                    value={homeGoals}
                    onChange={(e) => setHomeGoals(e.target.value)}
                    placeholder="0"
                  />
                </div>
              )}
            </div>

            {/* Visitante */}
            <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {copy.inicio.awayLabel}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setAwaySide("__self__")}
                >
                  <Sparkles className="size-3" />
                  {t.weAreAway}
                </Button>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="m-away-side">{t.clubRequired}</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      setRivalFormSide((s) => (s === "away" ? null : "away"))
                    }
                  >
                    <Plus className="size-3" />
                    {t.newClubBtn}
                  </Button>
                </div>
                <NativeSelect
                  id="m-away-side"
                  name="away_side"
                  required
                  value={awaySide}
                  onChange={(e) => setAwaySide(e.target.value)}
                >
                  <option value="">{t.selectClub}</option>
                  <option value="__self__">
                    {t.ourClubPrefix} {ownName}
                  </option>
                  {initAway === "__legacy__" && match?.away_name && (
                    <option value="__legacy__">
                      {match.away_name} {t.unlinkedSuffix}
                    </option>
                  )}
                  {localRivals.map((r) => (
                    <option key={r.id} value={`rival:${r.id}`}>
                      {r.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>

              {rivalFormSide === "away" && (
                <InlineRivalForm
                  clubId={club.id}
                  onCreated={(r) => handleRivalCreated("away", r)}
                  onCancel={() => setRivalFormSide(null)}
                />
              )}

              {awayPreview && (
                <div className="flex items-center gap-2.5 rounded-lg border bg-background px-3 py-2">
                  <TeamLogoPreview
                    url={awayPreview.logoUrl}
                    name={awayPreview.name}
                  />
                  <span className="truncate text-sm font-medium">
                    {awayPreview.name}
                  </span>
                </div>
              )}

              {matchType === "RESULTADO" && (
                <div className="space-y-1.5">
                  <Label htmlFor="m-away-goals">{t.goalsLabel}</Label>
                  <Input
                    id="m-away-goals"
                    name="away_goals"
                    type="number"
                    min={0}
                    step={1}
                    value={awayGoals}
                    onChange={(e) => setAwayGoals(e.target.value)}
                    placeholder="0"
                  />
                </div>
              )}
            </div>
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
              {t.saveMatchBtn}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MatchesManager({
  club,
  matches,
  rivals,
  categories,
}: {
  club: Pick<Club, "id" | "name" | "short_name" | "logo_original_url" | "locale" | "timezone">;
  matches: MatchSlot[];
  rivals: ClubRival[];
  categories: MatchCategory[];
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = MATCHES_EXTRA[adminLocale];
  const [editingSlot, setEditingSlot] = useState<1 | 2 | 3 | null>(null);
  const [clearingSlot, setClearingSlot] = useState<1 | 2 | 3 | null>(null);
  const [rivalsOpen, setRivalsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const byOrder = new Map(matches.map((m) => [m.display_order, m]));
  const slots: (1 | 2 | 3)[] = [1, 2, 3];

  function confirmClear() {
    if (!clearingSlot) return;
    const slot = clearingSlot;
    startTransition(async () => {
      const result = await clearMatchSlot(club.id, slot);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.slotCleared);
      setClearingSlot(null);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{t.cardTitle}</CardTitle>
            <CardDescription>{t.cardDesc}</CardDescription>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 flex-1 sm:min-h-9 sm:flex-none"
              onClick={() => setRivalsOpen(true)}
            >
              <Shield />
              {copy.inicio.rivalsBtn}
              {rivals.length > 0 && (
                <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-[10px]">
                  {rivals.length}
                </Badge>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 flex-1 sm:min-h-9 sm:flex-none"
              onClick={() => setCategoriesOpen(true)}
            >
              <Tag />
              {copy.inicio.categoriesBtn}
              {categories.length > 0 && (
                <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-[10px]">
                  {categories.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid gap-4 md:grid-cols-3">
          {slots.map((slot) => {
            const m = byOrder.get(slot) ?? null;
            return (
              <div
                key={slot}
                className={
                  m
                    ? "flex flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-2xs"
                    : "flex flex-col justify-between rounded-xl border border-dashed border-border bg-muted/20 p-4"
                }
              >
                {m ? (
                  <>
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          {copy.inicio.slotPrefix} #{slot}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {m.category_name && (
                            <Badge variant="outline">{m.category_name}</Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={
                              m.match_type === "RESULTADO"
                                ? "gap-1 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "gap-1 border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300"
                            }
                          >
                            {m.match_type === "RESULTADO" ? (
                              <>
                                <Trophy className="size-3" />
                                {copy.inicio.resultLabel}
                              </>
                            ) : (
                              <>
                                <CalendarClock className="size-3" />
                                {t.upcomingShort}
                              </>
                            )}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-2 rounded-lg border border-border/60 bg-muted/35 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <TeamLogoPreview
                              url={m.home_logo_url}
                              name={m.home_name}
                            />
                            <span className="truncate text-sm font-medium text-foreground">
                              {m.home_name}
                            </span>
                          </div>
                          {m.match_type === "RESULTADO" && (
                            <span className="text-base font-bold tabular-nums text-foreground">
                              {m.home_goals ?? "—"}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <TeamLogoPreview
                              url={m.away_logo_url}
                              name={m.away_name}
                            />
                            <span className="truncate text-sm font-medium text-foreground">
                              {m.away_name}
                            </span>
                          </div>
                          {m.match_type === "RESULTADO" && (
                            <span className="text-base font-bold tabular-nums text-foreground">
                              {m.away_goals ?? "—"}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-0.5 text-xs text-muted-foreground">
                        {m.match_date && (
                          <p className="font-medium text-foreground">
                            {formatClubDateTime(m.match_date, club.timezone, adminLocale)}
                          </p>
                        )}
                        <p className="truncate">
                          {[m.tournament, m.stage, m.league, m.season]
                            .filter(Boolean)
                            .join(" · ") || t.noCompDetails}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2 border-t border-border/60 pt-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="min-h-11 text-destructive sm:min-h-8"
                        onClick={() => setClearingSlot(slot)}
                      >
                        <Trash2 />
                        {t.clearSlotBtn}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-11 sm:min-h-8"
                        onClick={() => setEditingSlot(slot)}
                      >
                        <Pencil />
                        {copy.common.edit}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
                    <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <CalendarClock className="size-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase">
                        {copy.inicio.slotPrefix} #{slot}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t.emptySlotDesc}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-11 sm:min-h-9"
                      onClick={() => setEditingSlot(slot)}
                    >
                      <Plus />
                      {t.configureSlotBtn(slot)}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>

      {editingSlot && (
        <MatchEditorDialog
          key={`slot-${editingSlot}-${byOrder.get(editingSlot)?.id ?? "empty"}`}
          club={club}
          rivals={rivals}
          categories={categories}
          slotOrder={editingSlot}
          match={byOrder.get(editingSlot) ?? null}
          open
          onOpenChange={(o) => !o && setEditingSlot(null)}
        />
      )}

      <RivalsDialog
        clubId={club.id}
        rivals={rivals}
        open={rivalsOpen}
        onOpenChange={setRivalsOpen}
      />

      <MatchCategoriesDialog
        clubId={club.id}
        categories={categories}
        open={categoriesOpen}
        onOpenChange={setCategoriesOpen}
      />

      <AlertDialog
        open={!!clearingSlot}
        onOpenChange={(o) => !o && setClearingSlot(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t.clearConfirmTitle(clearingSlot)}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.clearConfirmDesc}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {copy.common.cancel}
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmClear}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              {t.clearSlotBtn}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
