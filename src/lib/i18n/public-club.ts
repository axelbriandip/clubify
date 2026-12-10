import type { AppLocale } from "./types";

export type PublicClubCopy = {
  metadata: {
    officialSiteSuffix: string;
    notFoundTitle: string;
    clubDescriptionPrefix: string;
    newsTitle: string;
    newsDescriptionPrefix: string;
    squadsTitle: string;
    membershipTitle: string;
  };
  common: {
    breadcrumbAria: string;
    subSectionsAria: string;
    emptyDefaultTitle: string;
    notFoundTitle: string;
    notFoundDescription: string;
    backToHome: string;
  };
  nav: {
    home: string;
    club: string;
    squads: string;
    news: string;
    membership: string;
    about: string;
    history: string;
    contact: string;
    joinCta: string;
    viewAllSquads: string;
    crestAltPrefix: string;
    primaryNavAria: string;
    mobileMenuAria: string;
    openMenu: string;
    closeMenu: string;
    officialSite: string;
    switchToLight: string;
    switchToDark: string;
  };
  hero: {
    officialSiteFallback: string;
    slideControlsAria: string;
    slideIndexPrefix: string;
    prevSlideAria: string;
    nextSlideAria: string;
  };
  match: {
    finished: string;
    upcoming: string;
    tbd: string;
    dateTbd: string;
    vs: string;
    timeSuffix: string;
  };
  news: {
    eyebrow: string;
    featured: string;
    readMore: string;
    allCategories: string;
    searchPlaceholder: string;
    searchButton: string;
    searchAria: string;
    filterCategoryAria: string;
    searchTagPrefix: string;
    categoryTagPrefix: string;
    tagPrefix: string;
    clearFilters: string;
    emptyTitle: string;
    emptyBody: string;
    emptySearchTitle: string;
    emptySearchBody: string;
    viewAllNews: string;
    backToNews: string;
    relatedEyebrow: string;
    relatedTitle: string;
    viewAll: string;
    paginationAria: string;
    prevPage: string;
    nextPage: string;
    pageLabel: string;
    pageOfConnector: string;
    pageTitle: string;
    pageSubtitlePrefix: string;
    share: {
      waAria: string;
      fbAria: string;
      igAria: string;
      igGenerating: string;
      igLabel: string;
      copyAria: string;
      copiedLink: string;
      copyLink: string;
      igSuccessWithCaption: string;
      igSuccessNoCaption: string;
      igError: string;
    };
  };
  squads: {
    eyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    disciplineLabel: string;
    categoryLabel: string;
    emptyDisciplines: string;
    emptyCategories: string;
    emptyMembers: string;
    playersSection: string;
    staffSection: string;
    unassignedRole: string;
    yearsOld: string;
    viewProfile: string;
    backToSquads: string;
    birthDateSr: string;
    originSr: string;
    dominantSideLabel: string;
    dominantSides: Record<"DERECHO" | "IZQUIERDO" | "AMBIDIESTRO", string>;
    bioTitle: string;
    careerTitle: string;
    playerBadge: string;
    staffBadge: string;
  };
  clubPages: {
    eyebrow: string;
    aboutTitle: string;
    aboutDescriptionPrefix: string;
    aboutEmpty: string;
    authoritiesTitle: string;
    historyTitle: string;
    historyDescriptionPrefix: string;
    historyEmpty: string;
    contactTitle: string;
    contactDescriptionPrefix: string;
    contactChannelsTitle: string;
    contactEmpty: string;
    viewOnMaps: string;
    writeWhatsapp: string;
    socialLabel: string;
    form: {
      disabledTitle: string;
      disabledDescription: string;
      title: string;
      subtitle: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      validationError: string;
      invalidEmailError: string;
      submitButton: string;
      sendingButton: string;
      successTitle: string;
      successDescription: string;
      sendAnotherButton: string;
      sendError: string;
    };
  };
  membership: {
    eyebrow: string;
    pageTitle: string;
    emptyDescription: string;
    goToContact: string;
    benefitsTitle: string;
    joinHeadingPrefix: string;
    joinSubheading: string;
    joinCta: string;
    faqsTitle: string;
  };
  sponsors: {
    eyebrow: string;
    title: string;
    visitPrefix: string;
  };
  home: {
    matchesEyebrow: string;
    matchesTitle: string;
    matchesSubtitle: string;
    featuredNewsEyebrow: string;
    featuredNewsTitle: string;
    newsEyebrow: string;
    newsTitle: string;
    viewAllNews: string;
    featuredSquadEyebrow: string;
    viewFullSquad: string;
    membershipBadge: string;
    membershipTitlePrefix: string;
    membershipCtaButton: string;
    membershipMoreButton: string;
    featuredBenefitsLabel: string;
    discoverClubTitle: string;
    discoverClubDescription: string;
    membersFallbackDescription: string;
  };
  footer: {
    officialSiteSubtitle: string;
    navTitle: string;
    clubTitle: string;
    contactTitle: string;
    contactEmpty: string;
    rightsReserved: string;
    adminAccess: string;
    poweredBy: string;
    poweredByAria: string;
  };
  suspended: {
    title: string;
    description: string;
  };
};

