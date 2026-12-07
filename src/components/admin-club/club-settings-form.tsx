"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw } from "lucide-react";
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
import { ImageUpload } from "@/components/admin-club/image-upload";
import { SectionBannersEditor } from "@/components/admin-club/section-banners-editor";
import { updateClubSettings } from "@/app/admin/club/[clubId]/actions";
import { getAdminClubTheme } from "@/lib/admin-theme";
import type { Club } from "@/lib/clubs";
import { getContrastForeground, isDarkHexColor } from "@/lib/public-helpers";
import { isValidHexColor } from "@/lib/validation";

const DEFAULT_PRIMARY = "#0f172a";

export function ClubSettingsForm({
  club,
  canEditSlug,
}: {
  club: Club;
  canEditSlug: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState(club.name);
  const [shortName, setShortName] = useState(club.short_name ?? "");
  const [slug, setSlug] = useState(club.slug);

  const [logoOriginal, setLogoOriginal] = useState<string | null>(
    club.logo_original_url
  );
  const [logoWhite, setLogoWhite] = useState<string | null>(
    club.logo_white_url
  );
  const [logoBlack, setLogoBlack] = useState<string | null>(
    club.logo_black_url
  );

  const [primaryColor, setPrimaryColor] = useState(
    club.primary_color || DEFAULT_PRIMARY
  );
  const [secondaryColor, setSecondaryColor] = useState<string>(
    club.secondary_color ?? ""
  );

  const validPrimary = isValidHexColor(primaryColor)
    ? primaryColor
    : DEFAULT_PRIMARY;
  const validSecondary =
    secondaryColor && isValidHexColor(secondaryColor) ? secondaryColor : null;
  const previewBrand = shortName.trim() || name.trim() || "Mi Club";
  const previewLogo = logoWhite || logoOriginal;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isValidHexColor(primaryColor)) {
      toast.error("El color principal debe tener formato #RRGGBB.");
      return;
    }
    if (secondaryColor && !isValidHexColor(secondaryColor)) {
      toast.error("El color secundario debe tener formato #RRGGBB.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateClubSettings(club.id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Ajustes guardados.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Identidad */}
      <Card>
        <CardHeader>
          <CardTitle>Identidad del club</CardTitle>
          <CardDescription>
            Nombre visible en el sitio público y dirección web del club.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cs-name">Nombre completo del club *</Label>
            <Input
              id="cs-name"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cs-short">Nombre corto</Label>
            <Input
              id="cs-short"
              name="short_name"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="Ej: Central"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="cs-slug">Slug (ruta pública /{slug})</Label>
            <Input
              id="cs-slug"
              name={canEditSlug ? "slug" : undefined}
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              readOnly={!canEditSlug}
              disabled={!canEditSlug}
              pattern={canEditSlug ? "[a-z0-9]+(-[a-z0-9]+)*" : undefined}
              required={canEditSlug}
              className={!canEditSlug ? "bg-muted/60" : undefined}
            />
            <p className="text-xs text-muted-foreground">
              {canEditSlug
                ? "Solo minúsculas, números y guiones. Editarlo cambia la URL pública."
                : "El slug solo puede ser modificado por un administrador de Clubify."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Escudos */}
      <Card>
        <CardHeader>
          <CardTitle>Escudos</CardTitle>
          <CardDescription>
            Te recomendamos subir archivos PNG con fondo transparente (hasta 5 MB
            en PNG, JPG o WEBP).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-3">
          <ImageUpload
            clubId={club.id}
            module="logos"
            name="logo_original_url"
            label="Escudo original"
            value={logoOriginal}
            savedUrl={club.logo_original_url}
            onChange={setLogoOriginal}
            previewTone="neutral"
            hint="Versión principal a color (uso general)."
          />
          <ImageUpload
            clubId={club.id}
            module="logos"
            name="logo_white_url"
            label="Escudo blanco"
            value={logoWhite}
            savedUrl={club.logo_white_url}
            onChange={setLogoWhite}
            previewTone="dark"
            hint="Se utiliza sobre fondos oscuros o de color."
          />
          <ImageUpload
            clubId={club.id}
            module="logos"
            name="logo_black_url"
            label="Escudo negro"
            value={logoBlack}
            savedUrl={club.logo_black_url}
            onChange={setLogoBlack}
            previewTone="light"
            hint="Se utiliza sobre fondos claros o blancos."
          />
        </CardContent>
      </Card>

      {/* Portadas individuales de secciones internas (Pan & Zoom) */}
      <SectionBannersEditor
        clubId={club.id}
        initialBanners={club.section_banners}
        fallbackBannerUrl={club.section_banner_url}
        primaryColor={validPrimary}
      />

      {/* Colores corporativos + preview */}
      <Card>
        <CardHeader>
          <CardTitle>Colores corporativos</CardTitle>
          <CardDescription>
            Se aplican automáticamente como tema del sitio público del club.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cs-primary">Color principal *</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Selector de color principal"
                  value={validPrimary}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
                />
                <Input
                  id="cs-primary"
                  name="primary_color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  placeholder="#0f172a"
                  pattern="^#[0-9a-fA-F]{6}$"
                  required
                  className="font-mono"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Formato hexadecimal de 6 dígitos (ej: #0f172a).
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cs-secondary">Color secundario (opcional)</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Selector de color secundario"
                  value={validSecondary ?? "#38bdf8"}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
                />
                <Input
                  id="cs-secondary"
                  name="secondary_color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  placeholder="Sin color secundario"
                  pattern="^#[0-9a-fA-F]{6}$"
                  className="font-mono"
                />
                {secondaryColor && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title="Quitar color secundario"
                    aria-label="Quitar color secundario"
                    onClick={() => setSecondaryColor("")}
                  >
                    <RotateCcw className="size-4" />
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Dejalo vacío si el club usa un único color.
              </p>
            </div>
          </div>

          {/* Vista previa en vivo de identidad */}
          {(() => {
            const primaryFg = getContrastForeground(validPrimary);
            const primaryIsDark = isDarkHexColor(validPrimary);
            const secondaryFg = validSecondary
              ? getContrastForeground(validSecondary)
              : primaryFg;
            const adaptiveLogo = primaryIsDark
              ? logoWhite || logoOriginal || logoBlack
              : logoBlack || logoOriginal || logoWhite;
            const adminTheme = getAdminClubTheme(validPrimary, validSecondary);

            return (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Vista previa en barra pública
                  </p>
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border px-4 py-3 shadow-sm transition-colors"
                    style={{
                      backgroundColor: validPrimary,
                      color: primaryFg,
                      borderBottomWidth: validSecondary ? 3 : 1,
                      borderBottomColor: validSecondary ?? "transparent",
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      {adaptiveLogo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={adaptiveLogo}
                          alt={previewBrand}
                          className="size-8 rounded object-contain"
                        />
                      ) : (
                        <div
                          className="flex size-8 items-center justify-center rounded-md text-xs font-bold"
                          style={{
                            backgroundColor:
                              validSecondary ??
                              (primaryIsDark ? "#ffffff" : "#0f172a"),
                            color: validSecondary
                              ? secondaryFg
                              : primaryIsDark
                                ? "#0f172a"
                                : "#ffffff",
                          }}
                        >
                          {previewBrand.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span className="font-semibold tracking-tight">
                        {previewBrand}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                      <span className="underline underline-offset-4">
                        Inicio
                      </span>
                      <span className="opacity-80">Club</span>
                      <span className="opacity-80">Planteles</span>
                      <span className="opacity-80">Noticias</span>
                      <span
                        className="rounded-md px-2.5 py-1 font-semibold"
                        style={{
                          backgroundColor:
                            validSecondary ??
                            (primaryIsDark
                              ? "rgba(255,255,255,0.18)"
                              : "rgba(15,23,42,0.12)"),
                          color: validSecondary ? secondaryFg : primaryFg,
                        }}
                      >
                        Asociate
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900">
                    <span className="text-xs font-medium text-slate-600">
                      Acento en modo claro
                    </span>
                    <span
                      className="rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{ color: adminTheme.accentLight }}
                    >
                      Sección activa
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-zinc-100">
                    <span className="text-xs font-medium text-zinc-400">
                      Acento en modo oscuro
                    </span>
                    <span
                      className="rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{ color: adminTheme.accentDark }}
                    >
                      Sección activa
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending && <Loader2 className="animate-spin" />}
          Guardar ajustes
        </Button>
      </div>
    </form>
  );
}
