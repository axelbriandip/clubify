"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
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
import { ImageUpload } from "@/components/admin-club/image-upload";
import { SectionBannersEditor } from "@/components/admin-club/section-banners-editor";
import { ClubColorPicker } from "@/components/shared/club-color-picker";
import { updateClubSettings } from "@/app/admin/club/[clubId]/actions";
import { getAdminClubTheme } from "@/lib/admin-theme";
import {
  resolveClubLogo,
  type ClubThemeMode,
  type LogoOnDarkMode,
  type LogoOnLightMode,
} from "@/lib/club-logo";
import {
  VISIBLE_SECTION_KEYS,
  type Club,
  type VisibleSectionKey,
  type VisibleSections,
} from "@/lib/clubs";
import {
  APP_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_META,
  getAdminClubCopy,
  normalizeLocale,
  type AppLocale,
} from "@/lib/i18n";
import {
  getContrastForeground,
  isDarkHexColor,
  normalizeVisibleSections,
} from "@/lib/public-helpers";
import { CLUB_TIMEZONES, DEFAULT_TIME_ZONE } from "@/lib/timezones";
import { isValidHexColor } from "@/lib/validation";

const DEFAULT_PRIMARY = "#09090b";

const SETTINGS_EXTRA: Record<
  AppLocale,
  {
    invalidPrimary: string;
    invalidSecondary: string;
    slugHintEditable: string;
    slugHintReadonly: string;
    crestOriginalHint: string;
    crestWhiteHint: string;
    crestBlackHint: string;
    navbarPreviewTitle: string;
    previewHome: string;
    previewClub: string;
    previewSquads: string;
    previewNews: string;
    previewJoin: string;
    accentLightLabel: string;
    accentDarkLabel: string;
    activeSectionLabel: string;
  }
> = {
  "es-AR": {
    invalidPrimary: "El color principal debe tener formato #RRGGBB.",
    invalidSecondary: "El color secundario debe tener formato #RRGGBB.",
    slugHintEditable:
      "Solo minúsculas, números y guiones. Editarlo cambia la URL pública.",
    slugHintReadonly:
      "El slug solo puede ser modificado por un administrador de Grex Club.",
    crestOriginalHint: "Versión principal a color (uso general).",
    crestWhiteHint: "Se utiliza sobre fondos oscuros o de color.",
    crestBlackHint: "Se utiliza sobre fondos claros o blancos.",
    navbarPreviewTitle: "Vista previa en barra pública",
    previewHome: "Inicio",
    previewClub: "Club",
    previewSquads: "Planteles",
    previewNews: "Noticias",
    previewJoin: "Asociate",
    accentLightLabel: "Acento en modo claro",
    accentDarkLabel: "Acento en modo oscuro",
    activeSectionLabel: "Sección activa",
  },
  "es-ES": {
    invalidPrimary: "El color principal debe tener formato #RRGGBB.",
    invalidSecondary: "El color secundario debe tener formato #RRGGBB.",
    slugHintEditable:
      "Solo minúsculas, números y guiones. Editarlo cambia la URL pública.",
    slugHintReadonly:
      "El slug solo puede ser modificado por un administrador de Grex Club.",
    crestOriginalHint: "Versión principal a color (uso general).",
    crestWhiteHint: "Se utiliza sobre fondos oscuros o de color.",
    crestBlackHint: "Se utiliza sobre fondos claros o blancos.",
    navbarPreviewTitle: "Vista previa en barra pública",
    previewHome: "Inicio",
    previewClub: "Club",
    previewSquads: "Plantillas",
    previewNews: "Noticias",
    previewJoin: "Hazte socio",
    accentLightLabel: "Acento en modo claro",
    accentDarkLabel: "Acento en modo oscuro",
    activeSectionLabel: "Sección activa",
  },
  en: {
    invalidPrimary: "Primary color must use #RRGGBB format.",
    invalidSecondary: "Secondary color must use #RRGGBB format.",
    slugHintEditable:
      "Lowercase letters, numbers, and hyphens only. Changing it updates the public URL.",
    slugHintReadonly: "Only a Grex Club administrator can change the slug.",
    crestOriginalHint: "Main full-color version (general use).",
    crestWhiteHint: "Used over dark or colored backgrounds.",
    crestBlackHint: "Used over light or white backgrounds.",
    navbarPreviewTitle: "Public navbar preview",
    previewHome: "Home",
    previewClub: "Club",
    previewSquads: "Squads",
    previewNews: "News",
    previewJoin: "Join us",
    accentLightLabel: "Light mode accent",
    accentDarkLabel: "Dark mode accent",
    activeSectionLabel: "Active section",
  },
};

