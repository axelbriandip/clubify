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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { MembershipFaq, MembershipInfo } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const MEMBERSHIP_EXTRA: Record<
  AppLocale,
  {
    faqIncompleteError: string;
    savedToast: string;
    campaignTitle: string;
    campaignDescPre: string;
    campaignDescBold: string;
    campaignDescPost: string;
    subtitlePlaceholder: string;
    paragraphPlaceholder: string;
    benefitsDesc: string;
    benefitPlaceholder: string;
    benefitAria: string;
    emptyBenefitsTitle: string;
    emptyBenefitsDesc: string;
    benefitItemAria: (n: number) => string;
    moveUp: string;
    moveDown: string;
    remove: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaPlaceholder: string;
    ctaLinkHintBold: string;
    ctaLinkHintText: string;
    ctaWaHintBold: string;
    ctaWaHintText: string;
    faqsDesc: string;
    emptyFaqsTitle: string;
    emptyFaqsDesc: string;
    addFirstFaqBtn: string;
    faqPrefix: string;
    questionLabel: string;
    questionPlaceholder: string;
    answerLabel: string;
    answerPlaceholder: string;
  }
> = {
  "es-AR": {
    faqIncompleteError:
      "Cada pregunta frecuente debe completar tanto la pregunta como la respuesta.",
    savedToast: "Información de socios guardada.",
    campaignTitle: "Encabezado de campaña",
    campaignDescPre:
      "Estos textos se muestran en la página de Socios y también alimentan el banner de",
    campaignDescBold: "Campaña de Socios",
    campaignDescPost: "en la portada del club.",
    subtitlePlaceholder: "Ej: ¡Sumate a la familia del club!",
    paragraphPlaceholder:
      "Explicá cómo funciona la cuota social, categorías de socios o formas de pago…",
    benefitsDesc: "Ventajas que obtiene el socio al estar al día con su cuota.",
    benefitPlaceholder: "Ej: Ingreso gratuito a partidos de local…",
    benefitAria: "Nuevo beneficio",
    emptyBenefitsTitle: "Todavía no cargaste beneficios",
    emptyBenefitsDesc:
      "Agregá los beneficios principales arriba (ej: descuentos en indumentaria, acceso al predio o entradas).",
    benefitItemAria: (n) => `Beneficio ${n}`,
    moveUp: "Subir",
    moveDown: "Bajar",
    remove: "Quitar",
    ctaTitle: "Botón de asociación (CTA)",
    ctaDesc: "Definí a dónde lleva el botón “Asociate” en el sitio público.",
    ctaPlaceholder: "Ej: +54 9 11 1234-5678 o https://forms.gle/...",
    ctaLinkHintBold: "Si cargás un link web (https://...):",
    ctaLinkHintText:
      "el botón abre directamente tu formulario, tienda o link de pago.",
    ctaWaHintBold: "Si cargás un número de WhatsApp:",
    ctaWaHintText:
      "el botón abre un chat directo con el mensaje prearmado para asociarse.",
    faqsDesc: "Dudas comunes sobre inscripción, cuotas y carnets.",
    emptyFaqsTitle: "Todavía no cargaste preguntas frecuentes",
    emptyFaqsDesc:
      "Sumá respuestas rápidas sobre valores de cuota, medios de pago o retiro de carnet.",
    addFirstFaqBtn: "Agregar primera pregunta",
    faqPrefix: "Pregunta",
    questionLabel: "Pregunta",
    questionPlaceholder: "Ej: ¿Cómo pago la cuota mensual?",
    answerLabel: "Respuesta",
    answerPlaceholder: "Escribí la respuesta…",
  },
  "es-ES": {
    faqIncompleteError:
      "Cada pregunta frecuente debe completar tanto la pregunta como la respuesta.",
    savedToast: "Información de socios guardada.",
    campaignTitle: "Encabezado de campaña",
    campaignDescPre:
      "Estos textos se muestran en la página de Socios y también alimentan el banner de",
    campaignDescBold: "Campaña de Socios",
    campaignDescPost: "en la portada del club.",
    subtitlePlaceholder: "Ej: ¡Únete a la familia del club!",
    paragraphPlaceholder:
      "Explica cómo funciona la cuota social, categorías de socios o formas de pago…",
    benefitsDesc: "Ventajas que obtiene el socio al estar al día con su cuota.",
    benefitPlaceholder: "Ej: Entrada gratuita a partidos en casa…",
    benefitAria: "Nuevo beneficio",
    emptyBenefitsTitle: "Todavía no has añadido beneficios",
    emptyBenefitsDesc:
      "Añade los beneficios principales arriba (ej: descuentos en tienda, acceso al estadio o entradas).",
    benefitItemAria: (n) => `Beneficio ${n}`,
    moveUp: "Subir",
    moveDown: "Bajar",
    remove: "Quitar",
    ctaTitle: "Botón de alta (CTA)",
    ctaDesc: "Define adónde lleva el botón “Hazte socio” en el sitio público.",
    ctaPlaceholder: "Ej: +34 600 123 456 o https://forms.gle/...",
    ctaLinkHintBold: "Si introduces un enlace web (https://...):",
    ctaLinkHintText:
      "el botón abre directamente tu formulario, tienda o enlace de pago.",
    ctaWaHintBold: "Si introduces un número de WhatsApp:",
    ctaWaHintText:
      "el botón abre un chat directo con el mensaje predefinido para hacerse socio.",
    faqsDesc: "Dudas comunes sobre inscripción, cuotas y carnets.",
    emptyFaqsTitle: "Todavía no has añadido preguntas frecuentes",
    emptyFaqsDesc:
      "Añade respuestas rápidas sobre precios de cuota, métodos de pago o recogida de carnet.",
    addFirstFaqBtn: "Añadir primera pregunta",
    faqPrefix: "Pregunta",
    questionLabel: "Pregunta",
    questionPlaceholder: "Ej: ¿Cómo pago la cuota mensual?",
    answerLabel: "Respuesta",
    answerPlaceholder: "Escribe la respuesta…",
  },
  en: {
    faqIncompleteError:
      "Each FAQ must include both a question and an answer.",
    savedToast: "Membership info saved.",
    campaignTitle: "Campaign header",
    campaignDescPre:
      "These texts appear on the Members page and also power the",
    campaignDescBold: "Membership Campaign",
    campaignDescPost: "banner on the club home page.",
    subtitlePlaceholder: "e.g. Join the club family!",
    paragraphPlaceholder:
      "Explain how membership dues, tiers, or payment methods work…",
    benefitsDesc: "Perks members receive with an active membership.",
    benefitPlaceholder: "e.g. Free admission to home matches…",
    benefitAria: "New benefit",
    emptyBenefitsTitle: "No benefits added yet",
    emptyBenefitsDesc:
      "Add main benefits above (e.g. store discounts, facility access, or match tickets).",
    benefitItemAria: (n) => `Benefit ${n}`,
    moveUp: "Move up",
    moveDown: "Move down",
    remove: "Remove",
    ctaTitle: "Join button (CTA)",
    ctaDesc: "Set where the “Join us” button links on the public website.",
    ctaPlaceholder: "e.g. +1 555 123 4567 or https://forms.gle/...",
    ctaLinkHintBold: "If you enter a web URL (https://...):",
    ctaLinkHintText:
      "the button opens your form, store, or payment link directly.",
    ctaWaHintBold: "If you enter a WhatsApp number:",
    ctaWaHintText:
      "the button opens a direct chat with a pre-filled membership message.",
    faqsDesc: "Common questions about registration, dues, and member cards.",
    emptyFaqsTitle: "No FAQs added yet",
    emptyFaqsDesc:
      "Add quick answers about membership fees, payment methods, or card pickup.",
    addFirstFaqBtn: "Add first question",
    faqPrefix: "Question",
    questionLabel: "Question",
    questionPlaceholder: "e.g. How do I pay monthly dues?",
    answerLabel: "Answer",
    answerPlaceholder: "Write the answer…",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = MEMBERSHIP_EXTRA[adminLocale];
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
        toast.error(t.faqIncompleteError);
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
      toast.success(result.message ?? t.savedToast);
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
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="size-4 text-muted-foreground" />
              {t.campaignTitle}
            </CardTitle>
            <CardDescription>
              {t.campaignDescPre} <strong>{t.campaignDescBold}</strong>{" "}
              {t.campaignDescPost}
            </CardDescription>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="mb-subtitle">
              {copy.sociosModule.subtitleLabel}
            </Label>
            <Input
              id="mb-subtitle"
              name="subtitle"
              defaultValue={info?.subtitle ?? ""}
              placeholder={t.subtitlePlaceholder}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mb-paragraph">
              {copy.sociosModule.paragraphLabel}
            </Label>
            <Textarea
              id="mb-paragraph"
              name="paragraph"
              rows={4}
              defaultValue={info?.paragraph ?? ""}
              placeholder={t.paragraphPlaceholder}
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Beneficios */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-muted-foreground" />
              {copy.sociosModule.benefitsTitle}
            </CardTitle>
            <CardDescription>{t.benefitsDesc}</CardDescription>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder={t.benefitPlaceholder}
              aria-label={t.benefitAria}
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
              {copy.sociosModule.addBenefitBtn}
            </Button>
          </div>

          {benefits.length === 0 ? (
            <AdminEmptyState
              icon={Sparkles}
              title={t.emptyBenefitsTitle}
              description={t.emptyBenefitsDesc}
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
                    aria-label={t.benefitItemAria(idx + 1)}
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
                      title={t.moveUp}
                      aria-label={t.moveUp}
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
                      title={t.moveDown}
                      aria-label={t.moveDown}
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
                      title={t.remove}
                      aria-label={t.remove}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
              <div className="pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10 sm:min-h-9"
                  onClick={() => setBenefits((prev) => [...prev, ""])}
                >
                  <Plus />
                  {copy.sociosModule.addBenefitBtn}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Botón de asociación (CTA) */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="size-4 text-muted-foreground" />
              {t.ctaTitle}
            </CardTitle>
            <CardDescription>{t.ctaDesc}</CardDescription>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="mb-join">{copy.sociosModule.joinUrlLabel}</Label>
            <Input
              id="mb-join"
              name="join_url_or_phone"
              defaultValue={info?.join_url_or_phone ?? ""}
              placeholder={t.ctaPlaceholder}
            />
          </div>
          <div className="grid gap-2 rounded-xl border border-border bg-muted/25 p-3 text-xs text-muted-foreground sm:grid-cols-2">
            <p>
              <strong className="text-foreground">{t.ctaLinkHintBold}</strong>{" "}
              {t.ctaLinkHintText}
            </p>
            <p>
              <strong className="text-foreground">{t.ctaWaHintBold}</strong>{" "}
              {t.ctaWaHintText}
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
                {copy.sociosModule.faqsTitle}
              </CardTitle>
              <CardDescription>{t.faqsDesc}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 sm:min-h-9"
                onClick={addFaq}
              >
                <Plus />
                {copy.sociosModule.addFaqBtn}
              </Button>
              <Button type="submit" variant="outline" size="sm" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {copy.common.save}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {faqs.length === 0 ? (
            <AdminEmptyState
              icon={HelpCircle}
              title={t.emptyFaqsTitle}
              description={t.emptyFaqsDesc}
              action={
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-10 sm:min-h-9"
                  onClick={addFaq}
                >
                  <Plus />
                  {t.addFirstFaqBtn}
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
                    {t.faqPrefix} #{idx + 1}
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
                      title={t.moveUp}
                      aria-label={t.moveUp}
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
                      title={t.moveDown}
                      aria-label={t.moveDown}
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
                      title={t.remove}
                      aria-label={t.remove}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`faq-q-${idx}`}>{t.questionLabel}</Label>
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
                    placeholder={t.questionPlaceholder}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`faq-a-${idx}`}>{t.answerLabel}</Label>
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
                    placeholder={t.answerPlaceholder}
                  />
                </div>
              </div>
            ))
          )}
          {faqs.length > 0 && (
            <div className="pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 sm:min-h-9"
                onClick={addFaq}
              >
                <Plus />
                {copy.sociosModule.addFaqBtn}
              </Button>
            </div>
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
          {copy.sociosModule.saveBtn}
        </Button>
      </div>
    </form>
  );
}