export const PUBLIC_CLUB_COPY: Record<AppLocale, PublicClubCopy> = {
  "es-AR": {
    metadata: {
      officialSiteSuffix: "Sitio Oficial",
      notFoundTitle: "Club no encontrado | Grex Club",
      clubDescriptionPrefix: "Sitio web oficial de",
      newsTitle: "Noticias",
      newsDescriptionPrefix: "Todas las noticias y novedades de",
      squadsTitle: "Planteles",
      membershipTitle: "Socios",
    },
    common: {
      breadcrumbAria: "Ruta de navegación",
      subSectionsAria: "Subsecciones",
      emptyDefaultTitle: "Estamos actualizando esta sección",
      notFoundTitle: "Página no encontrada",
      notFoundDescription:
        "El club o el contenido que estás buscando no existe o ya no se encuentra disponible.",
      backToHome: "Volver al inicio",
    },
    nav: {
      home: "Inicio",
      club: "Club",
      squads: "Planteles",
      news: "Noticias",
      membership: "Socios",
      about: "Quiénes Somos",
      history: "Historia",
      contact: "Contacto",
      joinCta: "Asociate",
      viewAllSquads: "Ver todos los planteles",
      crestAltPrefix: "Escudo de",
      primaryNavAria: "Principal",
      mobileMenuAria: "Menú móvil",
      openMenu: "Abrir menú de navegación",
      closeMenu: "Cerrar menú",
      officialSite: "Sitio oficial",
      switchToLight: "Cambiar a modo claro",
      switchToDark: "Cambiar a modo oscuro",
    },
    hero: {
      officialSiteFallback: "Sitio web oficial",
      slideControlsAria: "Seleccionar slide",
      slideIndexPrefix: "Ir al slide",
      prevSlideAria: "Slide anterior",
      nextSlideAria: "Slide siguiente",
    },
    match: {
      finished: "Finalizado",
      upcoming: "Próximo",
      tbd: "Por definir",
      dateTbd: "Fecha a confirmar",
      vs: "VS",
      timeSuffix: "HS",
    },
    news: {
      eyebrow: "Actualidad",
      featured: "Destacada",
      readMore: "Leer nota",
      allCategories: "Todas las categorías",
      searchPlaceholder: "Buscar por título, resumen o etiqueta...",
      searchButton: "Buscar",
      searchAria: "Buscar noticias",
      filterCategoryAria: "Filtrar por categoría",
      searchTagPrefix: "Búsqueda:",
      categoryTagPrefix: "Categoría:",
      tagPrefix: "Etiqueta:",
      clearFilters: "Limpiar filtros",
      emptyTitle: "Sin noticias publicadas",
      emptyBody: "Todavía no hay noticias publicadas.",
      emptySearchTitle: "Sin resultados",
      emptySearchBody:
        "No encontramos noticias que coincidan con tu búsqueda o filtros aplicados.",
      viewAllNews: "Ver todas las noticias",
      backToNews: "Volver a Noticias",
      relatedEyebrow: "Seguí leyendo",
      relatedTitle: "Noticias Relacionadas",
      viewAll: "Ver todas",
      paginationAria: "Paginación de noticias",
      prevPage: "Anterior",
      nextPage: "Siguiente",
      pageLabel: "Página",
      pageOfConnector: "de",
      pageTitle: "Noticias",
      pageSubtitlePrefix:
        "Todas las novedades, comunicados y cobertura deportiva de",
      share: {
        waAria: "Compartir noticia por WhatsApp",
        fbAria: "Compartir noticia en Facebook",
        igAria: "Generar placa para Instagram",
        igGenerating: "Generando placa...",
        igLabel: "Instagram",
        copyAria: "Copiar enlace de la noticia",
        copiedLink: "¡Enlace copiado!",
        copyLink: "Copiar enlace",
        igSuccessWithCaption: "¡Placa descargada y texto copiado para Instagram!",
        igSuccessNoCaption: "¡Placa descargada para Instagram!",
        igError: "No pudimos generar la placa. Probá de nuevo.",
      },
    },
    squads: {
      eyebrow: "Deportes",
      pageTitle: "Planteles",
      pageSubtitle:
        "Consultá los jugadores y el cuerpo técnico de cada disciplina y categoría.",
      disciplineLabel: "Disciplina",
      categoryLabel: "Categoría",
      emptyDisciplines: "Todavía no hay disciplinas cargadas para este club.",
      emptyCategories: "Esta disciplina todavía no tiene categorías cargadas.",
      emptyMembers: "Todavía no hay integrantes cargados en esta categoría.",
      playersSection: "Jugadores",
      staffSection: "Cuerpo Técnico",
      unassignedRole: "Sin posición",
      yearsOld: "años",
      viewProfile: "Ver ficha",
      backToSquads: "Volver a Planteles",
      birthDateSr: "Nacimiento",
      originSr: "Origen",
      dominantSideLabel: "Lado hábil:",
      dominantSides: {
        DERECHO: "Derecho",
        IZQUIERDO: "Izquierdo",
        AMBIDIESTRO: "Ambidiextro",
      },
      bioTitle: "Biografía",
      careerTitle: "Trayectoria",
      playerBadge: "Jugador",
      staffBadge: "Cuerpo Técnico",
    },
    clubPages: {
      eyebrow: "Club · Institucional",
      aboutTitle: "Quiénes Somos",
      aboutDescriptionPrefix: "Información institucional y autoridades de",
      aboutEmpty:
        "Todavía no hay información institucional ni autoridades cargadas para mostrar.",
      authoritiesTitle: "Autoridades",
      historyTitle: "Historia",
      historyDescriptionPrefix: "Línea de tiempo e hitos históricos de",
      historyEmpty: "Todavía no hay hitos históricos publicados.",
      contactTitle: "Contacto",
      contactDescriptionPrefix:
        "Canales de atención, ubicación y redes sociales de",
      contactChannelsTitle: "Canales de atención",
      contactEmpty:
        "Todavía no hay canales de contacto publicados para este club.",
      viewOnMaps: "Ver en Google Maps",
      writeWhatsapp: "Escribir por WhatsApp",
      socialLabel: "Redes sociales",
      form: {
        disabledTitle: "Consultas directas",
        disabledDescription:
          "El formulario por correo no está habilitado por el momento. Podés comunicarte por los canales de atención publicados.",
        title: "Escribinos un mensaje",
        subtitle:
          "Completá tus datos y enviá tu consulta directo al correo oficial del club.",
        nameLabel: "Nombre *",
        namePlaceholder: "Tu nombre y apellido",
        emailLabel: "Tu correo electrónico *",
        emailPlaceholder: "tu@correo.com",
        subjectLabel: "Asunto",
        subjectPlaceholder: "Ej: Consulta sobre horarios o inscripciones",
        messageLabel: "Mensaje *",
        messagePlaceholder: "Escribí tu consulta...",
        validationError:
          "Completá tu nombre, correo electrónico y mensaje (mínimo 10 caracteres).",
        invalidEmailError: "Ingresá un correo electrónico válido.",
        submitButton: "Enviar por correo",
        sendingButton: "Enviando...",
        successTitle: "¡Mensaje enviado!",
        successDescription:
          "El club recibió tu consulta y te responderá a la casilla que ingresaste.",
        sendAnotherButton: "Enviar otra consulta",
        sendError:
          "No pudimos enviar tu mensaje en este momento. Probá nuevamente más tarde.",
      },
    },
    membership: {
      eyebrow: "Comunidad",
      pageTitle: "Socios",
      emptyDescription:
        "El club todavía no publicó los beneficios y requisitos para asociarse. Podés consultar directamente desde la sección de contacto.",
      goToContact: "Ir a Contacto",
      benefitsTitle: "Beneficios para socios",
      joinHeadingPrefix: "¿Querés ser parte de",
      joinSubheading:
        "Sumate hoy mismo y disfrutá de todos los beneficios del club.",
      joinCta: "Quiero asociarme",
      faqsTitle: "Preguntas frecuentes",
    },
    sponsors: {
      eyebrow: "Acompañan al club",
      title: "Nuestros Sponsors",
      visitPrefix: "Visitar sitio de",
    },
    home: {
      matchesEyebrow: "Agenda y resultados",
      matchesTitle: "Partidos",
      matchesSubtitle: "Últimos resultados y próximos compromisos del club.",
      featuredNewsEyebrow: "Para leer primero",
      featuredNewsTitle: "Noticias Destacadas",
      newsEyebrow: "Actualidad",
      newsTitle: "Últimas Noticias",
      viewAllNews: "Ver todas las noticias",
      featuredSquadEyebrow: "Plantel Destacado",
      viewFullSquad: "Ver plantel completo",
      membershipBadge: "Campaña de Socios",
      membershipTitlePrefix: "Asociate a",
      membershipCtaButton: "Quiero asociarme",
      membershipMoreButton: "Ver beneficios y preguntas frecuentes",
      featuredBenefitsLabel: "Beneficios destacados",
      discoverClubTitle: "Conocé el club",
      discoverClubDescription:
        "Descubrí nuestra historia, autoridades e información institucional.",
      membersFallbackDescription:
        "Conocé los beneficios, cuotas y cómo sumarte como socio.",
    },
    footer: {
      officialSiteSubtitle: "Sitio oficial",
      navTitle: "Navegación",
      clubTitle: "Institucional",
      contactTitle: "Contacto directo",
      contactEmpty: "Información de contacto disponible próximamente.",
      rightsReserved: "Todos los derechos reservados.",
      adminAccess: "Acceso Admin",
      poweredBy: "Desarrollado con",
      poweredByAria: "Desarrollado con Grex Club",
    },
    suspended: {
      title: "Sitio temporalmente inactivo",
      description:
        "El sitio web oficial de este club se encuentra temporalmente inactivo. Por favor, volvé a intentar más tarde.",
    },
  },
  "es-ES": {
    metadata: {
      officialSiteSuffix: "Web Oficial",
      notFoundTitle: "Club no encontrado | Grex Club",
      clubDescriptionPrefix: "Web oficial de",
      newsTitle: "Noticias",
      newsDescriptionPrefix: "Todas las noticias y actualidad de",
      squadsTitle: "Plantillas",
      membershipTitle: "Socios",
    },
    common: {
      breadcrumbAria: "Ruta de navegación",
      subSectionsAria: "Subsecciones",
      emptyDefaultTitle: "Estamos actualizando esta sección",
      notFoundTitle: "Página no encontrada",
      notFoundDescription:
        "El club o el contenido que estás buscando no existe o ya no está disponible.",
      backToHome: "Volver al inicio",
    },
    nav: {
      home: "Inicio",
      club: "Club",
      squads: "Plantillas",
      news: "Noticias",
      membership: "Socios",
      about: "Quiénes Somos",
      history: "Historia",
      contact: "Contacto",
      joinCta: "Hazte socio",
      viewAllSquads: "Ver todas las plantillas",
      crestAltPrefix: "Escudo de",
      primaryNavAria: "Principal",
      mobileMenuAria: "Menú móvil",
      openMenu: "Abrir menú de navegación",
      closeMenu: "Cerrar menú",
      officialSite: "Web oficial",
      switchToLight: "Cambiar a modo claro",
      switchToDark: "Cambiar a modo oscuro",
    },
    hero: {
      officialSiteFallback: "Web oficial",
      slideControlsAria: "Seleccionar diapositiva",
      slideIndexPrefix: "Ir a la diapositiva",
      prevSlideAria: "Diapositiva anterior",
      nextSlideAria: "Siguiente diapositiva",
    },
    match: {
      finished: "Finalizado",
      upcoming: "Próximo",
      tbd: "Por definir",
      dateTbd: "Fecha por confirmar",
      vs: "VS",
      timeSuffix: "H",
    },
    news: {
      eyebrow: "Actualidad",
      featured: "Destacada",
      readMore: "Leer noticia",
      allCategories: "Todas las categorías",
      searchPlaceholder: "Buscar por título, resumen o etiqueta...",
      searchButton: "Buscar",
      searchAria: "Buscar noticias",
      filterCategoryAria: "Filtrar por categoría",
      searchTagPrefix: "Búsqueda:",
      categoryTagPrefix: "Categoría:",
      tagPrefix: "Etiqueta:",
      clearFilters: "Limpiar filtros",
      emptyTitle: "Sin noticias publicadas",
      emptyBody: "Todavía no hay noticias publicadas.",
      emptySearchTitle: "Sin resultados",
      emptySearchBody:
        "No encontramos noticias que coincidan con tu búsqueda o filtros aplicados.",
      viewAllNews: "Ver todas las noticias",
      backToNews: "Volver a Noticias",
      relatedEyebrow: "Sigue leyendo",
      relatedTitle: "Noticias Relacionadas",
      viewAll: "Ver todas",
      paginationAria: "Paginación de noticias",
      prevPage: "Anterior",
      nextPage: "Siguiente",
      pageLabel: "Página",
      pageOfConnector: "de",
      pageTitle: "Noticias",
      pageSubtitlePrefix:
        "Toda la actualidad, comunicados y cobertura deportiva de",
      share: {
        waAria: "Compartir noticia por WhatsApp",
        fbAria: "Compartir noticia en Facebook",
        igAria: "Generar gráfica para Instagram",
        igGenerating: "Generando gráfica...",
        igLabel: "Instagram",
        copyAria: "Copiar enlace de la noticia",
        copiedLink: "¡Enlace copiado!",
        copyLink: "Copiar enlace",
        igSuccessWithCaption: "¡Gráfica descargada y texto copiado para Instagram!",
        igSuccessNoCaption: "¡Gráfica descargada para Instagram!",
        igError: "No pudimos generar la gráfica. Inténtalo de nuevo.",
      },
    },
    squads: {
      eyebrow: "Deportes",
      pageTitle: "Plantillas",
      pageSubtitle:
        "Consulta los jugadores y el cuerpo técnico de cada disciplina y categoría.",
      disciplineLabel: "Disciplina",
      categoryLabel: "Categoría",
      emptyDisciplines: "Todavía no hay disciplinas cargadas para este club.",
      emptyCategories: "Esta disciplina todavía no tiene categorías cargadas.",
      emptyMembers: "Todavía no hay integrantes cargados en esta categoría.",
      playersSection: "Jugadores",
      staffSection: "Cuerpo Técnico",
      unassignedRole: "Sin posición",
      yearsOld: "años",
      viewProfile: "Ver ficha",
      backToSquads: "Volver a Plantillas",
      birthDateSr: "Nacimiento",
      originSr: "Origen",
      dominantSideLabel: "Pierna / mano hábil:",
      dominantSides: {
        DERECHO: "Diestro",
        IZQUIERDO: "Zurdo",
        AMBIDIESTRO: "Ambidiestro",
      },
      bioTitle: "Biografía",
      careerTitle: "Trayectoria",
      playerBadge: "Jugador",
      staffBadge: "Cuerpo Técnico",
    },
    clubPages: {
      eyebrow: "Club · Institucional",
      aboutTitle: "Quiénes Somos",
      aboutDescriptionPrefix: "Información institucional y junta directiva de",
      aboutEmpty:
        "Todavía no hay información institucional ni junta directiva cargada.",
      authoritiesTitle: "Junta Directiva",
      historyTitle: "Historia",
      historyDescriptionPrefix: "Línea temporal e hitos históricos de",
      historyEmpty: "Todavía no hay hitos históricos publicados.",
      contactTitle: "Contacto",
      contactDescriptionPrefix:
        "Canales de atención, ubicación y redes sociales de",
      contactChannelsTitle: "Canales de atención",
      contactEmpty:
        "Todavía no hay canales de contacto publicados para este club.",
      viewOnMaps: "Ver en Google Maps",
      writeWhatsapp: "Escribir por WhatsApp",
      socialLabel: "Redes sociales",
      form: {
        disabledTitle: "Consultas directas",
        disabledDescription:
          "El formulario por correo no está habilitado por el momento. Puedes comunicarte por los canales de atención publicados.",
        title: "Envíanos un mensaje",
        subtitle:
          "Completa tus datos y envía tu consulta directamente al correo oficial del club.",
        nameLabel: "Nombre *",
        namePlaceholder: "Tu nombre y apellidos",
        emailLabel: "Tu correo electrónico *",
        emailPlaceholder: "tu@correo.com",
        subjectLabel: "Asunto",
        subjectPlaceholder: "Ej: Consulta sobre horarios o inscripciones",
        messageLabel: "Mensaje *",
        messagePlaceholder: "Escribe tu consulta...",
        validationError:
          "Completa tu nombre, correo electrónico y mensaje (mínimo 10 caracteres).",
        invalidEmailError: "Introduce un correo electrónico válido.",
        submitButton: "Enviar por correo",
        sendingButton: "Enviando...",
        successTitle: "¡Mensaje enviado!",
        successDescription:
          "El club ha recibido tu consulta y te responderá al correo que indicaste.",
        sendAnotherButton: "Enviar otra consulta",
        sendError:
          "No hemos podido enviar tu mensaje en este momento. Inténtalo de nuevo más tarde.",
      },
    },
    membership: {
      eyebrow: "Comunidad",
      pageTitle: "Socios",
      emptyDescription:
        "El club todavía no ha publicado las ventajas y requisitos para hacerse socio. Puedes consultar directamente desde la sección de contacto.",
      goToContact: "Ir a Contacto",
      benefitsTitle: "Ventajas para socios",
      joinHeadingPrefix: "¿Quieres formar parte de",
      joinSubheading:
        "Únete hoy mismo y disfruta de todas las ventajas del club.",
      joinCta: "Hazte socio",
      faqsTitle: "Preguntas frecuentes",
    },
    sponsors: {
      eyebrow: "Nos apoyan",
      title: "Nuestros Patrocinadores",
      visitPrefix: "Visitar web de",
    },
    home: {
      matchesEyebrow: "Calendario y resultados",
      matchesTitle: "Partidos",
      matchesSubtitle: "Últimos resultados y próximos compromisos del club.",
      featuredNewsEyebrow: "Para leer primero",
      featuredNewsTitle: "Noticias Destacadas",
      newsEyebrow: "Actualidad",
      newsTitle: "Últimas Noticias",
      viewAllNews: "Ver todas las noticias",
      featuredSquadEyebrow: "Plantilla Destacada",
      viewFullSquad: "Ver plantilla completa",
      membershipBadge: "Campaña de Socios",
      membershipTitlePrefix: "Hazte socio de",
      membershipCtaButton: "Quiero hacerme socio",
      membershipMoreButton: "Ver ventajas y preguntas frecuentes",
      featuredBenefitsLabel: "Ventajas destacadas",
      discoverClubTitle: "Conoce el club",
      discoverClubDescription:
        "Descubre nuestra historia, junta directiva e información institucional.",
      membersFallbackDescription:
        "Consulta las ventajas, cuotas y cómo unirte como socio.",
    },
    footer: {
      officialSiteSubtitle: "Sitio oficial",
      navTitle: "Navegación",
      clubTitle: "Institucional",
      contactTitle: "Contacto directo",
      contactEmpty: "Información de contacto disponible próximamente.",
      rightsReserved: "Todos los derechos reservados.",
      adminAccess: "Acceso Admin",
      poweredBy: "Desarrollado con",
      poweredByAria: "Desarrollado con Grex Club",
    },
    suspended: {
      title: "Web temporalmente inactiva",
      description:
        "La web oficial de este club se encuentra temporalmente inactiva. Por favor, vuelve a intentarlo más tarde.",
    },
  },
  en: {
    metadata: {
      officialSiteSuffix: "Official Site",
      notFoundTitle: "Club not found | Grex Club",
      clubDescriptionPrefix: "Official website of",
      newsTitle: "News",
      newsDescriptionPrefix: "Latest news and updates from",
      squadsTitle: "Squads",
      membershipTitle: "Members",
    },
    common: {
      breadcrumbAria: "Breadcrumb",
      subSectionsAria: "Subsections",
      emptyDefaultTitle: "We are updating this section",
      notFoundTitle: "Page not found",
      notFoundDescription:
        "The club or content you are looking for does not exist or is no longer available.",
      backToHome: "Back to home",
    },
    nav: {
      home: "Home",
      club: "Club",
      squads: "Squads",
      news: "News",
      membership: "Members",
      about: "About Us",
      history: "History",
      contact: "Contact",
      joinCta: "Join us",
      viewAllSquads: "View all squads",
      crestAltPrefix: "Crest of",
      primaryNavAria: "Primary",
      mobileMenuAria: "Mobile menu",
      openMenu: "Open navigation menu",
      closeMenu: "Close menu",
      officialSite: "Official site",
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
    },
    hero: {
      officialSiteFallback: "Official website",
      slideControlsAria: "Select slide",
      slideIndexPrefix: "Go to slide",
      prevSlideAria: "Previous slide",
      nextSlideAria: "Next slide",
    },
    match: {
      finished: "Final",
      upcoming: "Upcoming",
      tbd: "TBD",
      dateTbd: "Date to be confirmed",
      vs: "VS",
      timeSuffix: "",
    },
    news: {
      eyebrow: "Latest",
      featured: "Featured",
      readMore: "Read story",
      allCategories: "All categories",
      searchPlaceholder: "Search by title, summary, or tag...",
      searchButton: "Search",
      searchAria: "Search news",
      filterCategoryAria: "Filter by category",
      searchTagPrefix: "Search:",
      categoryTagPrefix: "Category:",
      tagPrefix: "Tag:",
      clearFilters: "Clear filters",
      emptyTitle: "No news published yet",
      emptyBody: "There are no published news stories yet.",
      emptySearchTitle: "No results",
      emptySearchBody:
        "We could not find any news matching your search or active filters.",
      viewAllNews: "View all news",
      backToNews: "Back to News",
      relatedEyebrow: "Keep reading",
      relatedTitle: "Related News",
      viewAll: "View all",
      paginationAria: "News pagination",
      prevPage: "Previous",
      nextPage: "Next",
      pageLabel: "Page",
      pageOfConnector: "of",
      pageTitle: "News",
      pageSubtitlePrefix:
        "Latest updates, official announcements, and match coverage from",
      share: {
        waAria: "Share story on WhatsApp",
        fbAria: "Share story on Facebook",
        igAria: "Generate Instagram graphic",
        igGenerating: "Generating card...",
        igLabel: "Instagram",
        copyAria: "Copy story link",
        copiedLink: "Link copied!",
        copyLink: "Copy link",
        igSuccessWithCaption: "Instagram card downloaded and caption copied!",
        igSuccessNoCaption: "Instagram card downloaded!",
        igError: "Could not generate the card. Please try again.",
      },
    },
    squads: {
      eyebrow: "Sports",
      pageTitle: "Squads",
      pageSubtitle:
        "Browse players and coaching staff across every sport and category.",
      disciplineLabel: "Sport",
      categoryLabel: "Category",
      emptyDisciplines: "No sports disciplines have been added for this club yet.",
      emptyCategories: "No categories have been added to this sport yet.",
      emptyMembers: "No squad members have been added to this category yet.",
      playersSection: "Players",
      staffSection: "Coaching Staff",
      unassignedRole: "Unassigned",
      yearsOld: "years",
      viewProfile: "View profile",
      backToSquads: "Back to Squads",
      birthDateSr: "Date of birth",
      originSr: "Birthplace",
      dominantSideLabel: "Preferred side:",
      dominantSides: {
        DERECHO: "Right",
        IZQUIERDO: "Left",
        AMBIDIESTRO: "Ambidextrous",
      },
      bioTitle: "Biography",
      careerTitle: "Career History",
      playerBadge: "Player",
      staffBadge: "Coaching Staff",
    },
    clubPages: {
      eyebrow: "Club · Institutional",
      aboutTitle: "About Us",
      aboutDescriptionPrefix: "Institutional information and board of",
      aboutEmpty:
        "No institutional information or leadership has been published yet.",
      authoritiesTitle: "Board & Leadership",
      historyTitle: "History",
      historyDescriptionPrefix: "Timeline and historic milestones of",
      historyEmpty: "No historic milestones have been published yet.",
      contactTitle: "Contact",
      contactDescriptionPrefix: "Official contact channels, location, and social links of",
      contactChannelsTitle: "Contact Channels",
      contactEmpty: "No contact channels have been published for this club yet.",
      viewOnMaps: "View on Google Maps",
      writeWhatsapp: "Message on WhatsApp",
      socialLabel: "Social media",
      form: {
        disabledTitle: "Direct inquiries",
        disabledDescription:
          "The email form is currently disabled. Please reach out using the published contact channels.",
        title: "Send us a message",
        subtitle:
          "Fill in your details to send your inquiry directly to the club's official email.",
        nameLabel: "Name *",
        namePlaceholder: "Your full name",
        emailLabel: "Your email address *",
        emailPlaceholder: "you@example.com",
        subjectLabel: "Subject",
        subjectPlaceholder: "E.g. Schedule or registration inquiry",
        messageLabel: "Message *",
        messagePlaceholder: "Write your message...",
        validationError:
          "Please enter your name, email address, and message (at least 10 characters).",
        invalidEmailError: "Please enter a valid email address.",
        submitButton: "Send message",
        sendingButton: "Sending...",
        successTitle: "Message sent!",
        successDescription:
          "The club received your inquiry and will reply to the email address you provided.",
        sendAnotherButton: "Send another message",
        sendError:
          "We could not send your message right now. Please try again later.",
      },
    },
    membership: {
      eyebrow: "Community",
      pageTitle: "Members",
      emptyDescription:
        "The club has not published membership perks and requirements yet. You can reach out via the contact section.",
      goToContact: "Go to Contact",
      benefitsTitle: "Member Benefits",
      joinHeadingPrefix: "Want to become a member of",
      joinSubheading: "Join today and enjoy all the benefits of the club.",
      joinCta: "Become a member",
      faqsTitle: "Frequently Asked Questions",
    },
    sponsors: {
      eyebrow: "Supported by",
      title: "Our Sponsors",
      visitPrefix: "Visit website of",
    },
    home: {
      matchesEyebrow: "Fixtures & Results",
      matchesTitle: "Matches",
      matchesSubtitle: "Latest results and upcoming fixtures for the club.",
      featuredNewsEyebrow: "Must Read",
      featuredNewsTitle: "Featured News",
      newsEyebrow: "Latest",
      newsTitle: "Latest News",
      viewAllNews: "View all news",
      featuredSquadEyebrow: "Featured Squad",
      viewFullSquad: "View full squad",
      membershipBadge: "Membership Campaign",
      membershipTitlePrefix: "Join",
      membershipCtaButton: "Become a member",
      membershipMoreButton: "View benefits & FAQs",
      featuredBenefitsLabel: "Featured Benefits",
      discoverClubTitle: "Discover the club",
      discoverClubDescription:
        "Explore our history, leadership, and institutional information.",
      membersFallbackDescription:
        "Explore member benefits, dues, and how to join.",
    },
    footer: {
      officialSiteSubtitle: "Official website",
      navTitle: "Navigation",
      clubTitle: "Institutional",
      contactTitle: "Direct Contact",
      contactEmpty: "Contact information coming soon.",
      rightsReserved: "All rights reserved.",
      adminAccess: "Admin Access",
      poweredBy: "Powered by",
      poweredByAria: "Powered by Grex Club",
    },
    suspended: {
      title: "Site temporarily unavailable",
      description:
        "This club's official website is temporarily inactive. Please check back later.",
    },
  },
};
