import type { AppLocale } from "./types";

export type AdminClubCopy = {
  nav: {
    overview: string;
    homeEditor: string;
    club: string;
    squads: string;
    news: string;
    sponsors: string;
    members: string;
    settings: string;
    plan: string;
    profile: string;
    viewPublicSite: string;
    backToSuperadmin: string;
    logout: string;
    clubPanelLabel: string;
    menuTitle: string;
    readOnlySuspended: string;
  };
  settings: {
    pageTitle: string;
    pageSubtitle: string;
    identityTitle: string;
    identityDescription: string;
    nameLabel: string;
    shortNameLabel: string;
    shortNamePlaceholder: string;
    slugLabel: string;
    regionalTitle: string;
    regionalDescription: string;
    localeLabel: string;
    localeHint: string;
    timezoneLabel: string;
    timezoneHint: string;
    saveButton: string;
    savedToast: string;
  };
  matches: {
    dateTimeLabel: string;
    timezoneNotePrefix: string;
    timeSuffix: string;
    notScheduled: string;
  };
  news: {
    publishAtLabel: string;
    publishAtHintPrefix: string;
    createdPrefix: string;
    scheduledBadge: string;
    publishedBadge: string;
    draftBadge: string;
  };
  themeAndLogos: {
    defaultThemeLabel: string;
    defaultThemeHint: string;
    themeLight: string;
    themeDark: string;
    colorsTitle: string;
    colorsDescription: string;
    primaryColorLabel: string;
    secondaryColorLabel: string;
    noSecondaryColor: string;
    clearSecondaryColor: string;
    legacyColorNote: string;
    logoVisibilityTitle: string;
    logoVisibilityDescription: string;
    logoOnLightLabel: string;
    logoOnDarkLabel: string;
    logoOptionAutoLight: string;
    logoOptionAutoDark: string;
    logoOptionOriginal: string;
    logoOptionBlack: string;
    logoOptionWhite: string;
    previewLightTitle: string;
    previewDarkTitle: string;
    noLogoUploaded: string;
  };
};

