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

export function TermsDialogButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <FileText />
        Ver términos y condiciones
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Términos y Condiciones del Servicio</DialogTitle>
            <DialogDescription>
              Condiciones generales de uso de la plataforma Clubify (MVP).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">1. Objeto del servicio:</strong>{" "}
              Clubify brinda al club una plataforma web autoadministrable para
              publicar información institucional, planteles, noticias, socios y
              sponsors según el plan contratado (Básico o Pro).
            </p>
            <p>
              <strong className="text-foreground">2. Pagos y vigencia:</strong>{" "}
              El abono mensual se gestiona manualmente mediante transferencia
              bancaria y se registra en este panel. El club cuenta con un período
              de gracia de 5 días corridos posteriores a la fecha de fin del
              plan antes de pasar a estado suspendido.
            </p>
            <p>
              <strong className="text-foreground">3. Suspensión del servicio:</strong>{" "}
              En caso de falta de pago vencido el plazo de gracia, el sitio
              público del club mostrará una pantalla de sitio temporalmente
              inactivo y el acceso al panel quedará limitado a la consulta de
              Mi Plan hasta regularizar el abono.
            </p>
            <p>
              <strong className="text-foreground">4. Contenidos y responsabilidad:</strong>{" "}
              El club es el único responsable de los textos, escudos, fotografías,
              enlaces y datos publicados mediante su cuenta administradora.
            </p>
            <p>
              <strong className="text-foreground">5. Soporte y acceso técnico:</strong>{" "}
              El equipo administrador de Clubify puede acceder al panel del club
              con fines de soporte técnico, configuración inicial o mantenimiento.
            </p>
          </div>

          <DialogFooter>
            <Button type="button" onClick={() => setOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
