"use client";

import { useState, useTransition } from "react";
import { Lock, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { updateFeaturedCategory } from "@/app/admin/club/[clubId]/actions";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import type { Discipline, SquadCategory } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";

type FeaturedCategoryFormProps = {
  clubId: string;
  currentCategoryId: string | null;
  disciplines: Discipline[];
  categories: SquadCategory[];
  canFeatureSquad?: boolean;
};

const FEATURED_SQUAD_LOCK_TEXT = {
  "es-AR":
    "El carrusel de Plantel Destacado en la portada está disponible a partir del Plan Club. Si ya tenías una categoría elegida, se conserva guardada.",
  "es-ES":
    "El carrusel de Plantilla Destacada en la portada está disponible a partir del Plan Club. Si ya tenías una categoría elegida, se conserva guardada.",
  en: "The Featured Squad carousel on the homepage is available starting with the Club Plan. Any previously selected division is preserved.",
} as const;

export function FeaturedCategoryForm({
  clubId,
  currentCategoryId,
  disciplines,
  categories,
  canFeatureSquad = true,
}: FeaturedCategoryFormProps) {
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const [selectedId, setSelectedId] = useState(currentCategoryId ?? "");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData();
    formData.set("featured_category_id", selectedId);

    startTransition(async () => {
      const res = await updateFeaturedCategory(clubId, formData);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? copy.settings.savedToast);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UsersRound className="size-5 text-muted-foreground" />
          {copy.inicio.featuredCategoryTitle}
        </CardTitle>
        <CardDescription>
          {copy.inicio.featuredCategoryDescription}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!canFeatureSquad ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" />
            <span>{FEATURED_SQUAD_LOCK_TEXT[adminLocale]}</span>
          </div>
        ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="featured_category_id">
              {copy.inicio.featuredCategoryLabel}
            </Label>
            <NativeSelect
              id="featured_category_id"
              name="featured_category_id"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={isPending}
            >
              <option value="">{copy.inicio.featuredCategoryAuto}</option>
              {disciplines.map((disc) => {
                const cats = categories.filter(
                  (c) => c.discipline_id === disc.id
                );
                if (cats.length === 0) return null;
                return (
                  <optgroup key={disc.id} label={disc.name}>
                    {cats.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {disc.name} — {cat.name}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </NativeSelect>
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="min-h-11 w-full sm:min-h-9 sm:w-auto"
          >
            {isPending ? copy.common.saving : copy.common.save}
          </Button>
        </form>
        )}
      </CardContent>
    </Card>
  );
}
