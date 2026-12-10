import { normalizeLocale, type AppLocale } from "./types";

export type AdminClubCopy = {
  common: {
    save: string;
    saving: string;
    cancel: string;
    create: string;
    edit: string;
    delete: string;
    deleting: string;
    close: string;
    add: string;
    clear: string;
    confirm: string;
    suspendedBanner: string;
    active: string;
    pending: string;
    unlimited: string;
    of: string;
    noData: string;
  };
  nav: {
    generalGroup: string;
    siteGroup: string;
    adminGroup: string;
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
    superadminViewingPrefix: string;
    logout: string;
    clubPanelLabel: string;
    menuTitle: string;
    readOnlySuspended: string;
    languageSelectorAria: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    viewSite: string;
    slidesLabel: string;
    slidesEmpty: string;
    slidesActive: string;
    matchesLabel: string;
    matchesHint: string;
    squadsLabel: string;
    squadsHint: string;
    newsLabel: string;
    newsHint: string;
    sponsorsLabel: string;
    sponsorsHint: string;
    membersLabel: string;
    membersConfigured: string;
    membersPending: string;
    quickActionsTitle: string;
    quickActionsSubtitle: string;
    planCardTitle: string;
    planLabel: string;
    statusLabel: string;
    endDateLabel: string;
    nextPaymentLabel: string;
    daysLeftSuffix: string;
    expiredLabel: string;
    bannersTitle: string;
    bannersSubtitle: string;
    managePlanBtn: string;
    editSettingsBtn: string;
  };
  inicio: {
    title: string;
    description: string;
    viewHomeBtn: string;
    slidesTitle: string;
    slidesDescription: string;
    addSlideBtn: string;
    editSlideTitle: string;
    newSlideTitle: string;
    slideTitleLabel: string;
    slideTextLabel: string;
    slideBtnTextLabel: string;
    slideBtnUrlLabel: string;
    slideImageLabel: string;
    matchesTitle: string;
    matchesDescription: string;
    rivalsBtn: string;
    categoriesBtn: string;
    slotPrefix: string;
    emptySlot: string;
    configureBtn: string;
    clearBtn: string;
    matchTypeLabel: string;
    resultLabel: string;
    upcomingLabel: string;
    homeLabel: string;
    awayLabel: string;
    goalsLabel: string;
    categoryLabel: string;
    seasonLabel: string;
    leagueLabel: string;
    tournamentLabel: string;
    stageLabel: string;
    featuredCategoryTitle: string;
    featuredCategoryDescription: string;
    featuredCategoryLabel: string;
    featuredCategoryAuto: string;
    rivalsTitle: string;
    matchCategoriesTitle: string;
  };
  clubModule: {
    title: string;
    description: string;
    tabs: {
      about: string;
      authorities: string;
      history: string;
      contact: string;
    };
    aboutTitle: string;
    aboutDescription: string;
    addBlockBtn: string;
    authoritiesTitle: string;
    authoritiesDescription: string;
    addAuthorityBtn: string;
    historyTitle: string;
    historyDescription: string;
    addMilestoneBtn: string;
    contactTitle: string;
    contactDescription: string;
    addressLabel: string;
    mapUrlLabel: string;
    emailLabel: string;
    phone1Label: string;
    role1Label: string;
    phone2Label: string;
    role2Label: string;
    socialTitle: string;
    saveContactBtn: string;
  };
  plantelesModule: {
    title: string;
    description: string;
    disciplinesBtn: string;
    categoriesBtn: string;
    rolesBtn: string;
    addMemberBtn: string;
    playersLabel: string;
    staffLabel: string;
    emptyMembers: string;
    disciplinesTitle: string;
    categoriesTitle: string;
    rolesTitle: string;
    memberNewTitle: string;
    memberEditTitle: string;
  };
  noticiasModule: {
    title: string;
    description: string;
    categoriesBtn: string;
    newNewsBtn: string;
    searchPlaceholder: string;
    allStatuses: string;
    allCategories: string;
    emptyTitle: string;
    emptyDescription: string;
    categoriesTitle: string;
  };
  sponsorsModule: {
    title: string;
    description: string;
    categoriesBtn: string;
    newSponsorBtn: string;
    emptyTitle: string;
    emptyDescription: string;
    categoriesTitle: string;
  };
  sociosModule: {
    title: string;
    description: string;
    subtitleLabel: string;
    paragraphLabel: string;
    joinUrlLabel: string;
    benefitsTitle: string;
    addBenefitBtn: string;
    faqsTitle: string;
    addFaqBtn: string;
    saveBtn: string;
  };
  planModule: {
    title: string;
    description: string;
    currentPlanTitle: string;
    limitsTitle: string;
    suspendedNotice: string;
  };
  usuarioModule: {
    title: string;
    description: string;
    profileTitle: string;
    profileDescription: string;
    passwordTitle: string;
    passwordDescription: string;
  };
  settings: {
    pageTitle: string;
    pageSubtitle: string;
    identityTitle: string;
    identityDescription: string;
    nameLabel: string;
    shortNameLabel: string;
    shortNamePlaceholder: string;
    footerTaglineLabel: string;
    footerTaglinePlaceholder: string;
    footerTaglineHint: string;
    slugLabel: string;
    regionalTitle: string;
    regionalDescription: string;
    localeLabel: string;
    localeHint: string;
    timezoneLabel: string;
    timezoneHint: string;
    crestsTitle: string;
    crestsDescription: string;
    crestOriginalLabel: string;
    crestWhiteLabel: string;
    crestBlackLabel: string;
    saveButton: string;
    savedToast: string;
    visibleSectionsTitle: string;
    visibleSectionsDescription: string;
    visibleSectionsHomeNote: string;
    visibleSectionsDisabledHint: string;
    sectionLabels: {
      quienes_somos: string;
      historia: string;
      contacto: string;
      planteles: string;
      noticias: string;
      socios: string;
      sponsors: string;
    };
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
  media: {
    uploadBtn: string;
    changeBtn: string;
    removeBtn: string;
    uploading: string;
  };
};

export const ADMIN_CLUB_COPY: Record<AppLocale, AdminClubCopy> = {
  "es-AR": {
    common: {
      save: "Guardar",
      saving: "Guardando...",
      cancel: "Cancelar",
      create: "Crear",
      edit: "Editar",
      delete: "Eliminar",
      deleting: "Eliminando...",
      close: "Cerrar",
      add: "Agregar",
      clear: "Vaciar",
      confirm: "Confirmar",
      suspendedBanner:
        "Este club está suspendido. Como SuperAdmin podés seguir editando su contenido normalmente.",
      active: "Activo",
      pending: "Pendiente",
      unlimited: "Ilimitado",
      of: "de",
      noData: "Sin datos",
    },
    nav: {
      generalGroup: "General",
      siteGroup: "Sitio web",
      adminGroup: "Administración",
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
      backToSuperadmin: "Volver a SuperAdmin",
      superadminViewingPrefix: "Viendo panel como SuperAdmin —",
      logout: "Cerrar sesión",
      clubPanelLabel: "Panel del club",
      menuTitle: "Navegación del club",
      readOnlySuspended: "Modo solo lectura · Club suspendido",
      languageSelectorAria: "Idioma del panel",
    },
    dashboard: {
      title: "Resumen del club",
      subtitle: "Estado general y accesos rápidos de",
      viewSite: "Ver sitio público",
      slidesLabel: "Portada (Slides)",
      slidesEmpty: "Sin slides activos",
      slidesActive: "En carrusel principal",
      matchesLabel: "Partidos cargados",
      matchesHint: "Agenda y resultados",
      squadsLabel: "Planteles",
      squadsHint: "Jugadores y cuerpo técnico",
      newsLabel: "Noticias",
      newsHint: "Novedades publicadas",
      sponsorsLabel: "Sponsors",
      sponsorsHint: "Auspiciantes visibles",
      membersLabel: "Socios",
      membersConfigured: "Información cargada",
      membersPending: "Falta configurar",
      quickActionsTitle: "Accesos rápidos",
      quickActionsSubtitle: "Ir directo a las secciones más usadas.",
      planCardTitle: "Estado del plan",
      planLabel: "Plan",
      statusLabel: "Estado",
      endDateLabel: "Vencimiento",
      nextPaymentLabel: "Próximo pago",
      daysLeftSuffix: "días restantes",
      expiredLabel: "Vencido",
      bannersTitle: "Portadas internas",
      bannersSubtitle: "secciones configuradas",
      managePlanBtn: "Ver detalles del plan",
      editSettingsBtn: "Editar ajustes",
    },
    inicio: {
      title: "Inicio",
      description:
        "Administrá la portada principal, los bloques de partidos y el plantel destacado de",
      viewHomeBtn: "Ver portada",
      slidesTitle: "Slides de portada",
      slidesDescription: "Imágenes y textos principales del carrusel hero.",
      addSlideBtn: "Nuevo slide",
      editSlideTitle: "Editar slide",
      newSlideTitle: "Nuevo slide",
      slideTitleLabel: "Título",
      slideTextLabel: "Texto descriptivo",
      slideBtnTextLabel: "Texto del botón",
      slideBtnUrlLabel: "Destino del botón",
      slideImageLabel: "Imagen del slide",
      matchesTitle: "Bloques de partidos",
      matchesDescription: "Hasta 3 bloques configurables en portada.",
      rivalsBtn: "Clubes rivales",
      categoriesBtn: "Categorías",
      slotPrefix: "Bloque",
      emptySlot: "Bloque vacío",
      configureBtn: "Configurar",
      clearBtn: "Vaciar",
      matchTypeLabel: "Tipo de bloque",
      resultLabel: "Resultado",
      upcomingLabel: "Próximo partido",
      homeLabel: "Local",
      awayLabel: "Visitante",
      goalsLabel: "Goles",
      categoryLabel: "Categoría",
      seasonLabel: "Temporada",
      leagueLabel: "Liga",
      tournamentLabel: "Torneo",
      stageLabel: "Instancia / Fecha",
      featuredCategoryTitle: "Plantel destacado en portada",
      featuredCategoryDescription:
        "Elegí qué categoría aparece en el carrusel de portada.",
      featuredCategoryLabel: "Categoría destacada",
      featuredCategoryAuto: "Automático (primera categoría con jugadores)",
      rivalsTitle: "Clubes rivales",
      matchCategoriesTitle: "Categorías de partidos",
    },
    clubModule: {
      title: "Club / Institucional",
      description: "Historia, autoridades, quiénes somos y canales de contacto de",
      tabs: {
        about: "Quiénes somos",
        authorities: "Autoridades",
        history: "Historia",
        contact: "Contacto",
      },
      aboutTitle: "Bloques institucionales",
      aboutDescription: "Textos de presentación, misión y valores.",
      addBlockBtn: "Nuevo bloque",
      authoritiesTitle: "Autoridades",
      authoritiesDescription: "Comisión directiva y referentes del club.",
      addAuthorityBtn: "Nueva autoridad",
      historyTitle: "Hitos históricos",
      historyDescription: "Línea de tiempo con momentos clave del club.",
      addMilestoneBtn: "Nuevo hito",
      contactTitle: "Datos de contacto",
      contactDescription: "Dirección, teléfonos, correo y redes oficiales.",
      addressLabel: "Dirección",
      mapUrlLabel: "Enlace de Google Maps",
      emailLabel: "Correo electrónico",
      phone1Label: "Teléfono 1",
      role1Label: "Área / Rol 1",
      phone2Label: "Teléfono 2",
      role2Label: "Área / Rol 2",
      socialTitle: "Redes sociales",
      saveContactBtn: "Guardar contacto",
    },
    plantelesModule: {
      title: "Planteles",
      description: "Administrá disciplinas, categorías, jugadores y cuerpo técnico de",
      disciplinesBtn: "Disciplinas",
      categoriesBtn: "Categorías",
      rolesBtn: "Posiciones / Roles",
      addMemberBtn: "Nuevo integrante",
      playersLabel: "Jugadores",
      staffLabel: "Cuerpo Técnico",
      emptyMembers: "No hay integrantes cargados en esta categoría.",
      disciplinesTitle: "Disciplinas deportivas",
      categoriesTitle: "Categorías",
      rolesTitle: "Posiciones y cargos",
      memberNewTitle: "Nuevo integrante",
      memberEditTitle: "Editar integrante",
    },
    noticiasModule: {
      title: "Noticias",
      description: "Redactá, programá y difundí las novedades de",
      categoriesBtn: "Categorías",
      newNewsBtn: "Nueva noticia",
      searchPlaceholder: "Buscar por título...",
      allStatuses: "Todos los estados",
      allCategories: "Todas las categorías",
      emptyTitle: "Sin noticias cargadas",
      emptyDescription: "Creá la primera noticia para mostrarla en el sitio.",
      categoriesTitle: "Categorías de noticias",
    },
    sponsorsModule: {
      title: "Sponsors",
      description: "Gestioná los auspiciantes y sus niveles en el carrusel de",
      categoriesBtn: "Niveles / Categorías",
      newSponsorBtn: "Nuevo sponsor",
      emptyTitle: "Sin sponsors cargados",
      emptyDescription: "Agregá el primer sponsor para mostrarlo en el sitio público.",
      categoriesTitle: "Niveles de sponsors",
    },
    sociosModule: {
      title: "Socios",
      description: "Configurá la campaña, beneficios y preguntas frecuentes de",
      subtitleLabel: "Título / Subtítulo de campaña",
      paragraphLabel: "Texto de presentación",
      joinUrlLabel: "Enlace o WhatsApp para asociarse",
      benefitsTitle: "Beneficios destacados",
      addBenefitBtn: "Agregar beneficio",
      faqsTitle: "Preguntas frecuentes",
      addFaqBtn: "Agregar pregunta",
      saveBtn: "Guardar campaña de socios",
    },
    planModule: {
      title: "Mi Plan",
      description: "Detalles de tu suscripción y límites de capacidad.",
      currentPlanTitle: "Plan actual",
      limitsTitle: "Capacidades incluidas",
      suspendedNotice:
        "Tu club se encuentra suspendido. Contactá a Grex Club para regularizar el servicio.",
    },
    usuarioModule: {
      title: "Mi Usuario",
      description: "Actualizá tus datos personales y contraseña de acceso.",
      profileTitle: "Datos personales",
      profileDescription: "Información de contacto de tu cuenta.",
      passwordTitle: "Cambiar contraseña",
      passwordDescription: "Elegí una contraseña segura de al menos 8 caracteres.",
    },
    settings: {
      pageTitle: "Ajustes del Club",
      pageSubtitle:
        "Identidad, idioma predeterminado del sitio público, zona horaria, escudos, portadas y colores oficiales.",
      identityTitle: "Identidad del club",
      identityDescription:
        "Nombre visible en el sitio público y dirección web del club.",
      nameLabel: "Nombre completo del club *",
      shortNameLabel: "Nombre corto",
      shortNamePlaceholder: "Ej: Central",
      footerTaglineLabel: "Bajada en el pie de página (opcional)",
      footerTaglinePlaceholder: "Ej: Río Grande, Tierra del Fuego · Fundado en 1985",
      footerTaglineHint: "Texto corto que aparece debajo del nombre del club en el footer.",
      slugLabel: "Slug (ruta pública",
      regionalTitle: "Idioma y zona horaria",
      regionalDescription:
        "Define el idioma predeterminado del sitio público y la zona horaria oficial para partidos y noticias programadas.",
      localeLabel: "Idioma predeterminado del sitio público",
      localeHint:
        "Los visitantes podrán cambiar de idioma en la web. El idioma de este panel se cambia desde el selector superior.",
      timezoneLabel: "Zona horaria del club",
      timezoneHint:
        "Los horarios de partidos y publicaciones programadas se guardan y muestran en esta zona horaria.",
      crestsTitle: "Escudos",
      crestsDescription:
        "Te recomendamos subir archivos PNG con fondo transparente (hasta 5 MB en PNG, JPG o WEBP).",
      crestOriginalLabel: "Escudo original",
      crestWhiteLabel: "Escudo blanco",
      crestBlackLabel: "Escudo negro",
      saveButton: "Guardar ajustes",
      savedToast: "Ajustes guardados.",
      visibleSectionsTitle: "Secciones visibles del sitio",
      visibleSectionsDescription:
        "Elegí qué secciones se muestran en el menú y en la web pública. Ocultar una sección no borra su contenido.",
      visibleSectionsHomeNote: "Inicio siempre está visible.",
      visibleSectionsDisabledHint:
        "Si ocultás las 3 subsecciones de Club, el menú desplegable 'Club' también se oculta.",
      sectionLabels: {
        quienes_somos: "Club — Quiénes somos",
        historia: "Club — Historia",
        contacto: "Club — Contacto",
        planteles: "Planteles",
        noticias: "Noticias",
        socios: "Socios",
        sponsors: "Sponsors (Inicio y pie de página)",
      },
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
    media: {
      uploadBtn: "Subir imagen",
      changeBtn: "Cambiar",
      removeBtn: "Quitar",
      uploading: "Subiendo...",
    },
  },
  "es-ES": {
    common: {
      save: "Guardar",
      saving: "Guardando...",
      cancel: "Cancelar",
      create: "Crear",
      edit: "Editar",
      delete: "Eliminar",
      deleting: "Eliminando...",
      close: "Cerrar",
      add: "Añadir",
      clear: "Vaciar",
      confirm: "Confirmar",
      suspendedBanner:
        "Este club está suspendido. Como SuperAdmin puedes seguir editando su contenido normalmente.",
      active: "Activo",
      pending: "Pendiente",
      unlimited: "Ilimitado",
      of: "de",
      noData: "Sin datos",
    },
    nav: {
      generalGroup: "General",
      siteGroup: "Web pública",
      adminGroup: "Administración",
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
      backToSuperadmin: "Volver a SuperAdmin",
      superadminViewingPrefix: "Viendo panel como SuperAdmin —",
      logout: "Cerrar sesión",
      clubPanelLabel: "Panel del club",
      menuTitle: "Navegación del club",
      readOnlySuspended: "Modo solo lectura · Club suspendido",
      languageSelectorAria: "Idioma del panel",
    },
    dashboard: {
      title: "Resumen del club",
      subtitle: "Estado general y accesos rápidos de",
      viewSite: "Ver web pública",
      slidesLabel: "Portada (Diapositivas)",
      slidesEmpty: "Sin diapositivas activas",
      slidesActive: "En carrusel principal",
      matchesLabel: "Partidos cargados",
      matchesHint: "Calendario y resultados",
      squadsLabel: "Plantillas",
      squadsHint: "Jugadores y cuerpo técnico",
      newsLabel: "Noticias",
      newsHint: "Noticias publicadas",
      sponsorsLabel: "Patrocinadores",
      sponsorsHint: "Patrocinadores visibles",
      membersLabel: "Socios",
      membersConfigured: "Información cargada",
      membersPending: "Falta configurar",
      quickActionsTitle: "Accesos rápidos",
      quickActionsSubtitle: "Ir directo a las secciones más usadas.",
      planCardTitle: "Estado del plan",
      planLabel: "Plan",
      statusLabel: "Estado",
      endDateLabel: "Vencimiento",
      nextPaymentLabel: "Próximo pago",
      daysLeftSuffix: "días restantes",
      expiredLabel: "Vencido",
      bannersTitle: "Cabeceras internas",
      bannersSubtitle: "secciones configuradas",
      managePlanBtn: "Ver detalles del plan",
      editSettingsBtn: "Editar ajustes",
    },
    inicio: {
      title: "Inicio",
      description:
        "Gestiona la portada principal, los bloques de partidos y la plantilla destacada de",
      viewHomeBtn: "Ver portada",
      slidesTitle: "Diapositivas de portada",
      slidesDescription: "Imágenes y textos principales del carrusel hero.",
      addSlideBtn: "Nueva diapositiva",
      editSlideTitle: "Editar diapositiva",
      newSlideTitle: "Nueva diapositiva",
      slideTitleLabel: "Título",
      slideTextLabel: "Texto descriptivo",
      slideBtnTextLabel: "Texto del botón",
      slideBtnUrlLabel: "Destino del botón",
      slideImageLabel: "Imagen de la diapositiva",
      matchesTitle: "Bloques de partidos",
      matchesDescription: "Hasta 3 bloques configurables en portada.",
      rivalsBtn: "Clubes rivales",
      categoriesBtn: "Categorías",
      slotPrefix: "Bloque",
      emptySlot: "Bloque vacío",
      configureBtn: "Configurar",
      clearBtn: "Vaciar",
      matchTypeLabel: "Tipo de bloque",
      resultLabel: "Resultado",
      upcomingLabel: "Próximo partido",
      homeLabel: "Local",
      awayLabel: "Visitante",
      goalsLabel: "Goles",
      categoryLabel: "Categoría",
      seasonLabel: "Temporada",
      leagueLabel: "Liga",
      tournamentLabel: "Torneo",
      stageLabel: "Jornada / Ronda",
      featuredCategoryTitle: "Plantilla destacada en portada",
      featuredCategoryDescription:
        "Elige qué categoría aparece en el carrusel de portada.",
      featuredCategoryLabel: "Categoría destacada",
      featuredCategoryAuto: "Automático (primera categoría con jugadores)",
      rivalsTitle: "Clubes rivales",
      matchCategoriesTitle: "Categorías de partidos",
    },
    clubModule: {
      title: "Club / Institucional",
      description: "Historia, junta directiva, quiénes somos y canales de contacto de",
      tabs: {
        about: "Quiénes somos",
        authorities: "Junta Directiva",
        history: "Historia",
        contact: "Contacto",
      },
      aboutTitle: "Bloques institucionales",
      aboutDescription: "Textos de presentación, misión y valores.",
      addBlockBtn: "Nuevo bloque",
      authoritiesTitle: "Junta Directiva",
      authoritiesDescription: "Junta directiva y responsables del club.",
      addAuthorityBtn: "Nuevo miembro",
      historyTitle: "Hitos históricos",
      historyDescription: "Línea temporal con momentos clave del club.",
      addMilestoneBtn: "Nuevo hito",
      contactTitle: "Datos de contacto",
      contactDescription: "Dirección, teléfonos, correo y redes oficiales.",
      addressLabel: "Dirección",
      mapUrlLabel: "Enlace de Google Maps",
      emailLabel: "Correo electrónico",
      phone1Label: "Teléfono 1",
      role1Label: "Área / Cargo 1",
      phone2Label: "Teléfono 2",
      role2Label: "Área / Cargo 2",
      socialTitle: "Redes sociales",
      saveContactBtn: "Guardar contacto",
    },
    plantelesModule: {
      title: "Plantillas",
      description: "Gestiona disciplinas, categorías, jugadores y cuerpo técnico de",
      disciplinesBtn: "Disciplinas",
      categoriesBtn: "Categorías",
      rolesBtn: "Posiciones / Cargos",
      addMemberBtn: "Nuevo integrante",
      playersLabel: "Jugadores",
      staffLabel: "Cuerpo Técnico",
      emptyMembers: "No hay integrantes cargados en esta categoría.",
      disciplinesTitle: "Disciplinas deportivas",
      categoriesTitle: "Categorías",
      rolesTitle: "Posiciones y cargos",
      memberNewTitle: "Nuevo integrante",
      memberEditTitle: "Editar integrante",
    },
    noticiasModule: {
      title: "Noticias",
      description: "Redacta, programa y difunde la actualidad de",
      categoriesBtn: "Categorías",
      newNewsBtn: "Nueva noticia",
      searchPlaceholder: "Buscar por título...",
      allStatuses: "Todos los estados",
      allCategories: "Todas las categorías",
      emptyTitle: "Sin noticias publicadas",
      emptyDescription: "Crea la primera noticia para mostrarla en la web.",
      categoriesTitle: "Categorías de noticias",
    },
    sponsorsModule: {
      title: "Patrocinadores",
      description: "Gestiona los patrocinadores y sus niveles en el carrusel de",
      categoriesBtn: "Niveles / Categorías",
      newSponsorBtn: "Nuevo patrocinador",
      emptyTitle: "Sin patrocinadores cargados",
      emptyDescription: "Añade el primer patrocinador para mostrarlo en la web pública.",
      categoriesTitle: "Niveles de patrocinadores",
    },
    sociosModule: {
      title: "Socios",
      description: "Configura la campaña, ventajas y preguntas frecuentes de",
      subtitleLabel: "Título / Subtítulo de campaña",
      paragraphLabel: "Texto de presentación",
      joinUrlLabel: "Enlace o WhatsApp para hacerse socio",
      benefitsTitle: "Ventajas destacadas",
      addBenefitBtn: "Añadir ventaja",
      faqsTitle: "Preguntas frecuentes",
      addFaqBtn: "Añadir pregunta",
      saveBtn: "Guardar campaña de socios",
    },
    planModule: {
      title: "Mi Plan",
      description: "Detalles de tu suscripción y límites de capacidad.",
      currentPlanTitle: "Plan actual",
      limitsTitle: "Capacidades incluidas",
      suspendedNotice:
        "Tu club se encuentra suspendido. Contacta con Grex Club para reactivar el servicio.",
    },
    usuarioModule: {
      title: "Mi Usuario",
      description: "Actualiza tus datos personales y contraseña de acceso.",
      profileTitle: "Datos personales",
      profileDescription: "Información de contacto de tu cuenta.",
      passwordTitle: "Cambiar contraseña",
      passwordDescription: "Elige una contraseña segura de al menos 8 caracteres.",
    },
    settings: {
      pageTitle: "Ajustes del Club",
      pageSubtitle:
        "Identidad, idioma predeterminado de la web pública, zona horaria, escudos, cabeceras y colores oficiales.",
      identityTitle: "Identidad del club",
      identityDescription:
        "Nombre visible en la web pública y dirección web del club.",
      nameLabel: "Nombre completo del club *",
      shortNameLabel: "Nombre corto",
      shortNamePlaceholder: "Ej: Central",
      footerTaglineLabel: "Bajada en el pie de página (opcional)",
      footerTaglinePlaceholder: "Ej.: Madrid, España · Fundado en 1985",
      footerTaglineHint: "Texto corto que aparece debajo del nombre del club en el pie de página.",
      slugLabel: "Slug (ruta pública",
      regionalTitle: "Idioma y zona horaria",
      regionalDescription:
        "Define el idioma predeterminado de la web pública y la zona horaria oficial para partidos y noticias programadas.",
      localeLabel: "Idioma predeterminado de la web pública",
      localeHint:
        "Los visitantes podrán cambiar de idioma en la web. El idioma de este panel se cambia desde el selector superior.",
      timezoneLabel: "Zona horaria del club",
      timezoneHint:
        "Los horarios de partidos y publicaciones programadas se guardan y muestran en esta zona horaria.",
      crestsTitle: "Escudos",
      crestsDescription:
        "Te recomendamos subir archivos PNG con fondo transparente (hasta 5 MB en PNG, JPG o WEBP).",
      crestOriginalLabel: "Escudo original",
      crestWhiteLabel: "Escudo blanco",
      crestBlackLabel: "Escudo negro",
      saveButton: "Guardar ajustes",
      savedToast: "Ajustes guardados.",
      visibleSectionsTitle: "Secciones visibles de la web",
      visibleSectionsDescription:
        "Elige qué secciones se muestran en el menú y en la web pública. Ocultar una sección no borra su contenido.",
      visibleSectionsHomeNote: "Inicio siempre está visible.",
      visibleSectionsDisabledHint:
        "Si ocultas las 3 subsecciones de Club, el menú desplegable 'Club' también se oculta.",
      sectionLabels: {
        quienes_somos: "Club — Quiénes somos",
        historia: "Club — Historia",
        contacto: "Club — Contacto",
        planteles: "Plantillas",
        noticias: "Noticias",
        socios: "Socios",
        sponsors: "Patrocinadores (Inicio y pie)",
      },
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
    media: {
      uploadBtn: "Subir imagen",
      changeBtn: "Cambiar",
      removeBtn: "Quitar",
      uploading: "Subiendo...",
    },
  },
  en: {
    common: {
      save: "Save",
      saving: "Saving...",
      cancel: "Cancel",
      create: "Create",
      edit: "Edit",
      delete: "Delete",
      deleting: "Deleting...",
      close: "Close",
      add: "Add",
      clear: "Clear",
      confirm: "Confirm",
      suspendedBanner:
        "This club is suspended. As SuperAdmin you can still edit its content normally.",
      active: "Active",
      pending: "Pending",
      unlimited: "Unlimited",
      of: "of",
      noData: "No data",
    },
    nav: {
      generalGroup: "General",
      siteGroup: "Website",
      adminGroup: "Administration",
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
      backToSuperadmin: "Back to SuperAdmin",
      superadminViewingPrefix: "Viewing dashboard as SuperAdmin —",
      logout: "Sign out",
      clubPanelLabel: "Club dashboard",
      menuTitle: "Club navigation",
      readOnlySuspended: "Read-only mode · Suspended club",
      languageSelectorAria: "Dashboard language",
    },
    dashboard: {
      title: "Club overview",
      subtitle: "General status and quick links for",
      viewSite: "View public site",
      slidesLabel: "Homepage (Slides)",
      slidesEmpty: "No active slides",
      slidesActive: "In hero carousel",
      matchesLabel: "Matches",
      matchesHint: "Fixtures & results",
      squadsLabel: "Squads",
      squadsHint: "Players & coaching staff",
      newsLabel: "News",
      newsHint: "Published stories",
      sponsorsLabel: "Sponsors",
      sponsorsHint: "Visible sponsors",
      membersLabel: "Members",
      membersConfigured: "Info configured",
      membersPending: "Not configured",
      quickActionsTitle: "Quick actions",
      quickActionsSubtitle: "Jump straight to the most used sections.",
      planCardTitle: "Plan status",
      planLabel: "Plan",
      statusLabel: "Status",
      endDateLabel: "Expiration",
      nextPaymentLabel: "Next payment",
      daysLeftSuffix: "days left",
      expiredLabel: "Expired",
      bannersTitle: "Section banners",
      bannersSubtitle: "sections configured",
      managePlanBtn: "View plan details",
      editSettingsBtn: "Edit settings",
    },
    inicio: {
      title: "Homepage",
      description:
        "Manage the hero carousel, match slots, and featured squad for",
      viewHomeBtn: "View homepage",
      slidesTitle: "Hero slides",
      slidesDescription: "Main images and headlines for the homepage carousel.",
      addSlideBtn: "New slide",
      editSlideTitle: "Edit slide",
      newSlideTitle: "New slide",
      slideTitleLabel: "Title",
      slideTextLabel: "Description",
      slideBtnTextLabel: "Button label",
      slideBtnUrlLabel: "Button destination",
      slideImageLabel: "Slide image",
      matchesTitle: "Match slots",
      matchesDescription: "Up to 3 configurable match slots on the homepage.",
      rivalsBtn: "Rival clubs",
      categoriesBtn: "Categories",
      slotPrefix: "Slot",
      emptySlot: "Empty slot",
      configureBtn: "Configure",
      clearBtn: "Clear",
      matchTypeLabel: "Slot type",
      resultLabel: "Final score",
      upcomingLabel: "Upcoming match",
      homeLabel: "Home",
      awayLabel: "Away",
      goalsLabel: "Goals",
      categoryLabel: "Category",
      seasonLabel: "Season",
      leagueLabel: "League",
      tournamentLabel: "Tournament",
      stageLabel: "Stage / Matchday",
      featuredCategoryTitle: "Featured homepage squad",
      featuredCategoryDescription:
        "Choose which squad category appears in the homepage carousel.",
      featuredCategoryLabel: "Featured category",
      featuredCategoryAuto: "Automatic (first category with players)",
      rivalsTitle: "Rival clubs",
      matchCategoriesTitle: "Match categories",
    },
    clubModule: {
      title: "Club / Institutional",
      description: "History, board & leadership, about us, and contact details for",
      tabs: {
        about: "About Us",
        authorities: "Leadership",
        history: "History",
        contact: "Contact",
      },
      aboutTitle: "Institutional blocks",
      aboutDescription: "Club overview, mission, and values.",
      addBlockBtn: "New block",
      authoritiesTitle: "Board & Leadership",
      authoritiesDescription: "Club board members and key officials.",
      addAuthorityBtn: "New official",
      historyTitle: "Historic milestones",
      historyDescription: "Timeline of key moments in club history.",
      addMilestoneBtn: "New milestone",
      contactTitle: "Contact details",
      contactDescription: "Address, phone numbers, email, and official social links.",
      addressLabel: "Address",
      mapUrlLabel: "Google Maps link",
      emailLabel: "Email",
      phone1Label: "Phone 1",
      role1Label: "Role / Area 1",
      phone2Label: "Phone 2",
      role2Label: "Role / Area 2",
      socialTitle: "Social media",
      saveContactBtn: "Save contact",
    },
    plantelesModule: {
      title: "Squads",
      description: "Manage sports disciplines, categories, players, and staff for",
      disciplinesBtn: "Sports",
      categoriesBtn: "Categories",
      rolesBtn: "Positions / Roles",
      addMemberBtn: "New member",
      playersLabel: "Players",
      staffLabel: "Coaching Staff",
      emptyMembers: "No members added to this category yet.",
      disciplinesTitle: "Sports disciplines",
      categoriesTitle: "Categories",
      rolesTitle: "Positions & roles",
      memberNewTitle: "New squad member",
      memberEditTitle: "Edit squad member",
    },
    noticiasModule: {
      title: "News",
      description: "Write, schedule, and share club stories for",
      categoriesBtn: "Categories",
      newNewsBtn: "New story",
      searchPlaceholder: "Search by title...",
      allStatuses: "All statuses",
      allCategories: "All categories",
      emptyTitle: "No stories yet",
      emptyDescription: "Create your first news post to publish it on the site.",
      categoriesTitle: "News categories",
    },
    sponsorsModule: {
      title: "Sponsors",
      description: "Manage sponsors and tiers in the carousel for",
      categoriesBtn: "Tiers / Categories",
      newSponsorBtn: "New sponsor",
      emptyTitle: "No sponsors yet",
      emptyDescription: "Add your first sponsor to display it on the public website.",
      categoriesTitle: "Sponsor tiers",
    },
    sociosModule: {
      title: "Members",
      description: "Configure your membership campaign, benefits, and FAQs for",
      subtitleLabel: "Campaign headline",
      paragraphLabel: "Introduction text",
      joinUrlLabel: "Join link or WhatsApp number",
      benefitsTitle: "Member benefits",
      addBenefitBtn: "Add benefit",
      faqsTitle: "Frequently asked questions",
      addFaqBtn: "Add question",
      saveBtn: "Save membership info",
    },
    planModule: {
      title: "My Plan",
      description: "Your subscription details and plan capacity limits.",
      currentPlanTitle: "Current plan",
      limitsTitle: "Included limits",
      suspendedNotice:
        "Your club is currently suspended. Contact Grex Club to reactivate your service.",
    },
    usuarioModule: {
      title: "My Account",
      description: "Update your personal details and login password.",
      profileTitle: "Personal details",
      profileDescription: "Contact information for your account.",
      passwordTitle: "Change password",
      passwordDescription: "Choose a strong password of at least 8 characters.",
    },
    settings: {
      pageTitle: "Club Settings",
      pageSubtitle:
        "Identity, default public website language, timezone, crests, section banners, and official colors.",
      identityTitle: "Club identity",
      identityDescription:
        "Publicly visible club name and website address.",
      nameLabel: "Full club name *",
      shortNameLabel: "Short name",
      shortNamePlaceholder: "E.g. Central",
      footerTaglineLabel: "Footer tagline (optional)",
      footerTaglinePlaceholder: "e.g. City, Country · Est. 1985",
      footerTaglineHint: "Short text displayed below the club name in the footer.",
      slugLabel: "Slug (public URL",
      regionalTitle: "Language & timezone",
      regionalDescription:
        "Sets the default public website language and official timezone for match kickoff times and scheduled news.",
      localeLabel: "Default public website language",
      localeHint:
        "Visitors can switch language on the public site. You can change this dashboard's language from the top selector.",
      timezoneLabel: "Club timezone",
      timezoneHint:
        "Match times and scheduled posts are saved and displayed in this timezone.",
      crestsTitle: "Club crests",
      crestsDescription:
        "We recommend uploading transparent PNG files (up to 5 MB in PNG, JPG, or WEBP).",
      crestOriginalLabel: "Original crest",
      crestWhiteLabel: "White crest",
      crestBlackLabel: "Black crest",
      saveButton: "Save settings",
      savedToast: "Settings saved.",
      visibleSectionsTitle: "Visible website sections",
      visibleSectionsDescription:
        "Choose which sections appear in the navigation menu and public website. Hiding a section does not delete its content.",
      visibleSectionsHomeNote: "Home is always visible.",
      visibleSectionsDisabledHint:
        "If all 3 Club sub-sections are hidden, the 'Club' menu dropdown is also hidden.",
      sectionLabels: {
        quienes_somos: "Club — About us",
        historia: "Club — History",
        contacto: "Club — Contact",
        planteles: "Squads",
        noticias: "News",
        socios: "Members",
        sponsors: "Sponsors (Home & footer)",
      },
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
    media: {
      uploadBtn: "Upload image",
      changeBtn: "Change",
      removeBtn: "Remove",
      uploading: "Uploading...",
    },
  },
};

export function getAdminClubCopy(locale: unknown): AdminClubCopy {
  return ADMIN_CLUB_COPY[normalizeLocale(locale)];
}
