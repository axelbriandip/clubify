"use client";

import { useState, useTransition } from "react";
import { UsersRound } from "lucide-react";
import { toast } from "sonner";
import { updateFeaturedCategory } from "@/app/admin/club/[clubId]/actions";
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

type FeaturedCategoryFormProps = {
  clubId: string;
  currentCategoryId: string | null;
  disciplines: Discipline[];
  categories: SquadCategory[];
};

export function FeaturedCategoryForm({
  clubId,
  currentCategoryId,
  disciplines,
  categories,
}: FeaturedCategoryFormProps) {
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
      toast.success(res.message ?? "Categoría destacada actualizada.");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UsersRound className="size-5 text-muted-foreground" />
          Plantel destacado en Inicio
        </CardTitle>
        <CardDescription>
          Elegí qué categoría se muestra en el carrusel de jugadores de la
          portada pública. Si dejás &ldquo;Automático&rdquo;, se usará la
          primera categoría que tenga jugadores cargados.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="featured_category_id">Categoría destacada</Label>
            <NativeSelect
              id="featured_category_id"
              name="featured_category_id"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={isPending}
            >
              <option value="">
                Automático (primera categoría con jugadores)
              </option>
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
            {isPending ? "Guardando..." : "Guardar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
