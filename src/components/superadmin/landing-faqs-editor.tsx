"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import type { LandingFaqConfigItem } from "@/lib/platform-settings-shared";

export function LandingFaqsEditor({
  isCustomized,
  items,
  onChange,
  onResetDefault,
}: {
  isCustomized: boolean;
  items: LandingFaqConfigItem[];
  onChange: (items: LandingFaqConfigItem[]) => void;
  onResetDefault: () => void;
}) {
  const activeCount = items.filter((f) => f.is_active).length;

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  }

  function updateItem(index: number, patch: Partial<LandingFaqConfigItem>) {
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function removeItem(index: number) {
    if (items.length <= 1) return;
    onChange(items.filter((_, i) => i !== index));
  }

  function addItem() {
    if (items.length >= 30) return;
    onChange([
      ...items,
      {
        id: `custom-faq-${Date.now()}`,
        question: "",
        answer: "",
        is_active: true,
      },
    ]);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Preguntas Frecuentes (Landing /)</CardTitle>
              <Badge variant={isCustomized ? "default" : "secondary"}>
                {isCustomized
                  ? "Personalizado (español)"
                  : "Por defecto (multi-idioma)"}
              </Badge>
              <Badge variant="outline">
                {activeCount} / {items.length} activas
              </Badge>
            </div>
            <CardDescription>
              Agregá, editá, ocultá o reordená las preguntas frecuentes. Solo
              las activas se muestran en la landing en español; la versión en
              inglés mantiene su diccionario propio.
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
              disabled={items.length >= 30}
              onClick={addItem}
            >
              <Plus className="size-3.5" />
              Agregar pregunta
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
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  FAQ #{idx + 1}
                </span>
                <Badge variant={item.is_active ? "secondary" : "outline"}>
                  {item.is_active ? "Visible" : "Oculta"}
                </Badge>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    updateItem(idx, { is_active: !item.is_active })
                  }
                  title={
                    item.is_active ? "Ocultar de la landing" : "Mostrar en landing"
                  }
                >
                  {item.is_active ? (
                    <Eye className="size-3.5" />
                  ) : (
                    <EyeOff className="size-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {item.is_active ? "Ocultar" : "Activar"}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  title="Subir"
                  aria-label={`Subir pregunta ${idx + 1}`}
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
                  aria-label={`Bajar pregunta ${idx + 1}`}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={items.length <= 1}
                  onClick={() => removeItem(idx)}
                  title="Eliminar pregunta"
                  aria-label={`Eliminar pregunta ${idx + 1}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`faq-q-${item.id}`} className="text-xs">
                Pregunta *
              </Label>
              <Input
                id={`faq-q-${item.id}`}
                value={item.question}
                maxLength={220}
                placeholder="Ej: ¿Cuánto tiempo tarda en estar lista?"
                onChange={(e) =>
                  updateItem(idx, { question: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`faq-a-${item.id}`} className="text-xs">
                Respuesta *
              </Label>
              <Textarea
                id={`faq-a-${item.id}`}
                rows={3}
                value={item.answer}
                maxLength={1500}
                placeholder="Escribí la respuesta clara y breve…"
                onChange={(e) => updateItem(idx, { answer: e.target.value })}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