export function ClubSettingsForm({
  club,
  canEditSlug,
  adminLocale,
}: {
  club: Club;
  canEditSlug: boolean;
  adminLocale?: AppLocale;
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
  const [logoOnLight, setLogoOnLight] = useState<LogoOnLightMode>(
    club.logo_on_light ?? "auto"
  );
  const [logoOnDark, setLogoOnDark] = useState<LogoOnDarkMode>(
    club.logo_on_dark ?? "auto"
  );
  const [defaultTheme, setDefaultTheme] = useState<ClubThemeMode>(
    club.default_theme ?? "light"
  );
  const [visibleSections, setVisibleSections] = useState<VisibleSections>(() =>
    normalizeVisibleSections(club.visible_sections)
  );
  const effectiveLocale = normalizeLocale(adminLocale ?? club.locale);
  const copy = getAdminClubCopy(effectiveLocale);
  const extra = SETTINGS_EXTRA[effectiveLocale];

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
      toast.error(extra.invalidPrimary);
      return;
    }
    if (secondaryColor && !isValidHexColor(secondaryColor)) {
      toast.error(extra.invalidSecondary);
      return;
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateClubSettings(club.id, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? copy.settings.savedToast);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Identidad */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{copy.settings.identityTitle}</CardTitle>
            <CardDescription>{copy.settings.identityDescription}</CardDescription>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cs-name">{copy.settings.nameLabel}</Label>
            <Input
              id="cs-name"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cs-short">{copy.settings.shortNameLabel}</Label>
            <Input
              id="cs-short"
              name="short_name"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder={copy.settings.shortNamePlaceholder}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="cs-footer-tagline">
              {copy.settings.footerTaglineLabel}
            </Label>
            <Input
              id="cs-footer-tagline"
              name="footer_tagline"
              maxLength={100}
              defaultValue={club.footer_tagline ?? ""}
              placeholder={copy.settings.footerTaglinePlaceholder}
            />
            <p className="text-xs text-muted-foreground">
              {copy.settings.footerTaglineHint}
            </p>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="cs-slug">
              {copy.settings.slugLabel} /{slug})
            </Label>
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
              {canEditSlug ? extra.slugHintEditable : extra.slugHintReadonly}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Idioma y zona horaria */}
      <Card>
        <CardHeader>
          <CardTitle>{copy.settings.regionalTitle}</CardTitle>
          <CardDescription>{copy.settings.regionalDescription}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cs-locale">{copy.settings.localeLabel}</Label>
            <NativeSelect
              id="cs-locale"
              name="locale"
              defaultValue={club.locale ?? DEFAULT_LOCALE}
            >
              {APP_LOCALES.map((loc) => (
                <option key={loc} value={loc}>
                  {LOCALE_META[loc].label}
                </option>
              ))}
            </NativeSelect>
            <p className="text-xs text-muted-foreground">
              {copy.settings.localeHint}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-timezone">{copy.settings.timezoneLabel}</Label>
            <NativeSelect
              id="cs-timezone"
              name="timezone"
              defaultValue={club.timezone ?? DEFAULT_TIME_ZONE}
            >
              {CLUB_TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </NativeSelect>
            <p className="text-xs text-muted-foreground">
              {copy.settings.timezoneHint}
            </p>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="cs-default-theme">
              {copy.themeAndLogos.defaultThemeLabel}
            </Label>
            <NativeSelect
              id="cs-default-theme"
              name="default_theme"
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as ClubThemeMode)}
            >
              <option value="light">{copy.themeAndLogos.themeLight}</option>
              <option value="dark">{copy.themeAndLogos.themeDark}</option>
            </NativeSelect>
            <p className="text-xs text-muted-foreground">
              {copy.themeAndLogos.defaultThemeHint}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Escudos */}
      <Card>
        <CardHeader>
          <CardTitle>{copy.settings.crestsTitle}</CardTitle>
          <CardDescription>{copy.settings.crestsDescription}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-3">
          <ImageUpload
            clubId={club.id}
            module="logos"
            name="logo_original_url"
            label={copy.settings.crestOriginalLabel}
            value={logoOriginal}
            savedUrl={club.logo_original_url}
            onChange={setLogoOriginal}
            previewTone="neutral"
            hint={extra.crestOriginalHint}
          />
          <ImageUpload
            clubId={club.id}
            module="logos"
            name="logo_white_url"
            label={copy.settings.crestWhiteLabel}
            value={logoWhite}
            savedUrl={club.logo_white_url}
            onChange={setLogoWhite}
            previewTone="dark"
            hint={extra.crestWhiteHint}
          />
          <ImageUpload
            clubId={club.id}
            module="logos"
            name="logo_black_url"
            label={copy.settings.crestBlackLabel}
            value={logoBlack}
            savedUrl={club.logo_black_url}
            onChange={setLogoBlack}
            previewTone="light"
            hint={extra.crestBlackHint}
          />
        </CardContent>
      </Card>

      {/* Visibilidad del escudo según el fondo */}
      <Card>
        <CardHeader>
          <CardTitle>{copy.themeAndLogos.logoVisibilityTitle}</CardTitle>
          <CardDescription>
            {copy.themeAndLogos.logoVisibilityDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cs-logo-on-light">
                {copy.themeAndLogos.logoOnLightLabel}
              </Label>
              <NativeSelect
                id="cs-logo-on-light"
                name="logo_on_light"
                value={logoOnLight}
                onChange={(e) =>
                  setLogoOnLight(e.target.value as LogoOnLightMode)
                }
              >
                <option value="auto">
                  {copy.themeAndLogos.logoOptionAutoLight}
                </option>
                <option value="original">
                  {copy.themeAndLogos.logoOptionOriginal}
                </option>
                <option value="black">
                  {copy.themeAndLogos.logoOptionBlack}
                </option>
                <option value="white">
                  {copy.themeAndLogos.logoOptionWhite}
                </option>
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cs-logo-on-dark">
                {copy.themeAndLogos.logoOnDarkLabel}
              </Label>
              <NativeSelect
                id="cs-logo-on-dark"
                name="logo_on_dark"
                value={logoOnDark}
                onChange={(e) =>
                  setLogoOnDark(e.target.value as LogoOnDarkMode)
                }
              >
                <option value="auto">
                  {copy.themeAndLogos.logoOptionAutoDark}
                </option>
                <option value="white">
                  {copy.themeAndLogos.logoOptionWhite}
                </option>
                <option value="original">
                  {copy.themeAndLogos.logoOptionOriginal}
                </option>
                <option value="black">
                  {copy.themeAndLogos.logoOptionBlack}
                </option>
              </NativeSelect>
            </div>
          </div>

          {(() => {
            const previewInput = {
              logo_original_url: logoOriginal,
              logo_white_url: logoWhite,
              logo_black_url: logoBlack,
              logo_on_light: logoOnLight,
              logo_on_dark: logoOnDark,
            };
            const lightResolved = resolveClubLogo(previewInput, "light");
            const darkResolved = resolveClubLogo(previewInput, "dark");

            return (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4 text-zinc-900">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold">
                      {copy.themeAndLogos.previewLightTitle}
                    </p>
                    <p className="text-[11px] text-zinc-500">#FAFAFA</p>
                  </div>
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white p-1.5">
                    {lightResolved ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={lightResolved}
                        alt={copy.themeAndLogos.previewLightTitle}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] font-medium text-zinc-400">
                        {copy.themeAndLogos.noLogoUploaded}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/15 p-4 text-white"
                  style={{ backgroundColor: "#09090b" }}
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold">
                      {copy.themeAndLogos.previewDarkTitle}
                    </p>
                    <p className="text-[11px] text-zinc-400">#09090B</p>
                  </div>
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 p-1.5">
                    {darkResolved ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={darkResolved}
                        alt={copy.themeAndLogos.previewDarkTitle}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] font-medium text-zinc-400">
                        {copy.themeAndLogos.noLogoUploaded}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Portadas individuales de secciones internas (Pan & Zoom) */}
      <SectionBannersEditor
        clubId={club.id}
        initialBanners={club.section_banners}
        fallbackBannerUrl={club.section_banner_url}
        primaryColor={validPrimary}
        headerAction={
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        }
      />

      {/* Colores corporativos + preview */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{copy.themeAndLogos.colorsTitle}</CardTitle>
            <CardDescription>
              {copy.themeAndLogos.colorsDescription}
            </CardDescription>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ClubColorPicker
              id="cs-primary"
              name="primary_color"
              label={copy.themeAndLogos.primaryColorLabel}
              value={primaryColor}
              onChange={setPrimaryColor}
              locale={effectiveLocale}
              legacyNoteLabel={copy.themeAndLogos.legacyColorNote}
            />

            <ClubColorPicker
              id="cs-secondary"
              name="secondary_color"
              label={copy.themeAndLogos.secondaryColorLabel}
              value={secondaryColor}
              onChange={setSecondaryColor}
              locale={effectiveLocale}
              optional
              noneLabel={copy.themeAndLogos.noSecondaryColor}
              clearLabel={copy.themeAndLogos.clearSecondaryColor}
              legacyNoteLabel={copy.themeAndLogos.legacyColorNote}
            />
          </div>

          {/* Vista previa en vivo de identidad */}
          {(() => {
            const primaryFg = getContrastForeground(validPrimary);
            const primaryIsDark = isDarkHexColor(validPrimary);
            const secondaryFg = validSecondary
              ? getContrastForeground(validSecondary)
              : primaryFg;
            const adaptiveLogo = resolveClubLogo(
              {
                logo_original_url: logoOriginal,
                logo_white_url: logoWhite,
                logo_black_url: logoBlack,
                logo_on_light: logoOnLight,
                logo_on_dark: logoOnDark,
              },
              primaryIsDark ? "dark" : "light"
            );
            const adminTheme = getAdminClubTheme(validPrimary, validSecondary);

            return (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {extra.navbarPreviewTitle}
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
                              (primaryIsDark ? "#ffffff" : "#09090b"),
                            color: validSecondary
                              ? secondaryFg
                              : primaryIsDark
                                ? "#09090b"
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
                        {extra.previewHome}
                      </span>
                      <span className="opacity-80">{extra.previewClub}</span>
                      <span className="opacity-80">{extra.previewSquads}</span>
                      <span className="opacity-80">{extra.previewNews}</span>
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
                        {extra.previewJoin}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-zinc-900">
                    <span className="text-xs font-medium text-zinc-600">
                      {extra.accentLightLabel}
                    </span>
                    <span
                      className="rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{ color: adminTheme.accentLight }}
                    >
                      {extra.activeSectionLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-zinc-100">
                    <span className="text-xs font-medium text-zinc-400">
                      {extra.accentDarkLabel}
                    </span>
                    <span
                      className="rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{ color: adminTheme.accentDark }}
                    >
                      {extra.activeSectionLabel}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{copy.settings.visibleSectionsTitle}</CardTitle>
            <CardDescription>
              {copy.settings.visibleSectionsDescription}
            </CardDescription>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {copy.common.save}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <input
            type="hidden"
            name="visible_sections_json"
            value={JSON.stringify(visibleSections)}
          />

          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm">
            <span className="font-medium text-foreground">
              {extra.previewHome}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Lock className="size-3.5" />
              {copy.settings.visibleSectionsHomeNote}
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {VISIBLE_SECTION_KEYS.filter((key) => key !== "sponsors").map(
              (key: VisibleSectionKey) => {
                const checked = visibleSections[key] !== false;
                return (
                  <label
                    key={key}
                    className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-2 text-sm transition-colors hover:bg-muted/40"
                  >
                    <span className="font-medium text-foreground">
                      {copy.settings.sectionLabels[key]}
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setVisibleSections((prev) => ({
                          ...prev,
                          [key]: e.target.checked,
                        }))
                      }
                      className="size-4 accent-primary"
                    />
                  </label>
                );
              }
            )}
          </div>

          {visibleSections.quienes_somos === false &&
            visibleSections.historia === false &&
            visibleSections.contacto === false && (
              <p className="text-xs text-muted-foreground">
                {copy.settings.visibleSectionsDisabledHint}
              </p>
            )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending && <Loader2 className="animate-spin" />}
          {copy.settings.saveButton}
        </Button>
      </div>
    </form>
  );
}
