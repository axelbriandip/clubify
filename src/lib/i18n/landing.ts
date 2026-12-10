import type { AppLocale } from "./types";

export type LandingCopy = {
  nav: {
    howItWorks: string;
    benefits: string;
    plans: string;
    faq: string;
    access: string;
    panel: string;
    requestDemo: string;
    openMenu: string;
    closeMenu: string;
    localeLabel: string;
    currencyLabel: string;
    switchToLight: string;
    switchToDark: string;
  };
  hero: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    ctaPrimary: string;
    ctaDemo: string;
    ctaPanel: string;
    trustItems: [string, string];
    trialDaysSuffix: string;
    whatsappSupportFallback: string;
    showcaseLabel: string;
    showcaseSubtitle: string;
    showcaseLive: string;
    showcaseMatchLabel: string;
    showcaseMatchDay: string;
    showcaseNewsTag: string;
    showcaseMobileTag: string;
    showcaseNewsTitle: string;
    showcaseSquadTitle: string;
    showcaseJoinBtn: string;
    presets: {
      id: string;
      label: string;
      domain: string;
      clubName: string;
      initials: string;
      rivalName: string;
    }[];
  };
  beforeAfter: {
    eyebrow: string;
    title: string;
    subtitle: string;
    beforeBadge: string;
    beforePoints: { lead: string; body: string }[];
    afterBadge: string;
    afterPoints: { lead: string; body: string }[];
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: { number: string; title: string; description: string }[];
    dual: {
      panelLabel: string;
      panelHeaderTitle: string;
      panelCategoryLabel: string;
      panelCategory: string;
      panelTitleLabel: string;
      panelTitleValue: string;
      panelPhotoLabel: string;
      panelPhotoStatus: string;
      panelPublishBtn: string;
      webLabel: string;
      chatGroupTitle: string;
      chatTime: string;
      chatDomain: string;
      chatLinkTitle: string;
      chatLinkSubtitle: string;
      chatMessage: string;
    };
  };
  benefits: {
    eyebrow: string;
    title: string;
    subtitle: string;
    squads: {
      title: string;
      description: string;
      tabs: [string, string, string];
      proBadge: string;
      proFeatureNote: string;
      viewProfile: string;
      ageSuffix: string;
      players: {
        name: string;
        firstName: string;
        lastName: string;
        number: string;
        position: string;
        age: number;
        hasProProfile?: boolean;
      }[];
    };
    whatsapp: {
      title: string;
      description: string;
      cardDomain: string;
      cardTitle: string;
      cardSubtitle: string;
      cardBadge: string;
      shareBtn: string;
    };
    matches: {
      title: string;
      description: string;
      category: string;
      finishedBadge: string;
      upcomingBadge: string;
      competition: string;
      homeTeam: string;
      awayTeam: string;
      finishedDate: string;
      upcomingHome: string;
      upcomingAway: string;
      upcomingTime: string;
      upcomingDate: string;
      season: string;
    };
    sponsors: {
      title: string;
      description: string;
      badge: string;
      mainLabel: string;
      officialLabel: string;
      supportersLabel: string;
      mainSponsors: { initials: string; name: string }[];
      items: string[];
      supporters: string[];
    };
    foundation: {
      cards: {
        id: "history" | "members" | "fast";
        title: string;
        body: string;
        tags: [string, string];
      }[];
    };
  };
  pricing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    currencyLabel: string;
    billingToggle: {
      monthly: string;
      annual: string;
      annualBadge: string;
    };
    consultPrice: string;
    periodLabels: Record<AppLocale, string>;
    annualPeriodLabels: Record<AppLocale, string>;
    savingsPrefix: string;
    savingsSuffix: string;
    hiddenPricePaymentNote: string;
    basic: {
      badge: string;
      name: string;
      forWho: string;
      cta: string;
    };
    club: {
      badge: string;
      name: string;
      forWho: string;
      cta: string;
    };
    pro: {
      badge: string;
      name: string;
      forWho: string;
      cta: string;
    };
    rows: {
      feature: string;
      basic: string | boolean;
      club: string | boolean;
      pro: string | boolean;
    }[];
    detailsToggleLabel: string;
    detailsColFeature: string;
    detailsRows: {
      feature: string;
      basic: string | boolean;
      club: string | boolean;
      pro: string | boolean;
    }[];
    delegatedService: {
      badge: string;
      title: string;
      description: string;
      cta: string;
      whatsappMessage: string;
    };
    guarantees: {
      setup: string;
      trialSuffix: string;
      support: string;
      billing: string;
    };
  };
  faq: {
    eyebrow: string;
    title: string;
    items: { q: string; a: string }[];
  };
  closingCta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    metrics: [
      { value: string; label: string; accent?: boolean },
      { value: string; label: string; accent?: boolean },
      { value: string; label: string; accent?: boolean },
    ];
    whatsappBtn: string;
    demoBtn: string;
    trialSuffix: string;
    directSupport: string;
  };
  footer: {
    tagline: string;
    description: string;
    rights: string;
    navTitle: string;
    legalTitle: string;
    contactTitle: string;
    panelAccess: string;
  };
  whatsappMessages: {
    heroDemo: string;
    planBasicMonthly: string;
    planBasicAnnual: string;
    planClubMonthly: string;
    planClubAnnual: string;
    planProMonthly: string;
    planProAnnual: string;
    emailSubject: string;
    emailBody: string;
  };
};

