"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CreditCard,
  ExternalLink,
  Globe,
  Loader2,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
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
import { updatePlatformSettings } from "@/app/superadmin/actions";
import type { ClubStatus } from "@/lib/clubs";
import {
  buildPlatformWhatsAppUrl,
  type PlatformSettings,
} from "@/lib/platform-settings-shared";

export type DemoClubOption = {
  id: string;
  name: string;
  slug: string;
  status: ClubStatus;
};

export function PlatformSettingsForm({
  settings,
  activeClubs,
}: {
  settings: PlatformSettings;
  activeClubs: DemoClubOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [whatsapp, setWhatsapp] = useState(settings.sales_whatsapp ?? "");
  const [showPrices, setShowPrices] = useState(settings.show_prices);
  const [demoSlug, setDemoSlug] = useState(settings.demo_club_slug ?? "");

  const whatsappPreviewUrl = buildPlatformWhatsAppUrl(
    whatsapp,
    "Hola! Quiero pedir una demo de Grex Club para mi club."
  );

  const savedDemoMissingOrSuspended =
    Boolean(settings.demo_club_slug) &&
    !activeClubs.some((c) => c.slug === settings.demo_club_slug);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updatePlatformSettings(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Configuración comercial guardada.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* 1. Contacto comercial */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="size-4 text-muted-foreground" />
            Contacto comercial
          </CardTitle>
          <CardDescription>
            Canales visibles en la landing pública (/) y en el pie de ayuda de /login.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ps-whatsapp">WhatsApp de ventas</Label>
              <Input
                id="ps-whatsapp"
                name="sales_whatsapp"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ej: 5492964123456"
              />
              <p className="text-xs text-muted-foreground">
                Incluí el código de país sin signos (ej: <code className="rounded bg-muted px-1">549...</code> para Argentina).
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ps-email">Email de ventas / soporte</Label>
              <Input
                id="ps-email"
                name="sales_email"
                type="email"
                defaultValue={settings.sales_email ?? ""}
                placeholder="hola@grexclub.com.ar"
              />
              <p className="text-xs text-muted-foreground">
                Se usa como contacto alternativo si no hay WhatsApp cargado.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ps-instagram">Instagram (opcional)</Label>
            <Input
              id="ps-instagram"
              name="instagram_url"
              type="url"
              defaultValue={settings.instagram_url ?? ""}
              placeholder="https://instagram.com/grexclub.ar"
            />
          </div>

          {whatsappPreviewUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
              <span className="min-w-0 truncate text-muted-foreground">
                Vista previa del enlace:{" "}
                <span className="font-medium text-foreground">
                  {whatsappPreviewUrl}
                </span>
              </span>
              <a
                href={whatsappPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
              >
                Probar
                <ExternalLink className="size-3" />
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Planes y precios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="size-4 text-muted-foreground" />
            Planes y precios (Landing /)
          </CardTitle>
          <CardDescription>
            Valores mensuales en pesos argentinos (ARS) y dólares (USD) mostrados en la tabla de planes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 text-sm font-medium">
            <input
              type="checkbox"
              name="show_prices"
              className="size-4 accent-primary"
              checked={showPrices}
              onChange={(e) => setShowPrices(e.target.checked)}
            />
            Mostrar precios en la landing (si está desactivado, se muestra “Consultar valor”)
          </label>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="ps-basic">Precio Plan Club (ARS)</Label>
              <Input
                id="ps-basic"
                name="basic_price_ars"
                type="number"
                min={0}
                step={1}
                defaultValue={
                  settings.basic_price_ars !== null
                    ? String(settings.basic_price_ars)
                    : ""
                }
                placeholder="Ej: 35000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ps-pro">Precio Plan Pro (ARS)</Label>
              <Input
                id="ps-pro"
                name="pro_price_ars"
                type="number"
                min={0}
                step={1}
                defaultValue={
                  settings.pro_price_ars !== null
                    ? String(settings.pro_price_ars)
                    : ""
                }
                placeholder="Ej: 60000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ps-basic-usd">Precio Plan Club (USD)</Label>
              <Input
                id="ps-basic-usd"
                name="basic_price_usd"
                type="number"
                min={0}
                step={1}
                defaultValue={
                  settings.basic_price_usd !== null
                    ? String(settings.basic_price_usd)
                    : ""
                }
                placeholder="Ej: 25"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ps-pro-usd">Precio Plan Pro (USD)</Label>
              <Input
                id="ps-pro-usd"
                name="pro_price_usd"
                type="number"
                min={0}
                step={1}
                defaultValue={
                  settings.pro_price_usd !== null
                    ? String(settings.pro_price_usd)
                    : ""
                }
                placeholder="Ej: 49"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ps-period">Etiqueta de período</Label>
              <Input
                id="ps-period"
                name="billing_period_label"
                defaultValue={settings.billing_period_label}
                placeholder="por mes"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ps-trial">Días de prueba</Label>
              <Input
                id="ps-trial"
                name="trial_days"
                type="number"
                min={0}
                max={90}
                step={1}
                defaultValue={
                  settings.trial_days !== null ? String(settings.trial_days) : ""
                }
                placeholder="Ej: 14"
              />
              <p className="text-[11px] text-muted-foreground">
                0 o vacío oculta el badge de prueba.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ps-note">Nota al pie de precios</Label>
            <Input
              id="ps-note"
              name="pricing_note"
              defaultValue={settings.pricing_note ?? ""}
              placeholder="Ej: Sin costos de instalación · Pago por transferencia"
            />
          </div>
        </CardContent>
      </Card>

      {/* 3. Club de ejemplo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="size-4 text-muted-foreground" />
            Club de ejemplo (Demo en vivo)
          </CardTitle>
          <CardDescription>
            Club público que se destaca en la landing como demostración en vivo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {savedDemoMissingOrSuspended && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                El slug guardado anteriormente (
                <strong>{settings.demo_club_slug}</strong>) no existe o está
                suspendido, por lo que actualmente no se muestra en la landing.
                Elegí un club activo o guardá “No mostrar club demo”.
              </span>
            </div>
          )}

          <div className="max-w-md space-y-1.5">
            <Label htmlFor="ps-demo">Club destacado en la landing</Label>
            <NativeSelect
              id="ps-demo"
              name="demo_club_slug"
              className="min-h-11 sm:min-h-9"
              value={
                activeClubs.some((c) => c.slug === demoSlug) ? demoSlug : ""
              }
              onChange={(e) => setDemoSlug(e.target.value)}
            >
              <option value="">No mostrar club demo</option>
              {activeClubs.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} (/{c.slug})
                </option>
              ))}
            </NativeSelect>
          </div>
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
          Guardar configuración
        </Button>
      </div>
    </form>
  );
}