export const ADMIN_CLUB_COPY: Record<AppLocale, AdminClubCopy> = {
  "es-AR": {
    nav: {
      overview: "Resumen",
      homeEditor: "Portada",
      club: "Club",
      squads: "Planteles",
      news: "Noticias",
      sponsors: "Sponsors",
      members: "Socios",
      settings: "Ajustes",
      plan: "Mi Plan",
      profile: "Mi Usuario",
      viewPublicSite: "Ver sitio público",
      backToSuperadmin: "Volver a Superadmin",
      logout: "Cerrar sesión",
      clubPanelLabel: "Panel del club",
      menuTitle: "Navegación del club",
      readOnlySuspended: "Modo solo lectura · Club suspendido",
    },
    settings: {
      pageTitle: "Ajustes del club",
      pageSubtitle:
        "Identidad, idioma regional, zona horaria, escudos, portadas y colores oficiales.",
      identityTitle: "Identidad del club",
      identityDescription:
        "Nombre visible en el sitio público y dirección web del club.",
      nameLabel: "Nombre completo del club *",
      shortNameLabel: "Nombre corto",
      shortNamePlaceholder: "Ej: Central",
      slugLabel: "Slug (ruta pública",
      regionalTitle: "Idioma y zona horaria",
      regionalDescription:
        "Define el idioma del sitio público y la zona horaria oficial para partidos y noticias programadas.",
      localeLabel: "Idioma y formato regional",
      localeHint:
        "Adapta textos, fechas y modismos en el sitio público y en este panel.",
      timezoneLabel: "Zona horaria del club",
      timezoneHint:
        "Los horarios de partidos y publicaciones programadas se guardan y muestran en esta zona horaria.",
      saveButton: "Guardar ajustes",
      savedToast: "Ajustes guardados.",
    },
    matches: {
      dateTimeLabel: "Fecha y hora del partido",
      timezoneNotePrefix: "Horario en zona del club:",
      timeSuffix: "hs",
      notScheduled: "Sin fecha",
    },
    news: {
      publishAtLabel: "Fecha de publicación",
      publishAtHintPrefix: "Zona horaria del club:",
      createdPrefix: "Creada:",
      scheduledBadge: "Programada",
      publishedBadge: "Publicada",
      draftBadge: "Borrador",
    },
    themeAndLogos: {
      defaultThemeLabel: "Tema predeterminado del sitio público",
      defaultThemeHint:
        "Los visitantes podrán alternar entre claro y oscuro desde la barra superior.",
      themeLight: "Claro (por defecto)",
      themeDark: "Oscuro",
      colorsTitle: "Colores corporativos",
      colorsDescription:
        "Elegí entre la paleta institucional curada para garantizar contraste y legibilidad en modo claro y oscuro.",
      primaryColorLabel: "Color principal *",
      secondaryColorLabel: "Color secundario (opcional)",
      noSecondaryColor: "Sin color secundario",
      clearSecondaryColor: "Quitar secundario",
      legacyColorNote: "Color personalizado previo conservado:",
      logoVisibilityTitle: "Visibilidad del escudo según el fondo",
      logoVisibilityDescription:
        "Definí qué versión del escudo se muestra automáticamente o manualmente sobre fondos claros y oscuros.",
      logoOnLightLabel: "Sobre fondos claros",
      logoOnDarkLabel: "Sobre fondos oscuros",
      logoOptionAutoLight: "Automático (Original → Negro)",
      logoOptionAutoDark: "Automático (Blanco → Original)",
      logoOptionOriginal: "Escudo original",
      logoOptionBlack: "Escudo negro",
      logoOptionWhite: "Escudo blanco",
      previewLightTitle: "Vista previa sobre fondo claro",
      previewDarkTitle: "Vista previa sobre fondo oscuro",
      noLogoUploaded: "Sin escudo",
    },
  },
  "es-ES": {
    nav: {
      overview: "Resumen",
      homeEditor: "Portada",
      club: "Club",
      squads: "Plantillas",
      news: "Noticias",
      sponsors: "Patrocinadores",
      members: "Socios",
      settings: "Ajustes",
      plan: "Mi Plan",
      profile: "Mi Usuario",
      viewPublicSite: "Ver web pública",
      backToSuperadmin: "Volver a Superadmin",
      logout: "Cerrar sesión",
      clubPanelLabel: "Panel del club",
      menuTitle: "Navegación del club",
      readOnlySuspended: "Modo solo lectura · Club suspendido",
    },
    settings: {
      pageTitle: "Ajustes del club",
      pageSubtitle:
        "Identidad, idioma regional, zona horaria, escudos, cabeceras y colores oficiales.",
      identityTitle: "Identidad del club",
      identityDescription:
        "Nombre visible en la web pública y dirección web del club.",
      nameLabel: "Nombre completo del club *",
      shortNameLabel: "Nombre corto",
      shortNamePlaceholder: "Ej: Central",
      slugLabel: "Slug (ruta pública",
      regionalTitle: "Idioma y zona horaria",
      regionalDescription:
        "Define el idioma de la web pública y la zona horaria oficial para partidos y noticias programadas.",
      localeLabel: "Idioma y formato regional",
      localeHint:
        "Adapta textos, fechas y expresiones en la web pública y en este panel.",
      timezoneLabel: "Zona horaria del club",
      timezoneHint:
        "Los horarios de partidos y publicaciones programadas se guardan y muestran en esta zona horaria.",
      saveButton: "Guardar ajustes",
      savedToast: "Ajustes guardados.",
    },
    matches: {
      dateTimeLabel: "Fecha y hora del partido",
      timezoneNotePrefix: "Horario en zona del club:",
      timeSuffix: "h",
      notScheduled: "Sin fecha",
    },
    news: {
      publishAtLabel: "Fecha de publicación",
      publishAtHintPrefix: "Zona horaria del club:",
      createdPrefix: "Creada:",
      scheduledBadge: "Programada",
      publishedBadge: "Publicada",
      draftBadge: "Borrador",
    },
    themeAndLogos: {
      defaultThemeLabel: "Tema predeterminado de la web pública",
      defaultThemeHint:
        "Los visitantes podrán alternar entre claro y oscuro desde la barra superior.",
      themeLight: "Claro (por defecto)",
      themeDark: "Oscuro",
      colorsTitle: "Colores corporativos",
      colorsDescription:
        "Elige entre la paleta institucional curada para garantizar contraste y legibilidad en modo claro y oscuro.",
      primaryColorLabel: "Color principal *",
      secondaryColorLabel: "Color secundario (opcional)",
      noSecondaryColor: "Sin color secundario",
      clearSecondaryColor: "Quitar secundario",
      legacyColorNote: "Color personalizado previo conservado:",
      logoVisibilityTitle: "Visibilidad del escudo según el fondo",
      logoVisibilityDescription:
        "Define qué versión del escudo se muestra automática o manualmente sobre fondos claros y oscuros.",
      logoOnLightLabel: "Sobre fondos claros",
      logoOnDarkLabel: "Sobre fondos oscuros",
      logoOptionAutoLight: "Automático (Original → Negro)",
      logoOptionAutoDark: "Automático (Blanco → Original)",
      logoOptionOriginal: "Escudo original",
      logoOptionBlack: "Escudo negro",
      logoOptionWhite: "Escudo blanco",
      previewLightTitle: "Vista previa sobre fondo claro",
      previewDarkTitle: "Vista previa sobre fondo oscuro",
      noLogoUploaded: "Sin escudo",
    },
  },
  en: {
    nav: {
      overview: "Overview",
      homeEditor: "Homepage",
      club: "Club",
      squads: "Squads",
      news: "News",
      sponsors: "Sponsors",
      members: "Members",
      settings: "Settings",
      plan: "My Plan",
      profile: "My Account",
      viewPublicSite: "View public site",
      backToSuperadmin: "Back to Superadmin",
      logout: "Sign out",
      clubPanelLabel: "Club dashboard",
      menuTitle: "Club navigation",
      readOnlySuspended: "Read-only mode · Suspended club",
    },
    settings: {
      pageTitle: "Club settings",
      pageSubtitle:
        "Identity, regional language, timezone, crests, section banners, and official colors.",
      identityTitle: "Club identity",
      identityDescription:
        "Publicly visible club name and website address.",
      nameLabel: "Full club name *",
      shortNameLabel: "Short name",
      shortNamePlaceholder: "E.g. Central",
      slugLabel: "Slug (public URL",
      regionalTitle: "Language & timezone",
      regionalDescription:
        "Sets the public website language and the official timezone for match kickoff times and scheduled news.",
      localeLabel: "Language & regional format",
      localeHint:
        "Adapts copy, dates, and phrasing on the public site and in this dashboard.",
      timezoneLabel: "Club timezone",
      timezoneHint:
        "Match times and scheduled posts are saved and displayed in this timezone.",
      saveButton: "Save settings",
      savedToast: "Settings saved.",
    },
    matches: {
      dateTimeLabel: "Match date and kickoff time",
      timezoneNotePrefix: "Club timezone:",
      timeSuffix: "",
      notScheduled: "Unscheduled",
    },
    news: {
      publishAtLabel: "Publish date",
      publishAtHintPrefix: "Club timezone:",
      createdPrefix: "Created:",
      scheduledBadge: "Scheduled",
      publishedBadge: "Published",
      draftBadge: "Draft",
    },
    themeAndLogos: {
      defaultThemeLabel: "Default public website theme",
      defaultThemeHint:
        "Visitors can still toggle between light and dark mode from the top bar.",
      themeLight: "Light (default)",
      themeDark: "Dark",
      colorsTitle: "Club colors",
      colorsDescription:
        "Choose from our curated sports palette to guarantee WCAG contrast in both light and dark modes.",
      primaryColorLabel: "Primary color *",
      secondaryColorLabel: "Secondary color (optional)",
      noSecondaryColor: "No secondary color",
      clearSecondaryColor: "Clear secondary",
      legacyColorNote: "Previous custom color preserved:",
      logoVisibilityTitle: "Crest visibility by background",
      logoVisibilityDescription:
        "Choose which crest version appears automatically or manually on light and dark surfaces.",
      logoOnLightLabel: "On light backgrounds",
      logoOnDarkLabel: "On dark backgrounds",
      logoOptionAutoLight: "Automatic (Original → Black)",
      logoOptionAutoDark: "Automatic (White → Original)",
      logoOptionOriginal: "Original crest",
      logoOptionBlack: "Black crest",
      logoOptionWhite: "White crest",
      previewLightTitle: "Preview on light background",
      previewDarkTitle: "Preview on dark background",
      noLogoUploaded: "No crest",
    },
  },
};
