"use client";

import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import type {
  PlanFeatureConfigItem,
  PlanFeatureValue,
} from "@/lib/platform-settings-shared";

type CellMode = "included" | "excluded" | "text";

function modeFromValue(v: PlanFeatureValue): CellMode {
  if (v === true) return "included";
  if (v === false) return "excluded";
  return "text";
}

function PlanCellEditor({
  idPrefix,
  planLabel,
  value,
  onChange,
}: {
  idPrefix: string;
  planLabel: string;
  value: PlanFeatureValue;
  onChange: (next: PlanFeatureValue) => void;
}) {
  const mode = modeFromValue(value);

  return (
    <div className="space-y-1.5">
      <Label
        htmlFor={`${idPrefix}-mode`}
        className="text-xs text-muted-foreground"
      >
        {planLabel}
      </Label>
      <NativeSelect
        id={`${idPrefix}-mode`}
        value={mode}
        onChange={(e) => {
          const nextMode = e.target.value as CellMode;
          if (nextMode === "included") onChange(true);
          else if (nextMode === "excluded") onChange(false);
          else onChange(typeof value === "string" ? value : "Incluido");
        }}
      >
        <option value="included">✓ Incluido</option>
        <option value="excluded">✕ No incluido</option>
        <option value="text">Texto / píldora</option>
      </NativeSelect>
      {mode === "text" && (
        <Input
          value={typeof value === "string" ? value : ""}
          maxLength={60}
          placeholder="Ej: Hasta 20"
          aria-label={`Texto de ${planLabel}`}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

export function LandingPlansEditor({
  isCustomized,
  items,
  onChange,
  onResetDefault,
}: {
  isCustomized: boolean;
  items: PlanFeatureConfigItem[];
  onChange: (items: PlanFeatureConfigItem[]) => void;
  onResetDefault: () => void;
}) {
  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  }

  function updateItem(index: number, patch: Partial<PlanFeatureConfigItem>) {
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function removeItem(index: number) {
    if (items.length <= 1) return;
    onChange(items.filter((_, i) => i !== index));
  }

  function addItem() {
    if (items.length >= 25) return;
    const nextId = `custom-feature-${Date.now()}`;
    onChange([
      ...items,
      {
        id: nextId,
        label: "",
        basico: false,
        club: true,
        pro: true,
      },
    ]);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Ítems de las tarjetas de planes</CardTitle>
              <Badge variant={isCustomized ? "default" : "secondary"}>
                {isCustomized
                  ? "Personalizado (español)"
                  : "Por defecto (multi-idioma)"}
              </Badge>
            </div>
            <CardDescription>
              Editá, reordená o agregá filas para las 3 tarjetas (Plan Base,
              Plan Club y Plan Pro). La versión en inglés conserva su diccionario
              propio.
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-9"
              disabled={!isCustomized}
              onClick={onResetDefault}
            >
              <RotateCcw className="size-3.5" />
              Restaurar por defecto
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10 sm:min-h-9"
              disabled={items.length >= 25}
              onClick={addItem}
            >
              <Plus className="size-3.5" />
              Agregar ítem
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                Fila #{idx + 1}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  title="Subir"
                  aria-label={`Subir fila ${idx + 1}`}
                >
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  title="Bajar"
                  aria-label={`Bajar fila ${idx + 1}`}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={items.length <= 1}
                  onClick={() => removeItem(idx)}
                  title="Eliminar fila"
                  aria-label={`Eliminar fila ${idx + 1}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`pf-label-${item.id}`} className="text-xs">
                Texto del beneficio / límite
              </Label>
              <Input
                id={`pf-label-${item.id}`}
                value={item.label}
                maxLength={140}
                placeholder="Ej: Deportes y categorías"
                onChange={(e) => updateItem(idx, { label: e.target.value })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <PlanCellEditor
                idPrefix={`pf-base-${item.id}`}
                planLabel="Plan Base"
                value={item.basico}
                onChange={(basico) => updateItem(idx, { basico })}
              />
              <PlanCellEditor
                idPrefix={`pf-club-${item.id}`}
                planLabel="Plan Club"
                value={item.club}
                onChange={(club) => updateItem(idx, { club })}
              />
              <PlanCellEditor
                idPrefix={`pf-pro-${item.id}`}
                planLabel="Plan Pro"
                value={item.pro}
                onChange={(pro) => updateItem(idx, { pro })}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
