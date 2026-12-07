"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  HelpCircle,
  Loader2,
  Megaphone,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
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
import { upsertMembershipInfo } from "@/app/admin/club/[clubId]/phase4-actions";
import type { MembershipFaq, MembershipInfo } from "@/lib/clubs";

function moveItem<T>(list: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function MembershipForm({
  clubId,
  info,
}: {
  clubId: string;
  info: MembershipInfo | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [benefits, setBenefits] = useState<string[]>(() =>
    Array.isArray(info?.benefits) ? info.benefits : []
  );
  const [newBenefit, setNewBenefit] = useState("");
  const [faqs, setFaqs] = useState<MembershipFaq[]>(() =>
    Array.isArray(info?.faqs) ? info.faqs : []
  );

  function addBenefit() {
    const trimmed = newBenefit.trim();
    if (!trimmed) return;
    setBenefits((prev) => [...prev, trimmed]);
    setNewBenefit("");
  }

  function addFaq() {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    for (const faq of faqs) {
      const q = faq.question.trim();
      const a = faq.answer.trim();
      if ((q && !a) || (!q && a)) {
        toast.error(
          "Cada pregunta frecuente debe completar tanto la pregunta como la respuesta."
        );
        return;
      }
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await upsertMembershipInfo(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Información de socios guardada.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input
        type="hidden"
        name="benefits_json"
        value={JSON.stringify(benefits)}
      />
      <input type="hidden" name="faqs_json" value={JSON.stringify(faqs)} />

      {/* 1. Encabezado de campaña */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="size-4 text-muted-foreground" />
            Encabezado de campaña
          </CardTitle>
          <CardDescription>
            Estos textos se muestran en la página de Socios y también alimentan el
            banner de <strong>Campaña de Socios</strong> en la portada del club.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="mb-subtitle">Subtítulo / Llamado principal</Label>
            <Input
              id="mb-subtitle"
              name="subtitle"
              defaultValue={info?.subtitle ?? ""}
              placeholder="Ej: ¡Sumate a la familia del club!"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mb-paragraph">Texto descriptivo</Label>
            <Textarea
              id="mb-paragraph"
              name="paragraph"
              rows={4}
              defaultValue={info?.paragraph ?? ""}
              placeholder="Explicá cómo funciona la cuota social, categorías de socios o formas de pago…"
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Beneficios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-muted-foreground" />
            Beneficios para socios
          </CardTitle>
          <CardDescription>
            Ventajas que obtiene el socio al estar al día con su cuota.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder="Ej: Ingreso gratuito a partidos de local…"
              aria-label="Nuevo beneficio"
              className="min-h-10"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addBenefit();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              className="min-h-10 shrink-0"
              onClick={addBenefit}
              disabled={!newBenefit.trim()}
            >
              <Plus />
              Agregar beneficio
            </Button>
          </div>

          {benefits.length === 0 ? (
            <AdminEmptyState
              icon={Sparkles}
              title="Todavía no cargaste beneficios"
              description="Agregá los beneficios principales arriba (ej: descuentos en indumentaria, acceso al predio o entradas)."
            />
          ) : (
            <div className="space-y-2.5">
              {benefits.map((b, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2.5 sm:flex-row sm:items-center"
                >
                  <Input
                    value={b}
                    onChange={(e) =>
                      setBenefits((prev) =>
                        prev.map((item, i) =>
                          i === idx ? e.target.value : item
                        )
                      )
                    }
                    aria-label={`Beneficio ${idx + 1}`}
                  />
                  <div className="flex shrink-0 items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === 0}
                      onClick={() =>
                        setBenefits((prev) => moveItem(prev, idx, "up"))
                      }
                      title="Subir"
                      aria-label="Subir beneficio"
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === benefits.length - 1}
                      onClick={() =>
                        setBenefits((prev) => moveItem(prev, idx, "down"))
                      }
                      title="Bajar"
                      aria-label="Bajar beneficio"
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-10 text-destructive sm:size-8"
                      onClick={() =>
                        setBenefits((prev) => prev.filter((_, i) => i !== idx))
                      }
                      title="Quitar"
                      aria-label="Quitar beneficio"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Botón de asociación (CTA) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="size-4 text-muted-foreground" />
            Botón de asociación (CTA)
          </CardTitle>
          <CardDescription>
            Definí a dónde lleva el botón “Asociate” en el sitio público.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="mb-join">
              Enlace web o número de WhatsApp para asociarse
            </Label>
            <Input
              id="mb-join"
              name="join_url_or_phone"
              defaultValue={info?.join_url_or_phone ?? ""}
              placeholder="Ej: +54 9 11 1234-5678 o https://forms.gle/..."
            />
          </div>
          <div className="grid gap-2 rounded-xl border border-border bg-muted/25 p-3 text-xs text-muted-foreground sm:grid-cols-2">
            <p>
              <strong className="text-foreground">Si cargás un link web (`https://...`):</strong>{" "}
              el botón abre directamente tu formulario, tienda o link de pago.
            </p>
            <p>
              <strong className="text-foreground">Si cargás un número de WhatsApp:</strong>{" "}
              el botón abre un chat directo con el mensaje prearmado para asociarse.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 4. Preguntas frecuentes */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="size-4 text-muted-foreground" />
                Preguntas frecuentes (FAQs)
              </CardTitle>
              <CardDescription>
                Dudas comunes sobre inscripción, cuotas y carnets.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              className="min-h-10 sm:min-h-9"
              onClick={addFaq}
            >
              <Plus />
              Agregar pregunta
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {faqs.length === 0 ? (
            <AdminEmptyState
              icon={HelpCircle}
              title="Todavía no cargaste preguntas frecuentes"
              description="Sumá respuestas rápidas sobre valores de cuota, medios de pago o retiro de carnet."
              action={
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-10 sm:min-h-9"
                  onClick={addFaq}
                >
                  <Plus />
                  Agregar primera pregunta
                </Button>
              }
            />
          ) : (
            faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Pregunta #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === 0}
                      onClick={() =>
                        setFaqs((prev) => moveItem(prev, idx, "up"))
                      }
                      title="Subir"
                      aria-label="Subir pregunta"
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="size-10 sm:size-8"
                      disabled={idx === faqs.length - 1}
                      onClick={() =>
                        setFaqs((prev) => moveItem(prev, idx, "down"))
                      }
                      title="Bajar"
                      aria-label="Bajar pregunta"
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-10 text-destructive sm:size-8"
                      onClick={() =>
                        setFaqs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      title="Quitar"
                      aria-label="Quitar pregunta"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`faq-q-${idx}`}>Pregunta</Label>
                  <Input
                    id={`faq-q-${idx}`}
                    value={faq.question}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, question: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="Ej: ¿Cómo pago la cuota mensual?"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`faq-a-${idx}`}>Respuesta</Label>
                  <Textarea
                    id={`faq-a-${idx}`}
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, answer: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Escribí la respuesta…"
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="min-h-11 w-full sm:w-auto"
        >
          {pending && <Loader2 className="animate-spin" />}
          Guardar sección Socios
        </Button>
      </div>
    </form>
  );
}
