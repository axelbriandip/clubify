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
      players: {
        name: string;
        number: string;
        position: string;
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
      finalBadge: string;
      homeTeam: string;
      awayTeam: string;
      nextFixture: string;
    };
    sponsors: {
      title: string;
      description: string;
      badge: string;
      items: string[];
    };
    foundation: {
      cards: {
        id: "history" | "members" | "fast";
        title: string;
        body: string;
        ctaLabel?: string;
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
    pro: {
      badge: string;
      name: string;
      forWho: string;
      cta: string;
    };
    rows: { feature: string; basic: string | boolean; pro: string | boolean }[];
    detailsToggleLabel: string;
    detailsColFeature: string;
    detailsRows: { feature: string; basic: string; pro: string }[];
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
  finalCta: {
    title: string;
    subtitle: string;
    whatsappBtn: string;
    demoBtn: string;
    loginPrefix: string;
    loginLink: string;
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
    planProMonthly: string;
    planProAnnual: string;
    finalCta: string;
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
        players: [
          { name: "M. Fernández", number: "01", position: "Arquero" },
          { name: "L. Benítez", number: "05", position: "Mediocampo" },
          { name: "T. Quiroga", number: "09", position: "Delantero", hasProProfile: true },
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
        finalBadge: "Final",
        homeTeam: "Central",
        awayTeam: "Norte",
        nextFixture: "Próximo: Dom 16:00 hs · Cancha Oficial",
      },
      sponsors: {
        title: "Financiá la web con tus sponsors",
        description:
          "Espacios destacados en todo el sitio para los comercios que apoyan al club. Con sumar uno o dos auspiciantes, la web se paga sola.",
        badge: "Se paga sola con 1 sponsor",
        items: [
          "Ferretería Sur",
          "Clínica Deportiva",
          "Transporte Austral",
          "Óptica Central",
          "Parrilla El Estadio",
        ],
      },
      foundation: {
        cards: [
          {
            id: "history",
            title: "Historia y autoridades",
            body: "Quiénes somos, comisión directiva, línea de tiempo histórica y todas las vías de contacto en un solo lugar.",
          },
          {
            id: "members",
            title: "Campaña de socios 24 hs",
            body: "Beneficios, preguntas frecuentes y botón directo conectado al WhatsApp de tu club.",
            ctaLabel: "Quiero asociarme",
          },
          {
            id: "fast",
            title: "Siempre rápida y segura",
            body: "Candado de seguridad, aparece en Google y no se cae los domingos de partido cuando entran todos los hinchas.",
          },
        ],
      },
    },
    pricing: {
      eyebrow: "Planes transparentes",
      title: "Elegí el plan ideal para tu club",
      subtitle:
        "Sin costos de instalación ni contratos largos. Probala gratis antes de decidir.",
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
        name: "Plan Club",
        forWho:
          "Ideal para clubes de 1 o 2 deportes que buscan tener su primera web oficial ordenada.",
        cta: "Empezar con Plan Club",
      },
      pro: {
        badge: "Más elegido por clubes",
        name: "Plan Pro",
        forWho:
          "Pensado para clubes con varias disciplinas que buscan dirección propia, más sponsors y fichas completas.",
        cta: "Quiero Plan Pro",
      },
      rows: [
        { feature: "Quiénes somos, autoridades y contacto", basic: true, pro: true },
        { feature: "Agenda de partidos y resultados", basic: true, pro: true },
        { feature: "Campaña de socios con WhatsApp", basic: true, pro: true },
        { feature: "Noticias destacadas y programables", basic: false, pro: true },
        { feature: "Deportes y categorías", basic: "Hasta 2 deportes", pro: "Ilimitados" },
        { feature: "Noticias e historia del club", basic: "15 notas · 5 hitos", pro: "Ilimitadas" },
        { feature: "Espacios para sponsors", basic: "Hasta 3 sponsors", pro: "Hasta 20 sponsors" },
        { feature: "Ficha completa y dirección .com.ar", basic: false, pro: true },
      ],
      detailsToggleLabel: "Ver detalle completo de cada plan",
      detailsColFeature: "Qué incluye",
      detailsRows: [
        { feature: "Deportes / disciplinas", basic: "Hasta 2 deportes", pro: "Ilimitados" },
        { feature: "Categorías por deporte", basic: "Hasta 3 por deporte", pro: "Ilimitadas" },
        { feature: "Categorías de noticias", basic: "Hasta 3 categorías", pro: "Ilimitadas" },
        { feature: "Hitos de historia del club", basic: "Hasta 5 hitos", pro: "Ilimitados" },
        { feature: "Niveles de sponsors", basic: "1 categoría (hasta 3 logos)", pro: "Hasta 5 categorías (hasta 20 logos)" },
        { feature: "Biografía y trayectoria", basic: "No incluida", pro: "Ficha completa por jugador" },
        { feature: "Idiomas y temas", basic: "Español/Inglés + Claro/Oscuro", pro: "Español/Inglés + Claro/Oscuro" },
        { feature: "Soporte y mejoras", basic: "Soporte diario por WhatsApp", pro: "Soporte diario por WhatsApp" },
      ],
      guarantees: {
        setup: "Instalación en 24 hs sin costo",
        trialSuffix: "días de prueba gratis",
        support: "Soporte diario por WhatsApp",
        billing: "Pago mensual o anual",
      },
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Despejá tus dudas antes de arrancar",
      items: [
        {
          q: "¿Hace falta saber de diseño o computación para usarla?",
          a: "No. Si sabés mandar un mensaje o subir una foto a redes, podés manejar toda la web desde el celular en dos minutos.",
        },
        {
          q: "¿Cuánto tardamos en tener la web funcionando?",
          a: "En 24 horas te la dejamos armada sin costo con tu escudo, tus colores y el primer contenido cargado.",
        },
        {
          q: "¿Podemos usar nuestra propia dirección .com.ar?",
          a: "Sí. En el Plan Pro conectamos tu web a tu propia dirección oficial, por ejemplo tuclub.com.ar.",
        },
        {
          q: "¿Cómo se paga el servicio?",
          a: "Podés abonar por transferencia de forma mensual o anual —con 2 meses de regalo pagando el año— y probar la plataforma gratis antes de decidir.",
        },
        {
          q: "¿Y si tenemos dudas o necesitamos ayuda después?",
          a: "Tenés soporte diario directo por WhatsApp y todas las mejoras futuras de la plataforma están incluidas sin costo extra.",
        },
      ],
    },
    finalCta: {
      title: "Llevá la imagen de tu club a Primera División",
      subtitle:
        "Escribinos por WhatsApp, te mostramos cómo quedaría tu club y en 24 hs la tenés lista para probar.",
      whatsappBtn: "Solicitar demo por WhatsApp",
      demoBtn: "Ver club de ejemplo en vivo",
      loginPrefix: "¿Ya administrás un club?",
      loginLink: "Ingresar al panel",
    },
    footer: {
      tagline: "Presencia digital de primera",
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
      planBasicMonthly: "Hola! Quiero consultar por el Plan Club (pago mensual) de Grex Club.",
      planBasicAnnual: "Hola! Quiero consultar por el Plan Club (pago anual con 2 meses gratis) de Grex Club.",
      planProMonthly: "Hola! Quiero consultar por el Plan Pro (pago mensual) de Grex Club.",
      planProAnnual: "Hola! Quiero consultar por el Plan Pro (pago anual con 2 meses gratis) de Grex Club.",
      finalCta: "Hola! Quiero llevar la comunicación de mi club a Grex Club.",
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
        players: [
          { name: "M. Fernández", number: "01", position: "Portero" },
          { name: "L. Benítez", number: "05", position: "Centrocampista" },
          { name: "T. Quiroga", number: "09", position: "Delantero", hasProProfile: true },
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
        finalBadge: "Final",
        homeTeam: "Central",
        awayTeam: "Norte",
        nextFixture: "Próximo: Dom 16:00 h · Campo Oficial",
      },
      sponsors: {
        title: "Financia la web con tus patrocinadores",
        description:
          "Espacios destacados en toda la web para los comercios que apoyan al club. Sumando uno o dos patrocinadores, la web se paga sola.",
        badge: "Se paga sola con 1 patrocinador",
        items: [
          "Ferretería Sur",
          "Clínica Deportiva",
          "Transporte Austral",
          "Óptica Central",
          "Asador El Estadio",
        ],
      },
      foundation: {
        cards: [
          {
            id: "history",
            title: "Historia y directiva",
            body: "Quiénes somos, junta directiva, línea de tiempo histórica y todas las vías de contacto en un solo lugar.",
          },
          {
            id: "members",
            title: "Campaña de socios 24 h",
            body: "Ventajas, preguntas frecuentes y botón directo conectado al WhatsApp de tu club.",
            ctaLabel: "Quiero hacerme socio",
          },
          {
            id: "fast",
            title: "Siempre rápida y segura",
            body: "Candado de seguridad, aparece en Google y no se cae los domingos de partido cuando entra toda la afición.",
          },
        ],
      },
    },
    pricing: {
      eyebrow: "Planes transparentes",
      title: "Elige el plan ideal para tu club",
      subtitle:
        "Sin costes de alta ni compromisos. Pruébala gratis antes de decidir.",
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
        name: "Plan Club",
        forWho:
          "Ideal para clubes de 1 o 2 deportes que buscan tener su primera web oficial ordenada.",
        cta: "Empezar con Plan Club",
      },
      pro: {
        badge: "Más elegido por clubes",
        name: "Plan Pro",
        forWho:
          "Pensado para clubes con varias disciplinas que buscan dirección propia, más patrocinadores y fichas completas.",
        cta: "Quiero Plan Pro",
      },
      rows: [
        { feature: "Quiénes somos, directiva y contacto", basic: true, pro: true },
        { feature: "Agenda de partidos y resultados", basic: true, pro: true },
        { feature: "Campaña de socios con WhatsApp", basic: true, pro: true },
        { feature: "Noticias destacadas y programables", basic: false, pro: true },
        { feature: "Deportes y categorías", basic: "Hasta 2 deportes", pro: "Ilimitados" },
        { feature: "Noticias e historia del club", basic: "15 notas · 5 hitos", pro: "Ilimitadas" },
        { feature: "Espacios para patrocinadores", basic: "Hasta 3", pro: "Hasta 20" },
        { feature: "Ficha completa y dirección .es / .com", basic: false, pro: true },
      ],
      detailsToggleLabel: "Ver detalle completo de cada plan",
      detailsColFeature: "Qué incluye",
      detailsRows: [
        { feature: "Deportes / disciplinas", basic: "Hasta 2 deportes", pro: "Ilimitados" },
        { feature: "Categorías por deporte", basic: "Hasta 3 por deporte", pro: "Ilimitadas" },
        { feature: "Categorías de noticias", basic: "Hasta 3 categorías", pro: "Ilimitadas" },
        { feature: "Hitos de historia del club", basic: "Hasta 5 hitos", pro: "Ilimitados" },
        { feature: "Niveles de patrocinadores", basic: "1 categoría (hasta 3 logos)", pro: "Hasta 5 categorías (hasta 20 logos)" },
        { feature: "Biografía y trayectoria", basic: "No incluida", pro: "Ficha completa por jugador" },
        { feature: "Idiomas y temas", basic: "Español/Inglés + Claro/Oscuro", pro: "Español/Inglés + Claro/Oscuro" },
        { feature: "Soporte y mejoras", basic: "Soporte diario por WhatsApp", pro: "Soporte diario por WhatsApp" },
      ],
      guarantees: {
        setup: "Instalación en 24 h sin coste",
        trialSuffix: "días de prueba gratis",
        support: "Soporte diario por WhatsApp",
        billing: "Pago mensual o anual",
      },
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Resuelve tus dudas antes de empezar",
      items: [
        {
          q: "¿Hace falta saber de diseño o informática para usarla?",
          a: "No. Si sabes enviar un mensaje o subir una foto a redes, puedes manejar toda la web desde el móvil en dos minutos.",
        },
        {
          q: "¿Cuánto tardamos en tener la web funcionando?",
          a: "En 24 horas te la dejamos montada sin coste con tu escudo, tus colores y el primer contenido cargado.",
        },
        {
          q: "¿Podemos usar nuestra propia dirección .es o .com?",
          a: "Sí. En el Plan Pro conectamos tu web a tu propia dirección oficial, por ejemplo tuclub.es.",
        },
        {
          q: "¿Cómo se paga el servicio?",
          a: "Puedes abonar por transferencia de forma mensual o anual —con 2 meses de regalo pagando el año— y probar la plataforma gratis antes de decidir.",
        },
        {
          q: "¿Y si tenemos dudas o necesitamos ayuda después?",
          a: "Tienes soporte diario directo por WhatsApp y todas las mejoras futuras de la plataforma están incluidas sin coste extra.",
        },
      ],
    },
    finalCta: {
      title: "Lleva la imagen de tu club a Primera División",
      subtitle:
        "Escríbenos por WhatsApp, te enseñamos cómo quedaría tu club y en 24 h la tienes lista para probar.",
      whatsappBtn: "Solicitar demo por WhatsApp",
      demoBtn: "Ver club de ejemplo en directo",
      loginPrefix: "¿Ya gestionas un club?",
      loginLink: "Acceder al panel",
    },
    footer: {
      tagline: "Presencia digital de primera",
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
      planBasicMonthly: "¡Hola! Quiero consultar por el Plan Club (pago mensual) de Grex Club.",
      planBasicAnnual: "¡Hola! Quiero consultar por el Plan Club (pago anual con 2 meses gratis) de Grex Club.",
      planProMonthly: "¡Hola! Quiero consultar por el Plan Pro (pago mensual) de Grex Club.",
      planProAnnual: "¡Hola! Quiero consultar por el Plan Pro (pago anual con 2 meses gratis) de Grex Club.",
      finalCta: "¡Hola! Quiero llevar la comunicación de mi club a Grex Club.",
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
        players: [
          { name: "M. Fernandez", number: "01", position: "Goalkeeper" },
          { name: "L. Benitez", number: "05", position: "Midfielder" },
          { name: "T. Quiroga", number: "09", position: "Forward", hasProProfile: true },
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
        finalBadge: "Full Time",
        homeTeam: "Central",
        awayTeam: "North",
        nextFixture: "Next: Sun 4:00 PM · Home Ground",
      },
      sponsors: {
        title: "Fund your website with sponsors",
        description:
          "Prominent placements across the site for local businesses backing your club. Adding just one or two sponsors pays for the site.",
        badge: "Pays for itself with 1 sponsor",
        items: [
          "South Hardware",
          "Sports Clinic",
          "Austral Transit",
          "Central Optics",
          "Stadium Grill",
        ],
      },
      foundation: {
        cards: [
          {
            id: "history",
            title: "History & board",
            body: "About us, board members, club history timeline, and all contact channels in one place.",
          },
          {
            id: "members",
            title: "24/7 membership drive",
            body: "Member perks, FAQs, and a direct button connected to your club's WhatsApp.",
            ctaLabel: "Become a member",
          },
          {
            id: "fast",
            title: "Always fast and secure",
            body: "Verified security lock, listed on Google, and stays online every matchday Sunday when supporters visit.",
          },
        ],
      },
    },
    pricing: {
      eyebrow: "Transparent pricing",
      title: "Choose the right plan for your club",
      subtitle:
        "No setup fees and no long contracts. Try it free before deciding.",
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
        name: "Club Plan",
        forWho:
          "Ideal for 1- or 2-sport clubs looking to launch their first organized official website.",
        cta: "Start with Club Plan",
      },
      pro: {
        badge: "Most popular with clubs",
        name: "Pro Plan",
        forWho:
          "Built for multi-sport clubs wanting a custom web address, more sponsors, and full player profiles.",
        cta: "Get Pro Plan",
      },
      rows: [
        { feature: "About us, board & contact", basic: true, pro: true },
        { feature: "Fixtures & match results", basic: true, pro: true },
        { feature: "24/7 WhatsApp membership drive", basic: true, pro: true },
        { feature: "Featured & scheduled news", basic: false, pro: true },
        { feature: "Sports & divisions", basic: "Up to 2 sports", pro: "Unlimited" },
        { feature: "News & club history", basic: "15 posts · 5 milestones", pro: "Unlimited" },
        { feature: "Sponsor placements", basic: "Up to 3 sponsors", pro: "Up to 20 sponsors" },
        { feature: "Full player profiles & .com domain", basic: false, pro: true },
      ],
      detailsToggleLabel: "View full breakdown of each plan",
      detailsColFeature: "Included",
      detailsRows: [
        { feature: "Sports / disciplines", basic: "Up to 2 sports", pro: "Unlimited" },
        { feature: "Divisions per sport", basic: "Up to 3 per sport", pro: "Unlimited" },
        { feature: "News categories", basic: "Up to 3 categories", pro: "Unlimited" },
        { feature: "Club history milestones", basic: "Up to 5 milestones", pro: "Unlimited" },
        { feature: "Sponsor tiers", basic: "1 tier (up to 3 logos)", pro: "Up to 5 tiers (up to 20 logos)" },
        { feature: "Bio & career profile", basic: "Not included", pro: "Full profile per player" },
        { feature: "Languages & themes", basic: "Spanish/English + Light/Dark", pro: "Spanish/English + Light/Dark" },
        { feature: "Support & updates", basic: "Daily WhatsApp support", pro: "Daily WhatsApp support" },
      ],
      guarantees: {
        setup: "24h setup at zero cost",
        trialSuffix: "days free trial",
        support: "Daily WhatsApp support",
        billing: "Monthly or annual billing",
      },
    },
    faq: {
      eyebrow: "FAQ",
      title: "Clear answers before you start",
      items: [
        {
          q: "Do we need design or computer skills to run it?",
          a: "No. If you can send a message or post a photo on social media, you can manage the whole website from your phone in two minutes.",
        },
        {
          q: "How long does it take to get our website live?",
          a: "Within 24 hours we set it up at zero cost with your crest, colors, and initial content loaded.",
        },
        {
          q: "Can we use our own custom domain name?",
          a: "Yes. On the Pro Plan we connect your website to your own official address, such as yourclub.com.",
        },
        {
          q: "How does billing work?",
          a: "You can pay via bank transfer monthly or annually—getting 2 months free when paying yearly—and try the platform free before deciding.",
        },
        {
          q: "What if we have questions or need help later?",
          a: "You get direct daily support via WhatsApp, and all future platform improvements are included at no extra charge.",
        },
      ],
    },
    finalCta: {
      title: "Take your club's image to the First Division",
      subtitle:
        "Message us on WhatsApp, we will show you how your club would look, and within 24h it is ready to test.",
      whatsappBtn: "Request a WhatsApp demo",
      demoBtn: "View live demo club",
      loginPrefix: "Already managing a club?",
      loginLink: "Sign in to dashboard",
    },
    footer: {
      tagline: "First-division digital presence",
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
      planBasicMonthly: "Hi! I'd like to ask about the Grex Club Club Plan (monthly billing).",
      planBasicAnnual: "Hi! I'd like to ask about the Grex Club Club Plan (annual billing with 2 months free).",
      planProMonthly: "Hi! I'd like to ask about the Grex Club Pro Plan (monthly billing).",
      planProAnnual: "Hi! I'd like to ask about the Grex Club Pro Plan (annual billing with 2 months free).",
      finalCta: "Hi! I'd like to bring my club's communication onto Grex Club.",
      emailSubject: "Grex Club inquiry",
      emailBody: "Hi, I'd like more information to activate my club's official website.",
    },
  },
};

export function getLandingCopy(locale: AppLocale): LandingCopy {
  return LANDING_COPY[locale] ?? LANDING_COPY["es-AR"];
}