export const LANDING_COPY: Record<AppLocale, LandingCopy> = {
  "es-AR": {
    nav: {
      howItWorks: "Cómo funciona",
      benefits: "Beneficios",
      plans: "Planes",
      faq: "Preguntas",
      access: "Ingresar",
      panel: "Ir al panel",
      requestDemo: "Pedir demo",
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      localeLabel: "Idioma",
      currencyLabel: "Moneda",
      switchToLight: "Cambiar a modo claro",
      switchToDark: "Cambiar a modo oscuro",
    },
    hero: {
      eyebrow: "Web oficial para clubes deportivos",
      titleStart: "La web oficial de tu club, ",
      titleAccent: "autogestionable y lista para jugar.",
      subtitle:
        "Cargá noticias, partidos, planteles y auspiciantes en minutos desde el celular, sin saber de diseño ni programación. Ordená la comunicación del club y dale visibilidad real a tus sponsors.",
      ctaPrimary: "Solicitar demo por WhatsApp",
      ctaDemo: "Ver club de ejemplo en vivo",
      ctaPanel: "Ir al panel",
      trustItems: [
        "Lista en 24 hs sin costo",
        "Manejala desde el celular",
      ],
      trialDaysSuffix: "días de prueba gratis",
      whatsappSupportFallback: "Soporte diario por WhatsApp",
      showcaseLabel: "Probalo con otros colores:",
      showcaseSubtitle: "Sitio oficial · Primera División",
      showcaseLive: "En vivo",
      showcaseMatchLabel: "Próximo partido",
      showcaseMatchDay: "DOM 16:00 HS",
      showcaseNewsTag: "Fútbol",
      showcaseMobileTag: "FÚTBOL · PRIMERA",
      showcaseNewsTitle: "Triunfo clave en casa y agenda del fin de semana",
      showcaseSquadTitle: "Plantel",
      showcaseJoinBtn: "Asociate",
      presets: [
        {
          id: "blue",
          label: "Azul",
          domain: "tuclub.com.ar",
          clubName: "Club Atlético Central",
          initials: "CAC",
          rivalName: "Deportivo Norte",
        },
        {
          id: "red",
          label: "Rojo",
          domain: "rojopasion.com.ar",
          clubName: "Rojo Pasión FC",
          initials: "RP",
          rivalName: "Estrella Sur",
        },
        {
          id: "gold",
          label: "Negro/Oro",
          domain: "aurinegro.com.ar",
          clubName: "Atlético Aurinegro",
          initials: "AA",
          rivalName: "San Martín",
        },
        {
          id: "green",
          label: "Verde",
          domain: "verdecesped.com.ar",
          clubName: "Verde Césped Club",
          initials: "VC",
          rivalName: "Unión Austral",
        },
      ],
    },
    beforeAfter: {
      eyebrow: "De las redes sueltas a tu casa oficial",
      title: "Todo tu club ordenado en un solo lugar, sin depender de nadie",
      subtitle:
        "Las redes sociales sirven para el día a día, pero tu institución necesita una web oficial que aparezca en Google, cuente su historia y reúna toda su actividad.",
      beforeBadge: "HOY · TODO SUELTO Y DESORDENADO",
      beforePoints: [
        {
          lead: "Todo se pierde en redes:",
          body: "Los horarios, avisos y noticias quedan tapados en Instagram a los dos días y nadie los encuentra en Google.",
        },
        {
          lead: "Webs viejas o abandonadas:",
          body: "Para cambiar una foto, un plantel o una autoridad tenés que buscar a alguien que sepa programar o esperar semanas.",
        },
        {
          lead: "Información repartida:",
          body: "Cada deporte y categoría avisa por su cuenta en grupos de WhatsApp sin un lugar oficial donde consultar.",
        },
      ],
      afterBadge: "CON GREX CLUB · TU WEB OFICIAL AL DÍA",
      afterPoints: [
        {
          lead: "Todo el club en un solo lugar:",
          body: "Mostrá quiénes son, las autoridades, la historia, las noticias, los planteles y cómo asociarse en una web que aparece en Google.",
        },
        {
          lead: "Fácil para cualquier integrante:",
          body: "El presidente, el secretario o prensa sube y edita todo desde el celular en minutos, sin conocimientos técnicos.",
        },
        {
          lead: "Listo para compartir en WhatsApp:",
          body: "Cada noticia o plantel que publicás sale con foto, título y escudo al pasar el enlace por grupos de familias e hinchas.",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Cómo funciona",
      title: "En la cancha en 24 hs, en 3 pasos simples",
      subtitle:
        "Sin vueltas ni conocimientos técnicos. Nos pasás lo básico y al otro día tu club ya tiene web oficial.",
      steps: [
        {
          number: "01",
          title: "Nos pasás lo básico",
          description:
            "Tu escudo, colores y primeras fotos. En 24 hs te dejamos la web armada sin costo.",
        },
        {
          number: "02",
          title: "La actualizás en minutos",
          description:
            "Subís noticias, resultados, planteles o auspiciantes desde el celular, tan fácil como subir una foto a redes.",
        },
        {
          number: "03",
          title: "La compartís con tu gente",
          description:
            "Cada enlace que mandás por WhatsApp o redes sale prolijo con la foto y el escudo oficial.",
        },
      ],
      dual: {
        panelLabel: "Subís la noticia desde el celu",
        panelHeaderTitle: "Nueva noticia",
        panelCategoryLabel: "Categoría",
        panelCategory: "Fútbol · Primera",
        panelTitleLabel: "Título",
        panelTitleValue: "Victoria 2–0 en casa ante Deportivo Norte",
        panelPhotoLabel: "Foto de portada",
        panelPhotoStatus: "foto_partido.jpg · Lista",
        panelPublishBtn: "Publicar noticia",
        webLabel: "Así llega a los grupos de WhatsApp",
        chatGroupTitle: "Hinchas y Familias",
        chatTime: "19:42",
        chatDomain: "tuclub.com.ar",
        chatLinkTitle: "Victoria 2–0 en casa ante Deportivo Norte",
        chatLinkSubtitle: "Leé la crónica completa, fotos y próximos partidos.",
        chatMessage: "¡Mirá la crónica del partido de hoy!",
      },
    },
    benefits: {
      eyebrow: "Pensado para clubes reales",
      title: "Cada sección resuelve algo concreto para el club y sus familias",
      subtitle:
        "Todo lo que hoy manejás en mensajes sueltos, ordenado en una web oficial clara y fácil de usar.",
      squads: {
        title: "El lugar que se merecen tus jugadores",
        description:
          "Mostrá todas las disciplinas y categorías por separado (jugadores y cuerpo técnico), con ficha propia con biografía y trayectoria en el Plan Pro.",
        tabs: ["Primera", "Reserva", "Cuerpo Técnico"],
        proBadge: "Ficha completa en Pro",
        proFeatureNote: "Bio y trayectoria",
        viewProfile: "Ver ficha",
        ageSuffix: "años",
        players: [
          {
            name: "M. Fernández",
            firstName: "Mateo",
            lastName: "Fernández",
            number: "01",
            position: "Arquero",
            age: 26,
          },
          {
            name: "L. Benítez",
            firstName: "Lucas",
            lastName: "Benítez",
            number: "05",
            position: "Mediocampo",
            age: 23,
          },
          {
            name: "T. Quiroga",
            firstName: "Tomás",
            lastName: "Quiroga",
            number: "09",
            position: "Delantero",
            age: 24,
            hasProProfile: true,
          },
        ],
      },
      whatsapp: {
        title: "Noticias al instante y listas para WhatsApp",
        description:
          "Publicá o programá noticias desde el celular. Aparecen solas en Google y al compartir el link salen con foto y escudo, sin diseñar nada aparte.",
        cardDomain: "tuclub.com.ar",
        cardTitle: "Triunfo clave 2-0 en el estadio municipal",
        cardSubtitle: "Leé la crónica completa y mirá los próximos partidos.",
        cardBadge: "FÚTBOL · PRIMERA",
        shareBtn: "Compartir en WhatsApp",
      },
      matches: {
        title: "Partidos y resultados en portada",
        description:
          "Mostrá los últimos resultados y el próximo encuentro apenas alguien entra a la web, con escudos y horarios claros.",
        category: "Primera División",
        finishedBadge: "Finalizado",
        upcomingBadge: "Próximo",
        competition: "Torneo Oficial · Fecha 8",
        homeTeam: "Central",
        awayTeam: "Norte",
        finishedDate: "Dom 15:30 hs",
        upcomingHome: "Central",
        upcomingAway: "Estrella",
        upcomingTime: "16:00 H",
        upcomingDate: "Dom 22 · Local",
        season: "2026",
      },
      sponsors: {
        title: "Financiá la web con tus sponsors",
        description:
          "Espacios destacados en todo el sitio para los comercios que apoyan al club. Con sumar uno o dos auspiciantes, la web se paga sola.",
        badge: "Se paga sola con 1 sponsor",
        mainLabel: "MAIN SPONSOR",
        officialLabel: "SPONSORS OFICIALES",
        supportersLabel: "COLABORADORES",
        mainSponsors: [
          { initials: "BR", name: "Banco Regional" },
          { initials: "EA", name: "Energía Austral" },
          { initials: "DS", name: "Deportes Sur" },
        ],
        items: [
          "Ferretería Sur",
          "Clínica Deportiva",
          "Transporte Austral",
          "Óptica Central",
          "Parrilla El Estadio",
        ],
        supporters: [
          "Ferretería San Martín",
          "Panadería La Estación",
          "Café del Centro",
          "Librería Sur",
          "Farmacia Avenida",
        ],
      },
      foundation: {
        cards: [
          {
            id: "history",
            title: "Historia y autoridades",
            body: "Quiénes somos, comisión directiva, línea de tiempo histórica y todas las vías de contacto en un solo lugar.",
            tags: ["Comisión directiva", "Línea de tiempo"],
          },
          {
            id: "members",
            title: "Campaña de socios 24 hs",
            body: "Beneficios, preguntas frecuentes y botón directo conectado al WhatsApp de tu club para sumar nuevos socios.",
            tags: ["Beneficios y FAQ", "Botón a WhatsApp"],
          },
          {
            id: "fast",
            title: "Siempre rápida y segura",
            body: "Candado de seguridad, aparece en Google y no se cae los domingos de partido cuando entran todos los hinchas.",
            tags: ["Candado SSL", "Visible en Google"],
          },
        ],
      },
    },
    pricing: {
      eyebrow: "Planes transparentes",
      title: "Elegí el plan ideal para tu club",
      subtitle:
        "Sin costos de instalación. Probala gratis antes de decidir.",
      currencyLabel: "Moneda:",
      billingToggle: {
        monthly: "Mensual",
        annual: "Anual",
        annualBadge: "2 meses de regalo",
      },
      consultPrice: "Consultar valor",
      periodLabels: {
        "es-AR": "por mes",
        "es-ES": "al mes",
        en: "per month",
      },
      annualPeriodLabels: {
        "es-AR": "por año",
        "es-ES": "al año",
        en: "per year",
      },
      savingsPrefix: "Pagando el año ahorrás",
      savingsSuffix: "(2 meses gratis)",
      hiddenPricePaymentNote:
        "Pago mensual o anual (2 meses de regalo pagando el año).",
      basic: {
        badge: "Esencial",
        name: "Plan Base",
        forWho:
          "Ideal para clubes de 1 deporte que buscan tener su primera web oficial ordenada y profesional.",
        cta: "Empezar con Plan Base",
      },
      club: {
        badge: "Más elegido por clubes",
        name: "Plan Club",
        forWho:
          "Pensado para clubes en crecimiento con varias categorías que buscan dominio propio, fichas completas y más sponsors.",
        cta: "Quiero Plan Club",
      },
      pro: {
        badge: "Ilimitado",
        name: "Plan Pro",
        forWho:
          "Para instituciones multideporte que necesitan capacidad ilimitada en disciplinas, categorías, historia y sponsors.",
        cta: "Quiero Plan Pro",
      },
      rows: [
        { feature: "Institucional, autoridades y contacto", basic: true, club: true, pro: true },
        { feature: "Agenda de partidos y resultados", basic: true, club: true, pro: true },
        { feature: "Noticias destacadas y programables", basic: false, club: true, pro: true },
        { feature: "Plantel destacado en el Inicio", basic: false, club: true, pro: true },
        { feature: "Ficha individual con trayectoria", basic: false, club: true, pro: true },
        { feature: "Dirección propia (.com.ar / .com)", basic: false, club: true, pro: true },
        { feature: "Noticias", basic: "Hasta 20", club: "Hasta 200", pro: "Ilimitadas" },
        { feature: "Categorías y etiquetas de noticias", basic: "Hasta 3 cat.", club: "Hasta 10 cat.", pro: "Ilimitadas" },
        { feature: "Deportes y categorías", basic: "1 deporte · 1 cat.", club: "3 deportes · 5 cat.", pro: "Ilimitados" },
        { feature: "Historia del club", basic: "Hasta 5 hitos", club: "Hasta 50 hitos", pro: "Ilimitados" },
        { feature: "Espacios para sponsors", basic: "1 tipo (hasta 3)", club: "3 tipos (hasta 15)", pro: "Ilimitados" },
      ],
      detailsToggleLabel: "Ver detalle completo de cada plan",
      detailsColFeature: "Qué incluye",
      detailsRows: [
        { feature: "Carrusel principal de portada (Hero)", basic: true, club: true, pro: true },
        { feature: "Campaña de socios por WhatsApp y formulario web", basic: true, club: true, pro: true },
        { feature: "Buscador interno de noticias", basic: true, club: true, pro: true },
        { feature: "Vista previa automática al compartir noticias en WhatsApp y redes", basic: true, club: true, pro: true },
        { feature: "Sitio bilingüe (Español / Inglés) y Modo Claro / Oscuro", basic: true, club: true, pro: true },
        { feature: "Panel autoadministrable 24/7 con acceso simultáneo", basic: true, club: true, pro: true },
        { feature: "Optimización automática de fotos desde el celular", basic: true, club: true, pro: true },
        { feature: "Seguridad SSL (HTTPS), servidores Cloud e indexación en Google", basic: true, club: true, pro: true },
        { feature: "Nivel de soporte por WhatsApp", basic: "Estándar", club: "Prioritario", pro: "Preferencial" },
        { feature: "Horario de atención", basic: "Lun a Vie · 10 a 16 hs", club: "Lun a Vie · 10 a 16 hs", pro: "Lun a Vie · 10 a 16 hs (+ extendida)" },
      ],
      delegatedService: {
        badge: "SERVICIO OPCIONAL · +100% SOBRE LA CUOTA DEL PLAN",
        title: "¿No tienen tiempo para administrar la web? Nosotros la gestionamos por vos.",
        description:
          "Con el servicio de Gestión Delegada, el equipo de Grex se encarga de cargar y mantener actualizados tus partidos, noticias, planteles y sponsors. Tiene un adicional del 100% sobre el valor mensual o anual del plan elegido.",
        cta: "Consultar Gestión Delegada",
        whatsappMessage:
          "Hola! Quiero consultar por el servicio opcional de Gestión Delegada de Grex Club.",
      },
      guarantees: {
        setup: "Instalación en 24 hs sin costo",
        trialSuffix: "días de prueba gratis",
        support: "Soporte por WhatsApp (Lun a Vie 10–16 hs)",
        billing: "Pago mensual o anual",
      },
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Despejá tus dudas antes de arrancar",
      items: [
        {
          q: "¿Necesitamos saber de diseño o programación para administrar la web?",
          a: "No. El panel está pensado para cualquier integrante del club: si sabés mandar un mensaje o subir una foto a redes, podés cargar todo en dos minutos.",
        },
        {
          q: "¿Cuánto tiempo tarda en estar publicada la web de nuestro club?",
          a: "En 24 horas te la dejamos armada y publicada sin costo con tu escudo, tus colores y el contenido inicial listo para compartir.",
        },
        {
          q: "¿No tenemos tiempo para cargar contenido? ¿Ofrecen gestión delegada?",
          a: "Sí. Además de contar con un panel simple para autoadministrar la web desde el celular o la compu, podés sumar el servicio opcional de Gestión Delegada de Grex (con un adicional del 100% sobre la cuota del plan elegido), donde nuestro equipo se encarga de cargar y mantener actualizados partidos, noticias, planteles y sponsors.",
        },
        {
          q: "¿Podemos usar nuestro propio dominio .com.ar o .com?",
          a: "Sí. A partir del Plan Club conectamos tu web a tu propia dirección oficial (por ejemplo tuclub.com.ar o tuclub.com) sin costo técnico extra.",
        },
        {
          q: "¿Podemos gestionar varias disciplinas y categorías (Primera, Inferiores, Femenino, etc.)?",
          a: "Sí. El Plan Base incluye 1 deporte y 1 categoría, el Plan Club hasta 3 deportes y 5 categorías por deporte, y el Plan Pro ofrece disciplinas y categorías ilimitadas.",
        },
        {
          q: "¿Cómo funciona la sección de Sponsors y cómo ayuda a financiar la web?",
          a: "Mostramos los logos y enlaces de tus auspiciantes en lugares visibles de toda la web. Con sumar uno o dos comercios locales, el abono se paga solo.",
        },
        {
          q: "¿Cuántas personas de la comisión o prensa pueden administrar el sitio?",
          a: "El club cuenta con su acceso de administración y pueden ingresar en simultáneo desde distintos celulares o computadoras sin pisarse ni bloquearse.",
        },
        {
          q: "¿Cuáles son los horarios de atención y cómo funciona el soporte?",
          a: "Atendemos consultas por WhatsApp de lunes a viernes de 10 a 16 hs. El soporte es Estándar en Plan Base, Prioritario en Plan Club y Preferencial en Plan Pro, que además incluye atención extendida fuera de horario dentro de las posibilidades del equipo.",
        },
        {
          q: "¿Cómo funcionan los 15 días de prueba gratis sin compromiso?",
          a: "Activamos la web de tu club para que la prueben completa durante 15 días con dirigentes e hinchas antes de abonar el primer mes.",
        },
        {
          q: "¿Incluye soporte técnico si tenemos alguna duda al cargar contenido?",
          a: "Sí. Te acompañamos en la puesta en marcha inicial y tenés ayuda ante cualquier duda operativa durante el uso del panel, además de todas las mejoras continuas de la plataforma incluidas.",
        },
      ],
    },
    closingCta: {
      eyebrow: "¿ARRANCAMOS?",
      title: "Poné en marcha la web oficial de tu club.",
      subtitle:
        "Escribinos hoy y en 24 hs la tenés lista para probar, sin cargo y sin compromiso.",
      metrics: [
        { value: "24 hs", label: "Activación", accent: true },
        { value: "100%", label: "Autoadministrable", accent: true },
        { value: "0", label: "Conocimientos técnicos" },
      ],
      whatsappBtn: "Solicitar demo por WhatsApp",
      demoBtn: "Ver club de ejemplo en vivo",
      trialSuffix: "días de prueba gratis",
      directSupport: "Soporte directo",
    },
    footer: {
      tagline: "Tu escudo en la web",
      description:
        "Webs oficiales autoadministrables para clubes e instituciones deportivas.",
      rights: "Todos los derechos reservados.",
      navTitle: "Plataforma",
      legalTitle: "Legal",
      contactTitle: "Contacto",
      panelAccess: "Acceso clientes",
    },
    whatsappMessages: {
      heroDemo: "Hola! Quiero ver una demo de Grex Club para mi club.",
      planBasicMonthly: "Hola! Quiero consultar por el Plan Base (pago mensual) de Grex Club.",
      planBasicAnnual: "Hola! Quiero consultar por el Plan Base (pago anual con 2 meses gratis) de Grex Club.",
      planClubMonthly: "Hola! Quiero consultar por el Plan Club (pago mensual) de Grex Club.",
      planClubAnnual: "Hola! Quiero consultar por el Plan Club (pago anual con 2 meses gratis) de Grex Club.",
      planProMonthly: "Hola! Quiero consultar por el Plan Pro (pago mensual) de Grex Club.",
      planProAnnual: "Hola! Quiero consultar por el Plan Pro (pago anual con 2 meses gratis) de Grex Club.",
      emailSubject: "Consulta por Grex Club",
      emailBody: "Hola, quiero información para activar la web oficial de mi club.",
    },
  },
  "es-ES": {
    nav: {
      howItWorks: "Cómo funciona",
      benefits: "Beneficios",
      plans: "Planes",
      faq: "Preguntas",
      access: "Acceder",
      panel: "Ir al panel",
      requestDemo: "Pedir demo",
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      localeLabel: "Idioma",
      currencyLabel: "Moneda",
      switchToLight: "Cambiar a modo claro",
      switchToDark: "Cambiar a modo oscuro",
    },
    hero: {
      eyebrow: "Web oficial para clubes deportivos",
      titleStart: "La web oficial de tu club, ",
      titleAccent: "autogestionable y lista para jugar.",
      subtitle:
        "Publica noticias, plantillas, partidos y patrocinadores en minutos desde el móvil, sin saber de diseño ni programación. Ordena la comunicación del club y da visibilidad real a tus colaboradores.",
      ctaPrimary: "Solicitar demo por WhatsApp",
      ctaDemo: "Ver club de ejemplo en directo",
      ctaPanel: "Ir al panel",
      trustItems: [
        "Lista en 24 h sin coste",
        "Gestiónala desde el móvil",
      ],
      trialDaysSuffix: "días de prueba gratis",
      whatsappSupportFallback: "Soporte diario por WhatsApp",
      showcaseLabel: "Pruébalo con otros colores:",
      showcaseSubtitle: "Web oficial · Primer Equipo",
      showcaseLive: "En directo",
      showcaseMatchLabel: "Próximo partido",
      showcaseMatchDay: "DOM 16:00 H",
      showcaseNewsTag: "Fútbol",
      showcaseMobileTag: "FÚTBOL · PRIMER EQUIPO",
      showcaseNewsTitle: "Victoria clave en casa y agenda del fin de semana",
      showcaseSquadTitle: "Plantilla",
      showcaseJoinBtn: "Hazte socio",
      presets: [
        {
          id: "blue",
          label: "Azul",
          domain: "tuclub.es",
          clubName: "Club Atlético Central",
          initials: "CAC",
          rivalName: "Deportivo Norte",
        },
        {
          id: "red",
          label: "Rojo",
          domain: "rojopasion.es",
          clubName: "Rojo Pasión FC",
          initials: "RP",
          rivalName: "Estrella Sur",
        },
        {
          id: "gold",
          label: "Negro/Oro",
          domain: "aurinegro.es",
          clubName: "Atlético Aurinegro",
          initials: "AA",
          rivalName: "San Martín",
        },
        {
          id: "green",
          label: "Verde",
          domain: "verdecesped.es",
          clubName: "Verde Césped Club",
          initials: "VC",
          rivalName: "Unión Austral",
        },
      ],
    },
    beforeAfter: {
      eyebrow: "De las redes sueltas a tu casa oficial",
      title: "Todo tu club ordenado en un solo lugar, sin depender de nadie",
      subtitle:
        "Las redes sociales sirven para el día a día, pero tu entidad necesita una web oficial que aparezca en Google, cuente su historia y reúna toda su actividad.",
      beforeBadge: "HOY · TODO SUELTO Y DESORDENADO",
      beforePoints: [
        {
          lead: "Todo se pierde en redes:",
          body: "Los horarios, avisos y noticias quedan tapados en Instagram a los dos días y nadie los encuentra en Google.",
        },
        {
          lead: "Webs antiguas o abandonadas:",
          body: "Para cambiar una foto, una plantilla o un directivo tienes que buscar a alguien que sepa programar o esperar semanas.",
        },
        {
          lead: "Información repartida:",
          body: "Cada deporte y categoría avisa por su cuenta en grupos de WhatsApp sin un lugar oficial donde consultar.",
        },
      ],
      afterBadge: "CON GREX CLUB · TU WEB OFICIAL AL DÍA",
      afterPoints: [
        {
          lead: "Todo el club en un solo lugar:",
          body: "Muestra quiénes sois, la directiva, la historia, las noticias, las plantillas y cómo hacerse socio en una web que aparece en Google.",
        },
        {
          lead: "Fácil para cualquier integrante:",
          body: "El presidente, secretario o prensa sube y edita todo desde el móvil en minutos, sin conocimientos técnicos.",
        },
        {
          lead: "Lista para compartir en WhatsApp:",
          body: "Cada noticia o plantilla que publicas sale con foto, titular y escudo al pasar el enlace por grupos de familias y afición.",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Cómo funciona",
      title: "En el campo en 24 h, en 3 pasos sencillos",
      subtitle:
        "Sin rodeos ni conocimientos técnicos. Nos pasas lo básico y al día siguiente tu club ya tiene web oficial.",
      steps: [
        {
          number: "01",
          title: "Nos pasas lo básico",
          description:
            "Tu escudo, colores y primeras fotos. En 24 h te dejamos la web montada sin coste.",
        },
        {
          number: "02",
          title: "La actualizas en minutos",
          description:
            "Subes noticias, resultados, plantillas o patrocinadores desde el móvil, tan fácil como subir una foto a redes.",
        },
        {
          number: "03",
          title: "La compartes con tu gente",
          description:
            "Cada enlace que envías por WhatsApp o redes sale limpio con la foto y el escudo oficial.",
        },
      ],
      dual: {
        panelLabel: "Subes la noticia desde el móvil",
        panelHeaderTitle: "Nueva noticia",
        panelCategoryLabel: "Categoría",
        panelCategory: "Fútbol · Primer Equipo",
        panelTitleLabel: "Titular",
        panelTitleValue: "Victoria 2–0 en casa ante Deportivo Norte",
        panelPhotoLabel: "Foto de portada",
        panelPhotoStatus: "foto_partido.jpg · Lista",
        panelPublishBtn: "Publicar noticia",
        webLabel: "Así llega a los grupos de WhatsApp",
        chatGroupTitle: "Afición y Familias",
        chatTime: "19:42",
        chatDomain: "tuclub.es",
        chatLinkTitle: "Victoria 2–0 en casa ante Deportivo Norte",
        chatLinkSubtitle: "Lee la crónica completa, fotos y próximos partidos.",
        chatMessage: "¡Mira la crónica del partido de hoy!",
      },
    },
    benefits: {
      eyebrow: "Pensado para clubes reales",
      title: "Cada sección resuelve algo concreto para el club y sus familias",
      subtitle:
        "Todo lo que hoy manejas en mensajes sueltos, ordenado en una web oficial clara y fácil de usar.",
      squads: {
        title: "El lugar que se merecen tus jugadores",
        description:
          "Muestra todas las disciplinas y categorías por separado (jugadores y cuerpo técnico), con ficha propia con biografía y trayectoria en el Plan Pro.",
        tabs: ["Primer Equipo", "Filial", "Cuerpo Técnico"],
        proBadge: "Ficha completa en Pro",
        proFeatureNote: "Bio y trayectoria",
        viewProfile: "Ver ficha",
        ageSuffix: "años",
        players: [
          {
            name: "M. Fernández",
            firstName: "Mateo",
            lastName: "Fernández",
            number: "01",
            position: "Portero",
            age: 26,
          },
          {
            name: "L. Benítez",
            firstName: "Lucas",
            lastName: "Benítez",
            number: "05",
            position: "Centrocampista",
            age: 23,
          },
          {
            name: "T. Quiroga",
            firstName: "Tomás",
            lastName: "Quiroga",
            number: "09",
            position: "Delantero",
            age: 24,
            hasProProfile: true,
          },
        ],
      },
      whatsapp: {
        title: "Noticias al instante y listas para WhatsApp",
        description:
          "Publica o programa noticias desde el móvil. Aparecen solas en Google y al compartir el enlace salen con foto y escudo, sin diseñar nada aparte.",
        cardDomain: "tuclub.es",
        cardTitle: "Victoria clave 2-0 en el estadio municipal",
        cardSubtitle: "Lee la crónica completa y consulta los próximos partidos.",
        cardBadge: "FÚTBOL · PRIMER EQUIPO",
        shareBtn: "Compartir en WhatsApp",
      },
      matches: {
        title: "Partidos y resultados en portada",
        description:
          "Muestra los últimos resultados y el próximo encuentro nada más entrar en la web, con escudos y horarios claros.",
        category: "Primer Equipo",
        finishedBadge: "Finalizado",
        upcomingBadge: "Próximo",
        competition: "Liga Oficial · Jornada 8",
        homeTeam: "Central",
        awayTeam: "Norte",
        finishedDate: "Dom 15:30 h",
        upcomingHome: "Central",
        upcomingAway: "Estrella",
        upcomingTime: "16:00 H",
        upcomingDate: "Dom 22 · Local",
        season: "2026",
      },
      sponsors: {
        title: "Financia la web con tus patrocinadores",
        description:
          "Espacios destacados en toda la web para los comercios que apoyan al club. Sumando uno o dos patrocinadores, la web se paga sola.",
        badge: "Se paga sola con 1 patrocinador",
        mainLabel: "PATROCINADOR PRINCIPAL",
        officialLabel: "PATROCINADORES OFICIALES",
        supportersLabel: "COLABORADORES",
        mainSponsors: [
          { initials: "BR", name: "Banco Regional" },
          { initials: "EA", name: "Energía Austral" },
          { initials: "DS", name: "Deportes Sur" },
        ],
        items: [
          "Ferretería Sur",
          "Clínica Deportiva",
          "Transporte Austral",
          "Óptica Central",
          "Asador El Estadio",
        ],
        supporters: [
          "Ferretería San Martín",
          "Panadería La Estación",
          "Café del Centro",
          "Librería Sur",
          "Farmacia Avenida",
        ],
      },
      foundation: {
        cards: [
          {
            id: "history",
            title: "Historia y directiva",
            body: "Quiénes somos, junta directiva, línea de tiempo histórica y todas las vías de contacto en un solo lugar.",
            tags: ["Junta directiva", "Línea de tiempo"],
          },
          {
            id: "members",
            title: "Campaña de socios 24 h",
            body: "Ventajas, preguntas frecuentes y botón directo conectado al WhatsApp de tu club para sumar nuevos socios.",
            tags: ["Ventajas y FAQ", "Botón a WhatsApp"],
          },
          {
            id: "fast",
            title: "Siempre rápida y segura",
            body: "Candado de seguridad, aparece en Google y no se cae los domingos de partido cuando entra toda la afición.",
            tags: ["Candado SSL", "Visible en Google"],
          },
        ],
      },
    },
    pricing: {
      eyebrow: "Planes transparentes",
      title: "Elige el plan ideal para tu club",
      subtitle:
        "Sin costes de instalación. Pruébala gratis antes de decidir.",
      currencyLabel: "Moneda:",
      billingToggle: {
        monthly: "Mensual",
        annual: "Anual",
        annualBadge: "2 meses de regalo",
      },
      consultPrice: "Consultar tarifa",
      periodLabels: {
        "es-AR": "por mes",
        "es-ES": "al mes",
        en: "per month",
      },
      annualPeriodLabels: {
        "es-AR": "por año",
        "es-ES": "al año",
        en: "per year",
      },
      savingsPrefix: "Pagando el año ahorras",
      savingsSuffix: "(2 meses gratis)",
      hiddenPricePaymentNote:
        "Pago mensual o anual (2 meses de regalo pagando el año).",
      basic: {
        badge: "Esencial",
        name: "Plan Base",
        forWho:
          "Ideal para clubes de 1 deporte que buscan tener su primera web oficial ordenada y profesional.",
        cta: "Empezar con Plan Base",
      },
      club: {
        badge: "Más elegido por clubes",
        name: "Plan Club",
        forWho:
          "Pensado para clubes en crecimiento con varias categorías que buscan dominio propio, fichas completas y más patrocinadores.",
        cta: "Quiero Plan Club",
      },
      pro: {
        badge: "Ilimitado",
        name: "Plan Pro",
        forWho:
          "Para entidades multideporte que necesitan capacidad ilimitada en disciplinas, categorías, historia y patrocinadores.",
        cta: "Quiero Plan Pro",
      },
      rows: [
        { feature: "Institucional, directiva y contacto", basic: true, club: true, pro: true },
        { feature: "Agenda de partidos y resultados", basic: true, club: true, pro: true },
        { feature: "Noticias destacadas y programables", basic: false, club: true, pro: true },
        { feature: "Plantilla destacada en el Inicio", basic: false, club: true, pro: true },
        { feature: "Ficha individual con trayectoria", basic: false, club: true, pro: true },
        { feature: "Dirección propia (.es / .com)", basic: false, club: true, pro: true },
        { feature: "Noticias", basic: "Hasta 20", club: "Hasta 200", pro: "Ilimitadas" },
        { feature: "Categorías y etiquetas de noticias", basic: "Hasta 3 cat.", club: "Hasta 10 cat.", pro: "Ilimitadas" },
        { feature: "Deportes y categorías", basic: "1 deporte · 1 cat.", club: "3 deportes · 5 cat.", pro: "Ilimitados" },
        { feature: "Historia del club", basic: "Hasta 5 hitos", club: "Hasta 50 hitos", pro: "Ilimitados" },
        { feature: "Espacios para patrocinadores", basic: "1 tipo (hasta 3)", club: "3 tipos (hasta 15)", pro: "Ilimitados" },
      ],
      detailsToggleLabel: "Ver detalle completo de cada plan",
      detailsColFeature: "Qué incluye",
      detailsRows: [
        { feature: "Carrusel principal de portada (Hero)", basic: true, club: true, pro: true },
        { feature: "Campaña de socios por WhatsApp y formulario web", basic: true, club: true, pro: true },
        { feature: "Buscador interno de noticias", basic: true, club: true, pro: true },
        { feature: "Vista previa automática al compartir noticias en WhatsApp y redes", basic: true, club: true, pro: true },
        { feature: "Sitio bilingüe (Español / Inglés) y Modo Claro / Oscuro", basic: true, club: true, pro: true },
        { feature: "Panel autogestionable 24/7 con acceso simultáneo", basic: true, club: true, pro: true },
        { feature: "Optimización automática de fotos desde el móvil", basic: true, club: true, pro: true },
        { feature: "Seguridad SSL (HTTPS), servidores Cloud e indexación en Google", basic: true, club: true, pro: true },
        { feature: "Nivel de soporte por WhatsApp", basic: "Estándar", club: "Prioritario", pro: "Preferencial" },
        { feature: "Horario de atención", basic: "Lun a Vie · 10 a 16 h", club: "Lun a Vie · 10 a 16 h", pro: "Lun a Vie · 10 a 16 h (+ extendida)" },
      ],
      delegatedService: {
        badge: "SERVICIO OPCIONAL · +100% SOBRE LA CUOTA DEL PLAN",
        title: "¿No tenéis tiempo para administrar la web? Nosotros la gestionamos por vosotros.",
        description:
          "Con el servicio de Gestión Delegada, el equipo de Grex se encarga de cargar y mantener actualizados tus partidos, noticias, plantillas y patrocinadores. Tiene un adicional del 100% sobre la cuota mensual o anual del plan elegido.",
        cta: "Consultar Gestión Delegada",
        whatsappMessage:
          "¡Hola! Quiero consultar por el servicio opcional de Gestión Delegada de Grex Club.",
      },
      guarantees: {
        setup: "Instalación en 24 h sin coste",
        trialSuffix: "días de prueba gratis",
        support: "Soporte por WhatsApp (Lun a Vie 10–16 h)",
        billing: "Pago mensual o anual",
      },
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Resuelve tus dudas antes de empezar",
      items: [
        {
          q: "¿Necesitamos saber de diseño o programación para administrar la web?",
          a: "No. El panel está pensado para cualquier integrante del club: si sabes enviar un mensaje o subir una foto a redes, puedes cargar todo en dos minutos.",
        },
        {
          q: "¿Cuánto tiempo tarda en estar publicada la web de nuestro club?",
          a: "En 24 horas te la dejamos montada y publicada sin coste con tu escudo, tus colores y el contenido inicial listo para compartir.",
        },
        {
          q: "¿No tenemos tiempo para subir contenido? ¿Ofrecéis gestión delegada?",
          a: "Sí. Además de contar con un panel sencillo para autogestionar la web desde el móvil o el ordenador, podéis añadir el servicio opcional de Gestión Delegada de Grex (con un suplemento del 100% sobre la cuota del plan elegido), donde nuestro equipo se encarga de cargar y mantener actualizados partidos, noticias, plantillas y patrocinadores.",
        },
        {
          q: "¿Podemos usar nuestro propio dominio .es o .com?",
          a: "Sí. A partir del Plan Club conectamos tu web a tu propia dirección oficial (por ejemplo tuclub.es o tuclub.com) sin coste técnico extra.",
        },
        {
          q: "¿Podemos gestionar varias disciplinas y categorías (Primer Equipo, Cantera, Femenino, etc.)?",
          a: "Sí. El Plan Base incluye 1 deporte y 1 categoría, el Plan Club hasta 3 deportes y 5 categorías por deporte, y el Plan Pro ofrece disciplinas y categorías ilimitadas.",
        },
        {
          q: "¿Cómo funciona la sección de Patrocinadores y cómo ayuda a financiar la web?",
          a: "Mostramos los logos y enlaces de tus patrocinadores en lugares visibles de toda la web. Con sumar uno o dos comercios locales, la cuota se paga sola.",
        },
        {
          q: "¿Cuántas personas de la directiva o prensa pueden administrar el sitio?",
          a: "El club dispone de su acceso de administración y pueden entrar en simultáneo desde distintos móviles u ordenadores sin pisarse ni bloquearse.",
        },
        {
          q: "¿Cuáles son los horarios de atención y cómo funciona el soporte?",
          a: "Atendemos consultas por WhatsApp de lunes a viernes de 10 a 16 h. El soporte es Estándar en Plan Base, Prioritario en Plan Club y Preferencial en Plan Pro, que además incluye atención extendida fuera de horario dentro de las posibilidades del equipo.",
        },
        {
          q: "¿Cómo funcionan los 15 días de prueba gratis sin compromiso?",
          a: "Activamos la web de tu club para que la probéis completa durante 15 días con directivos y afición antes de abonar el primer mes.",
        },
        {
          q: "¿Incluye soporte técnico si tenemos alguna duda al cargar contenido?",
          a: "Sí. Os acompañamos en la puesta en marcha inicial y tenéis ayuda ante cualquier duda operativa durante el uso del panel, además de todas las mejoras continuas de la plataforma incluidas.",
        },
      ],
    },
    closingCta: {
      eyebrow: "¿ARRANCAMOS?",
      title: "Pon en marcha la web oficial de tu club.",
      subtitle:
        "Escríbenos hoy y en 24 h la tienes lista para probar, sin coste y sin compromiso.",
      metrics: [
        { value: "24 h", label: "Activación", accent: true },
        { value: "100%", label: "Autogestionable", accent: true },
        { value: "0", label: "Conocimientos técnicos" },
      ],
      whatsappBtn: "Solicitar demo por WhatsApp",
      demoBtn: "Ver club de ejemplo en directo",
      trialSuffix: "días de prueba gratis",
      directSupport: "Soporte directo",
    },
    footer: {
      tagline: "Tu escudo en la web",
      description:
        "Webs oficiales autogestionables para clubes e instituciones deportivas.",
      rights: "Todos los derechos reservados.",
      navTitle: "Plataforma",
      legalTitle: "Legal",
      contactTitle: "Contacto",
      panelAccess: "Acceso clientes",
    },
    whatsappMessages: {
      heroDemo: "¡Hola! Quiero ver una demo de Grex Club para mi club.",
      planBasicMonthly: "¡Hola! Quiero consultar por el Plan Base (pago mensual) de Grex Club.",
      planBasicAnnual: "¡Hola! Quiero consultar por el Plan Base (pago anual con 2 meses gratis) de Grex Club.",
      planClubMonthly: "¡Hola! Quiero consultar por el Plan Club (pago mensual) de Grex Club.",
      planClubAnnual: "¡Hola! Quiero consultar por el Plan Club (pago anual con 2 meses gratis) de Grex Club.",
      planProMonthly: "¡Hola! Quiero consultar por el Plan Pro (pago mensual) de Grex Club.",
      planProAnnual: "¡Hola! Quiero consultar por el Plan Pro (pago anual con 2 meses gratis) de Grex Club.",
      emailSubject: "Consulta sobre Grex Club",
      emailBody: "Hola, quiero información para activar la web oficial de mi club.",
    },
  },
  en: {
    nav: {
      howItWorks: "How it works",
      benefits: "Benefits",
      plans: "Plans",
      faq: "FAQ",
      access: "Sign in",
      panel: "Go to dashboard",
      requestDemo: "Request demo",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      localeLabel: "Language",
      currencyLabel: "Currency",
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
    },
    hero: {
      eyebrow: "Official website for sports clubs",
      titleStart: "Your club's official website, ",
      titleAccent: "self-managed and ready to play.",
      subtitle:
        "Post news, fixtures, squads, and sponsors in minutes from your phone—no design or coding skills needed. Organize club communication and give your sponsors real visibility.",
      ctaPrimary: "Request a WhatsApp demo",
      ctaDemo: "View live demo club",
      ctaPanel: "Go to dashboard",
      trustItems: [
        "Ready in 24h at zero setup cost",
        "Manage it from your phone",
      ],
      trialDaysSuffix: "days free trial",
      whatsappSupportFallback: "Daily WhatsApp support",
      showcaseLabel: "Try it with other colors:",
      showcaseSubtitle: "Official site · First Team",
      showcaseLive: "Live",
      showcaseMatchLabel: "Next match",
      showcaseMatchDay: "SUN 4:00 PM",
      showcaseNewsTag: "Football",
      showcaseMobileTag: "FOOTBALL · FIRST TEAM",
      showcaseNewsTitle: "Key home win and weekend fixture schedule",
      showcaseSquadTitle: "Squad",
      showcaseJoinBtn: "Join now",
      presets: [
        {
          id: "blue",
          label: "Blue",
          domain: "yourclub.com",
          clubName: "Central Athletic Club",
          initials: "CAC",
          rivalName: "North United",
        },
        {
          id: "red",
          label: "Red",
          domain: "crimsonfc.com",
          clubName: "Crimson FC",
          initials: "CFC",
          rivalName: "South Star",
        },
        {
          id: "gold",
          label: "Black/Gold",
          domain: "aurinegro.com",
          clubName: "Aurinegro Athletic",
          initials: "AA",
          rivalName: "San Martin",
        },
        {
          id: "green",
          label: "Green",
          domain: "pitchgreen.com",
          clubName: "Pitch Green Club",
          initials: "PGC",
          rivalName: "Southern Union",
        },
      ],
    },
    beforeAfter: {
      eyebrow: "From scattered feeds to an official home",
      title: "Your whole club organized in one place, without relying on anyone",
      subtitle:
        "Social media helps day to day, but your club needs an official website that shows up on Google, tells its story, and gathers every activity.",
      beforeBadge: "TODAY · SCATTERED & OUTDATED",
      beforePoints: [
        {
          lead: "Everything gets buried on social:",
          body: "Match times, notices, and news get pushed down on Instagram within two days and never appear on Google.",
        },
        {
          lead: "Old or abandoned websites:",
          body: "To swap a photo, update a squad, or change board members, you have to track down a developer or wait weeks.",
        },
        {
          lead: "Split information:",
          body: "Each sport and youth division posts separately across WhatsApp groups without a single official place to check.",
        },
      ],
      afterBadge: "WITH GREX CLUB · ALWAYS UP TO DATE",
      afterPoints: [
        {
          lead: "The entire club in one place:",
          body: "Show who you are, board members, club history, news, squads, and how to join on a website listed on Google.",
        },
        {
          lead: "Easy for anyone on the board:",
          body: "Your president, secretary, or press officer updates everything from a phone in minutes—zero technical skills required.",
        },
        {
          lead: "Ready to share on WhatsApp:",
          body: "Every story or squad link shared in parent or supporter groups shows up cleanly with photo, headline, and club crest.",
        },
      ],
    },
    howItWorks: {
      eyebrow: "How it works",
      title: "On the pitch in 24 hours, in 3 simple steps",
      subtitle:
        "No jargon and no technical setup. Share your club basics and go live the very next day.",
      steps: [
        {
          number: "01",
          title: "Send us the basics",
          description:
            "Your crest, colors, and first photos. Within 24 hours we hand over your website ready at no setup cost.",
        },
        {
          number: "02",
          title: "Update it in minutes",
          description:
            "Post news, scores, squads, or sponsors from your phone—just as easy as posting a photo online.",
        },
        {
          number: "03",
          title: "Share it with your community",
          description:
            "Every link sent on WhatsApp or social feeds looks sharp with your photo and official club crest.",
        },
      ],
      dual: {
        panelLabel: "Post the news from your phone",
        panelHeaderTitle: "New post",
        panelCategoryLabel: "Category",
        panelCategory: "Football · First Team",
        panelTitleLabel: "Headline",
        panelTitleValue: "2–0 home victory against North United",
        panelPhotoLabel: "Cover photo",
        panelPhotoStatus: "match_photo.jpg · Ready",
        panelPublishBtn: "Publish post",
        webLabel: "How it arrives in WhatsApp groups",
        chatGroupTitle: "Supporters & Families",
        chatTime: "19:42",
        chatDomain: "yourclub.com",
        chatLinkTitle: "2–0 home victory against North United",
        chatLinkSubtitle: "Read the full match report, photos, and upcoming fixtures.",
        chatMessage: "Check out today's match report!",
      },
    },
    benefits: {
      eyebrow: "Built for real clubs",
      title: "Every section solves something concrete for your club and families",
      subtitle:
        "Everything you currently juggle across chat messages, organized in one clear official website.",
      squads: {
        title: "The showcase your players deserve",
        description:
          "Display every sport and age division separately (players and coaching staff), with individual bio & career profiles on the Pro Plan.",
        tabs: ["First Team", "Reserves", "Coaching Staff"],
        proBadge: "Full profile in Pro",
        proFeatureNote: "Bio & career",
        viewProfile: "View profile",
        ageSuffix: "yrs",
        players: [
          {
            name: "M. Fernandez",
            firstName: "Mateo",
            lastName: "Fernandez",
            number: "01",
            position: "Goalkeeper",
            age: 26,
          },
          {
            name: "L. Benitez",
            firstName: "Lucas",
            lastName: "Benitez",
            number: "05",
            position: "Midfielder",
            age: 23,
          },
          {
            name: "T. Quiroga",
            firstName: "Tomas",
            lastName: "Quiroga",
            number: "09",
            position: "Forward",
            age: 24,
            hasProProfile: true,
          },
        ],
      },
      whatsapp: {
        title: "Instant news ready for WhatsApp",
        description:
          "Publish or schedule stories from your phone. They appear on Google automatically and share with photo and crest—no extra graphic design.",
        cardDomain: "yourclub.com",
        cardTitle: "Key 2-0 victory at home stadium",
        cardSubtitle: "Read the full match report and upcoming fixtures.",
        cardBadge: "FOOTBALL · FIRST TEAM",
        shareBtn: "Share on WhatsApp",
      },
      matches: {
        title: "Matches and scores right up front",
        description:
          "Display recent results and the next fixture the moment someone opens your site, with clear crests and kick-off times.",
        category: "First Team",
        finishedBadge: "Full time",
        upcomingBadge: "Upcoming",
        competition: "Official League · Matchday 8",
        homeTeam: "Central",
        awayTeam: "North",
        finishedDate: "Sun 3:30 PM",
        upcomingHome: "Central",
        upcomingAway: "Star FC",
        upcomingTime: "4:00 PM",
        upcomingDate: "Sun 22 · Home",
        season: "2026",
      },
      sponsors: {
        title: "Fund your website with sponsors",
        description:
          "Prominent placements across the site for local businesses backing your club. Adding just one or two sponsors pays for the site.",
        badge: "Pays for itself with 1 sponsor",
        mainLabel: "MAIN SPONSOR",
        officialLabel: "OFFICIAL SPONSORS",
        supportersLabel: "SUPPORTERS",
        mainSponsors: [
          { initials: "RB", name: "Regional Bank" },
          { initials: "AE", name: "Austral Energy" },
          { initials: "SS", name: "South Sports" },
        ],
        items: [
          "South Hardware",
          "Sports Clinic",
          "Austral Transit",
          "Central Optics",
          "Stadium Grill",
        ],
        supporters: [
          "San Martin Hardware",
          "Station Bakery",
          "Central Coffee",
          "South Bookshop",
          "Avenue Pharmacy",
        ],
      },
      foundation: {
        cards: [
          {
            id: "history",
            title: "History & board",
            body: "About us, board members, club history timeline, and all contact channels in one place.",
            tags: ["Board members", "Club timeline"],
          },
          {
            id: "members",
            title: "24/7 membership drive",
            body: "Member perks, FAQs, and a direct button connected to your club's WhatsApp to sign up new members.",
            tags: ["Perks & FAQ", "WhatsApp button"],
          },
          {
            id: "fast",
            title: "Always fast and secure",
            body: "Verified security lock, listed on Google, and stays online every matchday Sunday when supporters visit.",
            tags: ["SSL Security", "Listed on Google"],
          },
        ],
      },
    },
    pricing: {
      eyebrow: "Transparent pricing",
      title: "Choose the right plan for your club",
      subtitle:
        "Zero setup fees. Try it free before deciding.",
      currencyLabel: "Currency:",
      billingToggle: {
        monthly: "Monthly",
        annual: "Annual",
        annualBadge: "2 months free",
      },
      consultPrice: "Contact for pricing",
      periodLabels: {
        "es-AR": "por mes",
        "es-ES": "al mes",
        en: "per month",
      },
      annualPeriodLabels: {
        "es-AR": "por año",
        "es-ES": "al año",
        en: "per year",
      },
      savingsPrefix: "Pay yearly and save",
      savingsSuffix: "(2 months free)",
      hiddenPricePaymentNote:
        "Monthly or annual billing (2 months free when paying yearly).",
      basic: {
        badge: "Essential",
        name: "Base Plan",
        forWho:
          "Ideal for single-sport clubs looking to launch their first clean, official website.",
        cta: "Start with Base Plan",
      },
      club: {
        badge: "Most popular with clubs",
        name: "Club Plan",
        forWho:
          "Built for growing clubs with multiple divisions wanting a custom domain, full player profiles, and more sponsors.",
        cta: "Get Club Plan",
      },
      pro: {
        badge: "Unlimited",
        name: "Pro Plan",
        forWho:
          "For multi-sport institutions needing unlimited sports, divisions, club history, and sponsors.",
        cta: "Get Pro Plan",
      },
      rows: [
        { feature: "About us, board & contact", basic: true, club: true, pro: true },
        { feature: "Fixtures & match results", basic: true, club: true, pro: true },
        { feature: "Featured & scheduled news", basic: false, club: true, pro: true },
        { feature: "Featured squad on Homepage", basic: false, club: true, pro: true },
        { feature: "Full player bio & career profiles", basic: false, club: true, pro: true },
        { feature: "Custom domain (.com)", basic: false, club: true, pro: true },
        { feature: "News", basic: "Up to 20", club: "Up to 200", pro: "Unlimited" },
        { feature: "News categories & tags", basic: "Up to 3 cat.", club: "Up to 10 cat.", pro: "Unlimited" },
        { feature: "Sports & divisions", basic: "1 sport · 1 div.", club: "3 sports · 5 div.", pro: "Unlimited" },
        { feature: "Club history", basic: "Up to 5 milestones", club: "Up to 50 milestones", pro: "Unlimited" },
        { feature: "Sponsor placements", basic: "1 tier (up to 3)", club: "3 tiers (up to 15)", pro: "Unlimited" },
      ],
      detailsToggleLabel: "View full breakdown of each plan",
      detailsColFeature: "Included",
      detailsRows: [
        { feature: "Homepage hero slider", basic: true, club: true, pro: true },
        { feature: "WhatsApp membership drive & contact form", basic: true, club: true, pro: true },
        { feature: "Built-in news search", basic: true, club: true, pro: true },
        { feature: "Automatic social previews when sharing news on WhatsApp & socials", basic: true, club: true, pro: true },
        { feature: "Bilingual site (Spanish / English) & Light / Dark mode", basic: true, club: true, pro: true },
        { feature: "24/7 self-managed dashboard with simultaneous access", basic: true, club: true, pro: true },
        { feature: "Automatic mobile photo optimization", basic: true, club: true, pro: true },
        { feature: "SSL security (HTTPS), cloud hosting & Google indexing", basic: true, club: true, pro: true },
        { feature: "WhatsApp support level", basic: "Standard", club: "Priority", pro: "Preferential" },
        { feature: "Support hours", basic: "Mon–Fri · 10 AM–4 PM", club: "Mon–Fri · 10 AM–4 PM", pro: "Mon–Fri · 10 AM–4 PM (+ extended)" },
      ],
      delegatedService: {
        badge: "OPTIONAL ADD-ON · +100% OF YOUR PLAN FEE",
        title: "Short on time to manage the website? We run it for you.",
        description:
          "With Grex Managed Service, our team handles uploading and keeping your matches, news, squads, and sponsors up to date. Available as a 100% add-on over the monthly or annual price of your chosen plan.",
        cta: "Ask about Managed Service",
        whatsappMessage:
          "Hi! I'd like to ask about the optional Grex Club Managed Service.",
      },
      guarantees: {
        setup: "24h setup at zero cost",
        trialSuffix: "days free trial",
        support: "WhatsApp support (Mon–Fri 10 AM–4 PM)",
        billing: "Monthly or annual billing",
      },
    },
    faq: {
      eyebrow: "FAQ",
      title: "Clear answers before you start",
      items: [
        {
          q: "Do we need design or coding skills to manage the website?",
          a: "No. The dashboard is built for anyone at the club—if you can send a message or post a photo online, you can update everything in two minutes.",
        },
        {
          q: "How long does it take to get our club's website live?",
          a: "Within 24 hours we set it up and publish it at zero cost with your crest, club colors, and initial content ready to share.",
        },
        {
          q: "Short on time to upload content? Do you offer managed service?",
          a: "Yes. Beyond our easy self-managed dashboard for phone or desktop, you can add Grex Managed Service (+100% over your chosen plan fee), where our team takes care of updating matches, news, squads, and sponsors for your club.",
        },
        {
          q: "Can we use our own custom domain name?",
          a: "Yes. Starting with the Club Plan we connect your website to your own official address (such as yourclub.com) at no extra technical fee.",
        },
        {
          q: "Can we manage multiple sports and divisions (First Team, Youth, Women's, etc.)?",
          a: "Yes. The Base Plan includes 1 sport and 1 division, the Club Plan up to 3 sports and 5 divisions per sport, and the Pro Plan offers unlimited sports and divisions.",
        },
        {
          q: "How does the Sponsors section work and help pay for the site?",
          a: "Your sponsors' logos and links appear in prominent spots across the site. Signing up just one or two local businesses covers the monthly plan.",
        },
        {
          q: "How many board or press members can manage the site?",
          a: "Your club gets its admin login and multiple people can sign in simultaneously from different phones or computers without overwriting each other.",
        },
        {
          q: "What are your support hours and how does support work?",
          a: "We handle WhatsApp inquiries Monday to Friday from 10 AM to 4 PM. Support is Standard on Base Plan, Priority on Club Plan, and Preferential on Pro Plan, which also includes extended after-hours assistance when team availability permits.",
        },
        {
          q: "How does the 15-day free trial work?",
          a: "We launch your club's full site so directors and supporters can test everything for 15 days before paying the first month.",
        },
        {
          q: "Is technical support included if we have questions while uploading content?",
          a: "Yes. We assist you during initial onboarding and help with any operational questions as you use the dashboard, with all ongoing platform improvements included.",
        },
      ],
    },
    closingCta: {
      eyebrow: "READY TO START?",
      title: "Launch your club's official website.",
      subtitle:
        "Message us today and have it ready to test in 24 hours, free of charge and with no obligation.",
      metrics: [
        { value: "24h", label: "Setup", accent: true },
        { value: "100%", label: "Self-managed", accent: true },
        { value: "0", label: "Tech skills needed" },
      ],
      whatsappBtn: "Request a WhatsApp demo",
      demoBtn: "View live demo club",
      trialSuffix: "days free trial",
      directSupport: "Direct support",
    },
    footer: {
      tagline: "Your crest on the web",
      description:
        "Self-managed official websites for sports clubs and institutions.",
      rights: "All rights reserved.",
      navTitle: "Platform",
      legalTitle: "Legal",
      contactTitle: "Contact",
      panelAccess: "Client login",
    },
    whatsappMessages: {
      heroDemo: "Hi! I'd like to see a Grex Club demo for my club.",
      planBasicMonthly: "Hi! I'd like to ask about the Grex Club Base Plan (monthly billing).",
      planBasicAnnual: "Hi! I'd like to ask about the Grex Club Base Plan (annual billing with 2 months free).",
      planClubMonthly: "Hi! I'd like to ask about the Grex Club Club Plan (monthly billing).",
      planClubAnnual: "Hi! I'd like to ask about the Grex Club Club Plan (annual billing with 2 months free).",
      planProMonthly: "Hi! I'd like to ask about the Grex Club Pro Plan (monthly billing).",
      planProAnnual: "Hi! I'd like to ask about the Grex Club Pro Plan (annual billing with 2 months free).",
      emailSubject: "Grex Club inquiry",
      emailBody: "Hi, I'd like more information to activate my club's official website.",
    },
  },
};

export function getLandingCopy(locale: AppLocale): LandingCopy {
  return LANDING_COPY[locale] ?? LANDING_COPY["es-AR"];
}

export function getDefaultPlanFeaturesConfig(): {
  id: string;
  label: string;
  basico: boolean | string;
  club: boolean | string;
  pro: boolean | string;
}[] {
  return LANDING_COPY["es-AR"].pricing.rows.map((row, idx) => ({
    id: `default-feature-${idx + 1}`,
    label: row.feature,
    basico: row.basic,
    club: row.club,
    pro: row.pro,
  }));
}

export function getDefaultLandingFaqsConfig(): {
  id: string;
  question: string;
  answer: string;
  is_active: boolean;
}[] {
  return LANDING_COPY["es-AR"].faq.items.map((item, idx) => ({
    id: `default-faq-${idx + 1}`,
    question: item.q,
    answer: item.a,
    is_active: true,
  }));
}
