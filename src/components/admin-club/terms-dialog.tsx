"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const TERMS_TEXT: Record<
  AppLocale,
  {
    buttonLabel: string;
    title: string;
    description: string;
    items: { heading: string; body: string }[];
  }
> = {
  "es-AR": {
    buttonLabel: "Ver términos y condiciones",
    title: "Términos y Condiciones del Servicio",
    description: "Condiciones generales de uso de la plataforma Grex Club (MVP).",
    items: [
      {
        heading: "1. Objeto del servicio:",
        body: "Grex Club brinda al club una plataforma web autoadministrable para publicar información institucional, planteles, noticias, socios y sponsors según el plan contratado (Base, Club o Pro).",
      },
      {
        heading: "2. Pagos y vigencia:",
        body: "El abono mensual se gestiona manualmente mediante transferencia bancaria y se registra en este panel. El club cuenta con un período de gracia de 5 días corridos posteriores a la fecha de fin del plan antes de pasar a estado suspendido.",
      },
      {
        heading: "3. Suspensión del servicio:",
        body: "En caso de falta de pago vencido el plazo de gracia, el sitio público del club mostrará una pantalla de sitio temporalmente inactivo y el acceso al panel quedará limitado a la consulta de Mi Plan hasta regularizar el abono.",
      },
      {
        heading: "4. Contenidos y responsabilidad:",
        body: "El club es el único responsable de los textos, escudos, fotografías, enlaces y datos publicados mediante su cuenta administradora.",
      },
      {
        heading: "5. Soporte y acceso técnico:",
        body: "El equipo administrador de Grex Club puede acceder al panel del club con fines de soporte técnico, configuración inicial o mantenimiento.",
      },
    ],
  },
  "es-ES": {
    buttonLabel: "Ver términos y condiciones",
    title: "Términos y Condiciones del Servicio",
    description: "Condiciones generales de uso de la plataforma Grex Club (MVP).",
    items: [
      {
        heading: "1. Objeto del servicio:",
        body: "Grex Club ofrece al club una plataforma web autoadministrable para publicar información institucional, plantillas, noticias, socios y patrocinadores según el plan contratado (Base, Club o Pro).",
      },
      {
        heading: "2. Pagos y vigencia:",
        body: "La suscripción mensual se gestiona manualmente mediante transferencia bancaria y se registra en este panel. El club cuenta con un período de gracia de 5 días naturales posteriores a la fecha de fin del plan antes de pasar a estado suspendido.",
      },
      {
        heading: "3. Suspensión del servicio:",
        body: "En caso de impago vencido el plazo de gracia, el sitio público del club mostrará una pantalla de sitio temporalmente inactivo y el acceso al panel quedará limitado a la consulta de Mi Plan hasta regularizar el pago.",
      },
      {
        heading: "4. Contenidos y responsabilidad:",
        body: "El club es el único responsable de los textos, escudos, fotografías, enlaces y datos publicados mediante su cuenta administradora.",
      },
      {
        heading: "5. Soporte y acceso técnico:",
        body: "El equipo administrador de Grex Club puede acceder al panel del club con fines de soporte técnico, configuración inicial o mantenimiento.",
      },
    ],
  },
  en: {
    buttonLabel: "View terms & conditions",
    title: "Terms & Conditions of Service",
    description: "General terms of use for the Grex Club platform (MVP).",
    items: [
      {
        heading: "1. Scope of service:",
        body: "Grex Club provides the club with a self-managed web platform to publish institutional information, squads, news, membership info, and sponsors according to the subscribed plan (Base, Club, or Pro).",
      },
      {
        heading: "2. Payments & validity:",
        body: "The monthly subscription is managed manually via bank transfer and recorded in this panel. The club has a 5-day grace period after the plan end date before moving to suspended status.",
      },
      {
        heading: "3. Service suspension:",
        body: "In case of non-payment after the grace period expires, the club's public website will display a temporarily inactive notice and panel access will be limited to viewing My Plan until payment is settled.",
      },
      {
        heading: "4. Content & responsibility:",
        body: "The club is solely responsible for the texts, crests, photos, links, and data published through its administrator account.",
      },
      {
        heading: "5. Support & technical access:",
        body: "The Grex Club admin team may access the club's panel for technical support, initial setup, or maintenance.",
      },
    ],
  },
};

export function TermsDialogButton() {
  const [open, setOpen] = useState(false);
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = TERMS_TEXT[adminLocale];

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <FileText />
        {t.buttonLabel}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t.title}</DialogTitle>
            <DialogDescription>{t.description}</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            {t.items.map((item) => (
              <p key={item.heading}>
                <strong className="text-foreground">{item.heading}</strong>{" "}
                {item.body}
              </p>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" onClick={() => setOpen(false)}>
              {copy.common.close}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
