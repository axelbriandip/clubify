"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Play,
  Share2,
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
import { upsertClubContact } from "@/app/admin/club/[clubId]/phase4-actions";
import type { ClubContact, SocialLinkKey } from "@/lib/clubs";

const SOCIAL_FIELDS: {
  key: SocialLinkKey;
  label: string;
  placeholder: string;
  icon: typeof Camera;
}[] = [
  {
    key: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/tuclub",
    icon: Camera,
  },
  {
    key: "facebook",
    label: "Facebook",
    placeholder: "https://facebook.com/tuclub",
    icon: Share2,
  },
  {
    key: "x",
    label: "X (Twitter)",
    placeholder: "https://x.com/tuclub",
    icon: Share2,
  },
  {
    key: "youtube",
    label: "YouTube",
    placeholder: "https://youtube.com/@tuclub",
    icon: Play,
  },
  {
    key: "tiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@tuclub",
    icon: Music2,
  },
  {
    key: "whatsapp",
    label: "WhatsApp (enlace)",
    placeholder: "https://wa.me/5491112345678",
    icon: MessageCircle,
  },
];

export function ContactForm({
  clubId,
  contact,
}: {
  clubId: string;
  contact: ClubContact | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const socials = contact?.social_links ?? {};

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const mapUrl = String(formData.get("map_url") ?? "");
    if (/<iframe/i.test(mapUrl)) {
      toast.error(
        "Pegá únicamente el enlace de Google Maps (https://...), no el código <iframe ...>."
      );
      return;
    }

    startTransition(async () => {
      const result = await upsertClubContact(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Contacto guardado.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* 1. Ubicación */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            Ubicación
          </CardTitle>
          <CardDescription>
            Dirección de la sede o estadio y enlace para abrir en Google Maps.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cc-address">Dirección de la sede / estadio</Label>
            <Input
              id="cc-address"
              name="address"
              defaultValue={contact?.address ?? ""}
              placeholder="Ej: Av. San Martín 1250, Ciudad"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cc-map">Enlace de Google Maps</Label>
            <Input
              id="cc-map"
              name="map_url"
              type="url"
              defaultValue={contact?.map_url ?? ""}
              placeholder="https://maps.app.goo.gl/..."
            />
            <p className="text-xs text-muted-foreground">
              Pegá solo el enlace web (https://...), no un código &lt;iframe&gt;.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 2. Teléfonos y WhatsApp */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="size-4 text-muted-foreground" />
            Teléfonos y WhatsApp
          </CardTitle>
          <CardDescription>
            Líneas de atención visibles en la página de Contacto.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Contacto 1
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c1-phone">Teléfono</Label>
              <Input
                id="cc-c1-phone"
                name="contact1_phone"
                type="tel"
                defaultValue={contact?.contact1_phone ?? ""}
                placeholder="+54 9 11 ..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c1-role">Cargo / Área</Label>
              <Input
                id="cc-c1-role"
                name="contact1_role"
                defaultValue={contact?.contact1_role ?? ""}
                placeholder="Ej: Secretaría"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Contacto 2
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c2-phone">Teléfono</Label>
              <Input
                id="cc-c2-phone"
                name="contact2_phone"
                type="tel"
                defaultValue={contact?.contact2_phone ?? ""}
                placeholder="+54 9 11 ..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c2-role">Cargo / Área</Label>
              <Input
                id="cc-c2-role"
                name="contact2_role"
                defaultValue={contact?.contact2_role ?? ""}
                placeholder="Ej: Prensa / Socios"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Correo electrónico */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="size-4 text-muted-foreground" />
            Correo electrónico
          </CardTitle>
          <CardDescription>
            Casilla oficial para recibir consultas desde el sitio web.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="max-w-md space-y-1.5">
            <Label htmlFor="cc-email">Correo institucional</Label>
            <Input
              id="cc-email"
              name="email"
              type="email"
              defaultValue={contact?.email ?? ""}
              placeholder="contacto@tuclub.com.ar"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            El formulario de la web pública envía las consultas{" "}
            <strong className="text-foreground">únicamente a este correo</strong>.
          </p>
        </CardContent>
      </Card>

      {/* 4. Redes sociales */}
      <Card>
        <CardHeader>
          <CardTitle>Redes sociales</CardTitle>
          <CardDescription>
            Ingresá el enlace completo (https://...) de las redes activas del
            club.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.key} className="space-y-1.5">
                <Label
                  htmlFor={`cc-social-${f.key}`}
                  className="flex items-center gap-1.5"
                >
                  <Icon className="size-3.5 text-muted-foreground" />
                  {f.label}
                </Label>
                <Input
                  id={`cc-social-${f.key}`}
                  name={`social_${f.key}`}
                  type="url"
                  defaultValue={socials[f.key] ?? ""}
                  placeholder={f.placeholder}
                />
              </div>
            );
          })}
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
          Guardar contacto
        </Button>
      </div>
    </form>
  );
}
