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
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { ClubContact, SocialLinkKey } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const CONTACT_EXTRA: Record<
  AppLocale,
  {
    iframeError: string;
    savedToast: string;
    locationTitle: string;
    locationDesc: string;
    addressPlaceholder: string;
    mapHint: string;
    phonesTitle: string;
    phonesDesc: string;
    contact1Title: string;
    contact2Title: string;
    phonePlaceholder: string;
    role1Placeholder: string;
    role2Placeholder: string;
    emailCardTitle: string;
    emailCardDesc: string;
    emailPlaceholder: string;
    emailRoutingPre: string;
    emailRoutingBold: string;
    socialDesc: string;
    whatsappLabel: string;
  }
> = {
  "es-AR": {
    iframeError:
      "Pegá únicamente el enlace de Google Maps (https://...), no el código <iframe ...>.",
    savedToast: "Contacto guardado.",
    locationTitle: "Ubicación",
    locationDesc:
      "Dirección de la sede o estadio y enlace para abrir en Google Maps.",
    addressPlaceholder: "Ej: Av. San Martín 1250, Ciudad",
    mapHint: "Pegá solo el enlace web (https://...), no un código <iframe>.",
    phonesTitle: "Teléfonos y WhatsApp",
    phonesDesc: "Líneas de atención visibles en la página de Contacto.",
    contact1Title: "Contacto 1",
    contact2Title: "Contacto 2",
    phonePlaceholder: "+54 9 11 ...",
    role1Placeholder: "Ej: Secretaría",
    role2Placeholder: "Ej: Prensa / Socios",
    emailCardTitle: "Correo electrónico",
    emailCardDesc: "Casilla oficial para recibir consultas desde el sitio web.",
    emailPlaceholder: "contacto@tuclub.com.ar",
    emailRoutingPre: "El formulario de la web pública envía las consultas",
    emailRoutingBold: "únicamente a este correo",
    socialDesc:
      "Ingresá el enlace completo (https://...) de las redes activas del club.",
    whatsappLabel: "WhatsApp (enlace)",
  },
  "es-ES": {
    iframeError:
      "Pega únicamente el enlace de Google Maps (https://...), no el código <iframe ...>.",
    savedToast: "Contacto guardado.",
    locationTitle: "Ubicación",
    locationDesc:
      "Dirección de la sede o estadio y enlace para abrir en Google Maps.",
    addressPlaceholder: "Ej: Av. Principal 1250, Ciudad",
    mapHint: "Pega solo el enlace web (https://...), no un código <iframe>.",
    phonesTitle: "Teléfonos y WhatsApp",
    phonesDesc: "Líneas de atención visibles en la página de Contacto.",
    contact1Title: "Contacto 1",
    contact2Title: "Contacto 2",
    phonePlaceholder: "+34 600 ...",
    role1Placeholder: "Ej: Secretaría",
    role2Placeholder: "Ej: Prensa / Socios",
    emailCardTitle: "Correo electrónico",
    emailCardDesc:
      "Dirección oficial para recibir consultas desde el sitio web.",
    emailPlaceholder: "contacto@tuclub.es",
    emailRoutingPre: "El formulario de la web pública envía las consultas",
    emailRoutingBold: "únicamente a este correo",
    socialDesc:
      "Introduce el enlace completo (https://...) de las redes activas del club.",
    whatsappLabel: "WhatsApp (enlace)",
  },
  en: {
    iframeError:
      "Paste only the Google Maps link (https://...), not the <iframe ...> embed code.",
    savedToast: "Contact saved.",
    locationTitle: "Location",
    locationDesc: "Club headquarters or stadium address and Google Maps link.",
    addressPlaceholder: "e.g. 1250 Main St, City",
    mapHint: "Paste only the web link (https://...), not an <iframe> code.",
    phonesTitle: "Phones & WhatsApp",
    phonesDesc: "Contact lines shown on the public Contact page.",
    contact1Title: "Contact 1",
    contact2Title: "Contact 2",
    phonePlaceholder: "+1 555 ...",
    role1Placeholder: "e.g. Front Office",
    role2Placeholder: "e.g. Press / Members",
    emailCardTitle: "Email",
    emailCardDesc: "Official inbox for inquiries from the public website.",
    emailPlaceholder: "contact@yourclub.com",
    emailRoutingPre: "The public website contact form sends inquiries",
    emailRoutingBold: "exclusively to this email",
    socialDesc: "Enter the full URL (https://...) of your club's active profiles.",
    whatsappLabel: "WhatsApp (link)",
  },
};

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
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = CONTACT_EXTRA[adminLocale];
  const [pending, startTransition] = useTransition();
  const socials = contact?.social_links ?? {};

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const mapUrl = String(formData.get("map_url") ?? "");
    if (/<iframe/i.test(mapUrl)) {
      toast.error(t.iframeError);
      return;
    }

    startTransition(async () => {
      const result = await upsertClubContact(clubId, formData);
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
      {/* 1. Ubicación */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            {t.locationTitle}
          </CardTitle>
          <CardDescription>{t.locationDesc}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cc-address">{copy.clubModule.addressLabel}</Label>
            <Input
              id="cc-address"
              name="address"
              defaultValue={contact?.address ?? ""}
              placeholder={t.addressPlaceholder}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cc-map">{copy.clubModule.mapUrlLabel}</Label>
            <Input
              id="cc-map"
              name="map_url"
              type="url"
              defaultValue={contact?.map_url ?? ""}
              placeholder="https://maps.app.goo.gl/..."
            />
            <p className="text-xs text-muted-foreground">{t.mapHint}</p>
          </div>
        </CardContent>
      </Card>

      {/* 2. Teléfonos y WhatsApp */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="size-4 text-muted-foreground" />
            {t.phonesTitle}
          </CardTitle>
          <CardDescription>{t.phonesDesc}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.contact1Title}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c1-phone">{copy.clubModule.phone1Label}</Label>
              <Input
                id="cc-c1-phone"
                name="contact1_phone"
                type="tel"
                defaultValue={contact?.contact1_phone ?? ""}
                placeholder={t.phonePlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c1-role">{copy.clubModule.role1Label}</Label>
              <Input
                id="cc-c1-role"
                name="contact1_role"
                defaultValue={contact?.contact1_role ?? ""}
                placeholder={t.role1Placeholder}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.contact2Title}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c2-phone">{copy.clubModule.phone2Label}</Label>
              <Input
                id="cc-c2-phone"
                name="contact2_phone"
                type="tel"
                defaultValue={contact?.contact2_phone ?? ""}
                placeholder={t.phonePlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cc-c2-role">{copy.clubModule.role2Label}</Label>
              <Input
                id="cc-c2-role"
                name="contact2_role"
                defaultValue={contact?.contact2_role ?? ""}
                placeholder={t.role2Placeholder}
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
            {t.emailCardTitle}
          </CardTitle>
          <CardDescription>{t.emailCardDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="max-w-md space-y-1.5">
            <Label htmlFor="cc-email">{copy.clubModule.emailLabel}</Label>
            <Input
              id="cc-email"
              name="email"
              type="email"
              defaultValue={contact?.email ?? ""}
              placeholder={t.emailPlaceholder}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {t.emailRoutingPre}{" "}
            <strong className="text-foreground">{t.emailRoutingBold}</strong>.
          </p>
        </CardContent>
      </Card>

      {/* 4. Redes sociales */}
      <Card>
        <CardHeader>
          <CardTitle>{copy.clubModule.socialTitle}</CardTitle>
          <CardDescription>{t.socialDesc}</CardDescription>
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
                  {f.key === "whatsapp" ? t.whatsappLabel : f.label}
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
          {copy.clubModule.saveContactBtn}
        </Button>
      </div>
    </form>
  );
}
