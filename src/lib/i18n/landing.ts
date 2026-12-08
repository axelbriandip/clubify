import type { AppLocale } from "./types";

export type LandingCopy = {
  nav: {
    features: string;
    plans: string;
    demo: string;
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
    badge: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    ctaPrimary: string;
    ctaDemo: string;
    ctaPanel: string;
    trustItems: string[];
    mockupUrlPrefix: string;
    mockupLive: string;
    mockupHeadline: string;
    mockupSubheadline: string;
    mockupNextMatch: string;
    mockupDay: string;
    mockupNews: string;
    mockupSponsors: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: { number: string; title: string; description: string }[];
  };
  features: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: { title: string; description: string }[];
  };
  demo: {
    eyebrow: string;
    title: string;
    subtitle: string;
    badge: string;
    clubHeadline: string;
    viewLive: string;
    whatsappConsult: string;
    noDemoYet: string;
    stats: {
      fixtures: string;
      squads: string;
      news: string;
    };
  };
  pricing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    trialPrefix: string;
    trialSuffix: string;
    currencyLabel: string;
    basic: {
      badge: string;
      name: string;
      description: string;
      cta: string;
      highlights: string[];
    };
    pro: {
      badge: string;
      name: string;
      description: string;
      cta: string;
      highlights: string[];
    };
    consultPrice: string;
    periodLabels: Record<"es-AR" | "es-ES" | "en", string>;
    comparisonTitle: string;
    colFeature: string;
    colBasic: string;
    colPro: string;
    rows: { feature: string; basic: string | boolean; pro: string | boolean }[];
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
    emailBtn: string;
    loginLink: string;
    loginPrefix: string;
  };
  footer: {
    tagline: string;
    rights: string;
    navTitle: string;
    contactTitle: string;
    panelAccess: string;
    whatsappContactPrefix: string;
  };
  whatsappMessages: {
    heroDemo: string;
    demoSection: string;
    planBasic: string;
    planPro: string;
    finalCta: string;
    emailSubject: string;
    emailBody: string;
  };
};

export const LANDING_COPY: Record<AppLocale, LandingCopy> = {
  "es-AR": {
    nav: {
      features: "Funcionalidades",
      plans: "Planes",
      demo: "Demo",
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
      badge: "Grex Club · Presencia digital de primera",
      titleStart: "La web oficial que tu club merece, ",
      titleAccent: "lista en minutos",
      subtitle:
        "Partidos, planteles, noticias, socios y sponsors en un sitio profesional con los colores y el escudo de tu institución. Fácil de actualizar desde el celular.",
      ctaPrimary: "Quiero mi club en Grex Club",
      ctaDemo: "Ver club demo",
      ctaPanel: "Ir al panel",
      trustItems: [
        "100% administrable desde el celular",
        "Colores y escudo propios",
        "Placas listas para WhatsApp e Instagram",
      ],
      mockupUrlPrefix: "grexclub.app/",
      mockupLive: "Sitio oficial en vivo",
      mockupHeadline: "Temporada Oficial 2026",
      mockupSubheadline: "Primera División · Agenda, plantel y novedades",
      mockupNextMatch: "Próximo partido",
      mockupDay: "DOM 16:00 HS",
      mockupNews: "Noticias + placas IG/WA",
      mockupSponsors: "Sponsors en carrusel",
    },
    howItWorks: {
      eyebrow: "Cómo funciona",
      title: "Tres pasos para profesionalizar tu club",
      subtitle:
        "No necesitás diseñadores ni programadores. En el mismo día tu institución ya tiene presencia digital oficial.",
      steps: [
        {
          number: "01",
          title: "Activamos tu club",
          description:
            "Cargamos tu escudo, colores oficiales y te damos acceso inmediato a tu propio panel autoadministrable.",
        },
        {
          number: "02",
          title: "Cargás todo desde el celu",
          description:
            "Publicás partidos, resultados, planteles, noticias, beneficios para socios y sponsors sin saber programar.",
        },
        {
          number: "03",
          title: "Difundís como un club de Primera",
          description:
            "Cada noticia genera placas listas para WhatsApp, Facebook e Instagram para llegar a toda tu comunidad.",
        },
      ],
    },
    features: {
      eyebrow: "Todo incluido",
      title: "Todo lo que necesita un club real",
      subtitle:
        "Pensado junto a dirigentes deportivos para resolver la comunicación diaria del club sin planillas ni grupos desordenados.",
      items: [
        {
          title: "Identidad 100% propia",
          description:
            "Tus colores oficiales, tres versiones de escudo (original, blanco y negro) y 7 portadas con encuadre Pan & Zoom.",
        },
        {
          title: "Agenda y Resultados",
          description:
            "Tres bloques independientes en portada para combinar próximos partidos y resultados con catálogo de rivales y categorías.",
        },
        {
          title: "Planteles y fichas PRO",
          description:
            "Jugadores y cuerpo técnico ordenados por disciplina, categoría, posición, dorsal y ficha individual con trayectoria.",
        },
        {
          title: "Noticias + placas automáticas",
          description:
            "Publicá novedades al instante o programalas. Cada nota genera su placa 1200×630 para WhatsApp/FB y 1080×1080 para Instagram.",
        },
        {
          title: "Campaña de Socios",
          description:
            "Mostrá beneficios, preguntas frecuentes y conectá el botón “Asociate” directo a tu WhatsApp, formulario o link de pago.",
        },
        {
          title: "Sponsors en carrusel",
          description:
            "Espacio destacado para tus auspiciantes con carrusel infinito. Con 3 o 4 comercios locales el club cubre el abono mensual.",
        },
        {
          title: "Panel pensado para dirigentes",
          description:
            "Diseñado para usarse desde el celular en la cancha o desde la compu, con modo claro, modo oscuro y cero tecnicismos.",
        },
      ],
    },
    demo: {
      eyebrow: "Sitio en vivo",
      title: "Mirá cómo se ve un club real en Grex Club",
      subtitle:
        "Navegá nuestro club de ejemplo con portada, partidos, planteles, noticias y socios funcionando en tiempo real.",
      badge: "Demo oficial",
      clubHeadline: "Sitio institucional completo",
      viewLive: "Explorar sitio demo",
      whatsappConsult: "Consultar por mi club",
      noDemoYet: "Solicitá un recorrido guiado por WhatsApp.",
      stats: {
        fixtures: "Agenda y resultados",
        squads: "Planteles por categoría",
        news: "Noticias + placas sociales",
      },
    },
    pricing: {
      eyebrow: "Planes transparentes",
      title: "Elegí el plan ideal para tu club",
      subtitle:
        "Sin costos ocultos ni contratos largos. Empezá hoy y escalá cuando tu institución lo necesite.",
      trialPrefix: "Incluye",
      trialSuffix: "días de prueba gratis para activar y probar el panel",
      currencyLabel: "Moneda:",
      basic: {
        badge: "Esencial",
        name: "Plan Club",
        description:
          "Todo lo necesario para ordenar la comunicación oficial de tu club desde el primer día.",
        cta: "Empezar con Plan Club",
        highlights: [
          "Sitio web público con colores y escudos propios",
          "Portada con hasta 3 slides y 3 bloques de partidos",
          "Noticias con placa automática WhatsApp/FB",
          "Campaña de socios y sponsors con carrusel",
        ],
      },
      pro: {
        badge: "Recomendado",
        name: "Plan Pro",
        description:
          "Para clubes que buscan máxima capacidad, fichas de jugadores con trayectoria y dominio propio.",
        cta: "Quiero Plan Pro",
        highlights: [
          "Noticias, disciplinas, categorías y sponsors ilimitados",
          "Ficha individual PRO de jugadores + trayectoria",
          "Placas automáticas para Instagram (1080×1080)",
          "Dominio propio personalizado (ej. tuclub.com)",
        ],
      },
      consultPrice: "Consultar valor",
      periodLabels: {
        "es-AR": "por mes",
        "es-ES": "al mes",
        en: "per month",
      },
      comparisonTitle: "Comparativa detallada de planes",
      colFeature: "Funcionalidad",
      colBasic: "Plan Club",
      colPro: "Plan Pro",
      rows: [
        { feature: "Slides de portada (Hero)", basic: "Hasta 3", pro: "Hasta 5" },
        { feature: "Noticias activas / históricas", basic: "Hasta 15", pro: "Ilimitadas" },
        { feature: "Disciplinas deportivas", basic: "1", pro: "Ilimitadas" },
        { feature: "Categorías de plantel", basic: "Hasta 3", pro: "Ilimitadas" },
        { feature: "Sponsors en carrusel", basic: "Hasta 8", pro: "Ilimitados" },
        { feature: "Botón de compartir en WhatsApp / Facebook", basic: true, pro: true },
        { feature: "Placa cuadrada automática para Instagram", basic: false, pro: true },
        { feature: "Ficha individual PRO de jugador + trayectoria", basic: false, pro: true },
        { feature: "Dominio propio personalizado", basic: false, pro: true },
      ],
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Despejá tus dudas antes de arrancar",
      items: [
        {
          q: "¿Necesito conocimientos técnicos o saber programar?",
          a: "Para nada. Si sabés mandar un mensaje o subir una foto desde el celular, podés administrar todo el sitio web de tu club en minutos.",
        },
        {
          q: "¿Puedo cargar resultados y noticias directamente desde el celular?",
          a: "Sí. Tanto el sitio público como el panel de administración están pensados primero para celular, para que actualices un partido o una noticia apenas termina.",
        },
        {
          q: "¿Puedo empezar con el Plan Club (Básico) y pasar a Pro más adelante?",
          a: "Sí, podés subir de plan en cualquier momento sin perder ni una foto, noticia ni jugador cargado. Y si alguna vez bajás de plan, tus datos históricos también se conservan.",
        },
        {
          q: "¿El Plan Pro permite usar nuestro dominio propio?",
          a: "Sí. En el Plan Club tenés tu enlace directo dentro de Grex Club y en el Plan Pro podés conectar el dominio propio de tu institución (como .com, .com.ar, .es u otro).",
        },
        {
          q: "¿Cómo se abona el servicio mensual?",
          a: "El abono es mensual (en pesos argentinos o dólares según tu país) y no tiene costos ocultos de instalación ni contratos largos.",
        },
      ],
    },
    finalCta: {
      title: "Llevá la imagen digital de tu club al nivel que merece",
      subtitle:
        "Escribinos por WhatsApp o correo y activamos tu sitio de prueba en el día.",
      whatsappBtn: "Hablar por WhatsApp",
      emailBtn: "Enviar consulta por email",
      loginPrefix: "¿Ya administrás un club?",
      loginLink: "Ingresá al panel",
    },
    footer: {
      tagline:
        "La plataforma todo en uno para que clubes deportivos tengan un sitio web profesional y fácil de administrar.",
      rights: "Todos los derechos reservados.",
      navTitle: "Navegación",
      contactTitle: "Contacto",
      panelAccess: "Acceso a dirigentes",
      whatsappContactPrefix: "WhatsApp:",
    },
    whatsappMessages: {
      heroDemo: "Hola! Quiero activar mi club en Grex Club y pedir una demo.",
      demoSection: "Hola! Vi la demo de Grex Club y quiero consultar por mi club.",
      planBasic: "Hola! Quiero consultar por el Plan Club de Grex Club.",
      planPro: "Hola! Quiero consultar por el Plan Pro de Grex Club.",
      finalCta: "Hola! Quiero información para sumar mi club a Grex Club.",
      emailSubject: "Consulta por Grex Club",
      emailBody: "Hola, quiero información para activar el sitio web de mi club.",
    },
  },
  "es-ES": {
    nav: {
      features: "Funcionalidades",
      plans: "Planes",
      demo: "Demo",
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
      badge: "Grex Club · Presencia digital de primera",
      titleStart: "La web oficial que tu club merece, ",
      titleAccent: "lista en minutos",
      subtitle:
        "Partidos, plantillas, noticias, socios y patrocinadores en una web profesional con los colores y el escudo de tu entidad. Muy fácil de actualizar desde el móvil.",
      ctaPrimary: "Quiero mi club en Grex Club",
      ctaDemo: "Ver club demo",
      ctaPanel: "Ir al panel",
      trustItems: [
        "100% gestionable desde el móvil",
        "Colores y escudo propios",
        "Diseños listos para WhatsApp e Instagram",
      ],
      mockupUrlPrefix: "grexclub.app/",
      mockupLive: "Web oficial en directo",
      mockupHeadline: "Temporada Oficial 2026",
      mockupSubheadline: "Primer Equipo · Calendario, plantilla y actualidad",
      mockupNextMatch: "Próximo partido",
      mockupDay: "DOM 16:00 H",
      mockupNews: "Noticias + gráficas IG/WA",
      mockupSponsors: "Patrocinadores en carrusel",
    },
    howItWorks: {
      eyebrow: "Cómo funciona",
      title: "Tres pasos para profesionalizar tu club",
      subtitle:
        "No necesitas diseñadores ni programadores. En el mismo día tu entidad tendrá presencia digital oficial.",
      steps: [
        {
          number: "01",
          title: "Activamos tu club",
          description:
            "Configuramos tu escudo, colores oficiales y te damos acceso inmediato a tu panel autogestionable.",
        },
        {
          number: "02",
          title: "Lo gestionas desde el móvil",
          description:
            "Publica partidos, resultados, plantillas, noticias, ventajas para socios y patrocinadores sin conocimientos técnicos.",
        },
        {
          number: "03",
          title: "Comunica como un club profesional",
          description:
            "Cada noticia genera gráficas listas para WhatsApp, Facebook e Instagram para llegar a toda tu afición.",
        },
      ],
    },
    features: {
      eyebrow: "Todo incluido",
      title: "Todo lo que necesita un club real",
      subtitle:
        "Diseñado junto a directivos deportivos para resolver la comunicación diaria del club sin hojas de cálculo ni grupos caóticos.",
      items: [
        {
          title: "Identidad 100% propia",
          description:
            "Tus colores oficiales, tres versiones de escudo (original, blanco y negro) y 7 cabeceras con encuadre Pan & Zoom.",
        },
        {
          title: "Calendario y Resultados",
          description:
            "Tres bloques independientes en portada para combinar próximos partidos y resultados con catálogo de rivales y categorías.",
        },
        {
          title: "Plantillas y fichas PRO",
          description:
            "Jugadores y cuerpo técnico ordenados por disciplina, categoría, posición, dorsal y ficha individual con trayectoria.",
        },
        {
          title: "Noticias + gráficas automáticas",
          description:
            "Publica novedades al instante o prográmalas. Cada noticia genera su imagen 1200×630 para WhatsApp/FB y 1080×1080 para Instagram.",
        },
        {
          title: "Campaña de Socios",
          description:
            "Muestra ventajas, preguntas frecuentes y conecta el botón «Hazte socio» directo a tu WhatsApp, formulario o pasarela.",
        },
        {
          title: "Patrocinadores en carrusel",
          description:
            "Espacio destacado para tus patrocinadores con carrusel continuo. Con 3 o 4 comercios locales el club amortiza la cuota.",
        },
        {
          title: "Panel pensado para directivos",
          description:
            "Pensado para usarse desde el móvil en el campo o desde el ordenador, con modo claro, modo oscuro y sin tecnicismos.",
        },
      ],
    },
    demo: {
      eyebrow: "Web en directo",
      title: "Descubre cómo se ve un club real en Grex Club",
      subtitle:
        "Explora nuestro club de ejemplo con portada, partidos, plantillas, noticias y socios funcionando en tiempo real.",
      badge: "Demo oficial",
      clubHeadline: "Web institucional completa",
      viewLive: "Explorar web demo",
      whatsappConsult: "Consultar por mi club",
      noDemoYet: "Solicita una visita guiada por WhatsApp.",
      stats: {
        fixtures: "Calendario y resultados",
        squads: "Plantillas por categoría",
        news: "Noticias + gráficas sociales",
      },
    },
    pricing: {
      eyebrow: "Planes transparentes",
      title: "Elige el plan ideal para tu club",
      subtitle:
        "Sin costes ocultos ni permanencias. Empieza hoy y escala cuando tu entidad lo necesite.",
      trialPrefix: "Incluye",
      trialSuffix: "días de prueba gratis para activar y probar el panel",
      currencyLabel: "Moneda:",
      basic: {
        badge: "Esencial",
        name: "Plan Club",
        description:
          "Todo lo imprescindible para ordenar la comunicación oficial de tu club desde el primer día.",
        cta: "Empezar con Plan Club",
        highlights: [
          "Web pública con colores y escudos propios",
          "Portada con hasta 3 diapositivas y 3 bloques de partidos",
          "Noticias con imagen automática WhatsApp/FB",
          "Campaña de socios y patrocinadores en carrusel",
        ],
      },
      pro: {
        badge: "Recomendado",
        name: "Plan Pro",
        description:
          "Para clubes que buscan máxima capacidad, fichas de jugadores con trayectoria y dominio propio.",
        cta: "Quiero Plan Pro",
        highlights: [
          "Noticias, disciplinas, categorías y patrocinadores ilimitados",
          "Ficha individual PRO de jugadores + trayectoria",
          "Imágenes automáticas para Instagram (1080×1080)",
          "Dominio propio personalizado (ej. tuclub.es)",
        ],
      },
      consultPrice: "Consultar tarifa",
      periodLabels: {
        "es-AR": "por mes",
        "es-ES": "al mes",
        en: "per month",
      },
      comparisonTitle: "Comparativa detallada de planes",
      colFeature: "Funcionalidad",
      colBasic: "Plan Club",
      colPro: "Plan Pro",
      rows: [
        { feature: "Diapositivas de portada (Hero)", basic: "Hasta 3", pro: "Hasta 5" },
        { feature: "Noticias activas / históricas", basic: "Hasta 15", pro: "Ilimitadas" },
        { feature: "Disciplinas deportivas", basic: "1", pro: "Ilimitadas" },
        { feature: "Categorías de plantilla", basic: "Hasta 3", pro: "Ilimitadas" },
        { feature: "Patrocinadores en carrusel", basic: "Hasta 8", pro: "Ilimitados" },
        { feature: "Botón de compartir en WhatsApp / Facebook", basic: true, pro: true },
        { feature: "Imagen cuadrada automática para Instagram", basic: false, pro: true },
        { feature: "Ficha individual PRO de jugador + trayectoria", basic: false, pro: true },
        { feature: "Dominio propio personalizado", basic: false, pro: true },
      ],
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Resuelve tus dudas antes de empezar",
      items: [
        {
          q: "¿Necesito conocimientos técnicos o saber programar?",
          a: "En absoluto. Si sabes enviar un mensaje o subir una foto desde el móvil, puedes gestionar toda la web de tu club en minutos.",
        },
        {
          q: "¿Puedo publicar resultados y noticias directamente desde el móvil?",
          a: "Sí. Tanto la web pública como el panel de gestión están pensados primero para móvil, para que actualices un partido o una noticia nada más terminar.",
        },
        {
          q: "¿Puedo empezar con el Plan Club (Básico) y pasar a Pro más adelante?",
          a: "Sí, puedes cambiar de plan en cualquier momento sin perder ninguna foto, noticia ni jugador cargado. Todos tus datos históricos se conservan.",
        },
        {
          q: "¿El Plan Pro permite usar nuestro dominio propio?",
          a: "Sí. En el Plan Club tienes tu enlace directo en Grex Club y en el Plan Pro puedes conectar el dominio propio de tu club (.es, .com, etc.).",
        },
        {
          q: "¿Cómo se abona el servicio mensual?",
          a: "La suscripción es mensual sin costes ocultos de alta ni contratos de permanencia.",
        },
      ],
    },
    finalCta: {
      title: "Lleva la imagen digital de tu club al nivel que merece",
      subtitle:
        "Escríbenos por WhatsApp o correo electrónico y activamos tu web de prueba hoy mismo.",
      whatsappBtn: "Hablar por WhatsApp",
      emailBtn: "Enviar consulta por email",
      loginPrefix: "¿Ya gestionas un club?",
      loginLink: "Acceder al panel",
    },
    footer: {
      tagline:
        "La plataforma todo en uno para que clubes deportivos tengan una web profesional y fácil de gestionar.",
      rights: "Todos los derechos reservados.",
      navTitle: "Navegación",
      contactTitle: "Contacto",
      panelAccess: "Acceso a directivos",
      whatsappContactPrefix: "WhatsApp:",
    },
    whatsappMessages: {
      heroDemo: "¡Hola! Quiero activar mi club en Grex Club y solicitar una demo.",
      demoSection: "¡Hola! He visto la demo de Grex Club y quiero consultar por mi club.",
      planBasic: "¡Hola! Quiero consultar por el Plan Club de Grex Club.",
      planPro: "¡Hola! Quiero consultar por el Plan Pro de Grex Club.",
      finalCta: "¡Hola! Quiero información para incorporar mi club a Grex Club.",
      emailSubject: "Consulta sobre Grex Club",
      emailBody: "Hola, quiero información para activar la web de mi club.",
    },
  },
  en: {
    nav: {
      features: "Features",
      plans: "Plans",
      demo: "Demo",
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
      badge: "Grex Club · First-division digital presence",
      titleStart: "The official website your club deserves, ",
      titleAccent: "ready in minutes",
      subtitle:
        "Fixtures, squads, news, memberships, and sponsors in a professional website tailored with your club's colors and crest. Effortless to update from your phone.",
      ctaPrimary: "Launch my club on Grex Club",
      ctaDemo: "View demo club",
      ctaPanel: "Go to dashboard",
      trustItems: [
        "100% manageable from mobile",
        "Your own colors and crest",
        "Auto-generated graphics for WhatsApp & Instagram",
      ],
      mockupUrlPrefix: "grexclub.app/",
      mockupLive: "Official live site",
      mockupHeadline: "Official Season 2026",
      mockupSubheadline: "First Team · Fixtures, squad & club news",
      mockupNextMatch: "Next match",
      mockupDay: "SUN 4:00 PM",
      mockupNews: "News + IG/WA graphics",
      mockupSponsors: "Sponsor carousel",
    },
    howItWorks: {
      eyebrow: "How it works",
      title: "Three steps to level up your club",
      subtitle:
        "No designers or developers required. Your club gets an official digital home on the very same day.",
      steps: [
        {
          number: "01",
          title: "We activate your club",
          description:
            "We set up your crest, official colors, and give you instant access to your own self-managed admin panel.",
        },
        {
          number: "02",
          title: "Update everything from your phone",
          description:
            "Publish fixtures, results, squads, news, membership perks, and sponsors without writing a single line of code.",
        },
        {
          number: "03",
          title: "Share like a top-flight club",
          description:
            "Every news post automatically generates ready-to-share graphics for WhatsApp, Facebook, and Instagram.",
        },
      ],
    },
    features: {
      eyebrow: "All-in-one",
      title: "Everything a real sports club needs",
      subtitle:
        "Built alongside club directors to streamline daily club communication without messy spreadsheets or scattered chats.",
      items: [
        {
          title: "100% custom club identity",
          description:
            "Your official palette, three crest variants (original, white, and black), and 7 section banners with Pan & Zoom framing.",
        },
        {
          title: "Fixtures & Results",
          description:
            "Three flexible homepage match slots combining upcoming fixtures and final scores with a reusable rivals & categories catalog.",
        },
        {
          title: "Squads & PRO player profiles",
          description:
            "Players and coaching staff organized by sport, category, position, jersey number, and individual profiles with career history.",
        },
        {
          title: "News + automated social graphics",
          description:
            "Publish or schedule announcements. Each story generates a 1200×630 WhatsApp/FB card and a 1080×1080 Instagram post.",
        },
        {
          title: "Membership campaigns",
          description:
            "Showcase member perks, FAQs, and link the “Join now” button directly to WhatsApp, your form, or payment link.",
        },
        {
          title: "Sponsor carousel",
          description:
            "Dedicated visibility for your sponsors in an infinite carousel. Just 3 or 4 local sponsors easily cover your monthly plan.",
        },
        {
          title: "Built for club directors",
          description:
            "Mobile-first admin experience designed for pitchside or desktop use, with light mode, dark mode, and zero technical jargon.",
        },
      ],
    },
    demo: {
      eyebrow: "Live showcase",
      title: "See how a real club looks on Grex Club",
      subtitle:
        "Explore our live demo club with homepage hero, match center, squads, news, and membership pages.",
      badge: "Official demo",
      clubHeadline: "Complete club website",
      viewLive: "Explore demo site",
      whatsappConsult: "Ask about my club",
      noDemoYet: "Request a guided walkthrough via WhatsApp.",
      stats: {
        fixtures: "Fixtures & results",
        squads: "Squads by category",
        news: "News + social cards",
      },
    },
    pricing: {
      eyebrow: "Transparent pricing",
      title: "Choose the right plan for your club",
      subtitle:
        "No hidden fees or long-term lock-ins. Start today and upgrade whenever your club grows.",
      trialPrefix: "Includes",
      trialSuffix: "days free trial to set up and test the dashboard",
      currencyLabel: "Currency:",
      basic: {
        badge: "Essential",
        name: "Club Plan",
        description:
          "Everything you need to organize your club's official communication from day one.",
        cta: "Start with Club Plan",
        highlights: [
          "Public club website with custom colors & crests",
          "Homepage with up to 3 hero slides & 3 match slots",
          "News with automated WhatsApp/FB share cards",
          "Membership campaign & sponsor carousel",
        ],
      },
      pro: {
        badge: "Recommended",
        name: "Pro Plan",
        description:
          "For clubs looking for unlimited content, PRO player profiles with career history, and a custom domain.",
        cta: "Get Pro Plan",
        highlights: [
          "Unlimited news, sports disciplines, categories & sponsors",
          "PRO individual player profiles + career history",
          "Automated Instagram square graphics (1080×1080)",
          "Custom domain support (e.g. yourclub.com)",
        ],
      },
      consultPrice: "Contact for pricing",
      periodLabels: {
        "es-AR": "por mes",
        "es-ES": "al mes",
        en: "per month",
      },
      comparisonTitle: "Detailed plan comparison",
      colFeature: "Feature",
      colBasic: "Club Plan",
      colPro: "Pro Plan",
      rows: [
        { feature: "Homepage hero slides", basic: "Up to 3", pro: "Up to 5" },
        { feature: "Active / archived news posts", basic: "Up to 15", pro: "Unlimited" },
        { feature: "Sports disciplines", basic: "1", pro: "Unlimited" },
        { feature: "Squad categories", basic: "Up to 3", pro: "Unlimited" },
        { feature: "Sponsors in carousel", basic: "Up to 8", pro: "Unlimited" },
        { feature: "WhatsApp / Facebook share button", basic: true, pro: true },
        { feature: "Automated Instagram square card", basic: false, pro: true },
        { feature: "PRO individual player profile + career history", basic: false, pro: true },
        { feature: "Custom domain", basic: false, pro: true },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      title: "Frequently asked questions",
      items: [
        {
          q: "Do I need technical skills or coding knowledge?",
          a: "Not at all. If you can send a message or upload a photo from your phone, you can manage your club's entire website in minutes.",
        },
        {
          q: "Can I post match results and news straight from my phone?",
          a: "Yes. Both the public site and the admin dashboard are mobile-first so you can publish scores or news right after full time.",
        },
        {
          q: "Can I start on the Club Plan and upgrade to Pro later?",
          a: "Yes, you can upgrade at any time without losing any photos, news, or players. Historical data is always preserved.",
        },
        {
          q: "Does the Pro Plan support our own custom domain?",
          a: "Yes. On the Club Plan you get your direct Grex Club link, and on the Pro Plan you can connect your institution's own custom domain.",
        },
        {
          q: "How does monthly billing work?",
          a: "Billing is monthly with no hidden setup fees or long-term contracts.",
        },
      ],
    },
    finalCta: {
      title: "Give your club the digital presence it deserves",
      subtitle:
        "Message us on WhatsApp or email and we will activate your trial site the same day.",
      whatsappBtn: "Chat on WhatsApp",
      emailBtn: "Send an email inquiry",
      loginPrefix: "Already managing a club?",
      loginLink: "Sign in to dashboard",
    },
    footer: {
      tagline:
        "The all-in-one platform for sports clubs to run a professional, easy-to-manage official website.",
      rights: "All rights reserved.",
      navTitle: "Navigation",
      contactTitle: "Contact",
      panelAccess: "Admin access",
      whatsappContactPrefix: "WhatsApp:",
    },
    whatsappMessages: {
      heroDemo: "Hi! I'd like to activate my club on Grex Club and request a demo.",
      demoSection: "Hi! I saw the Grex Club demo and would like to ask about my club.",
      planBasic: "Hi! I'd like to ask about the Grex Club Club Plan.",
      planPro: "Hi! I'd like to ask about the Grex Club Pro Plan.",
      finalCta: "Hi! I'd like more information to onboard my club onto Grex Club.",
      emailSubject: "Grex Club inquiry",
      emailBody: "Hi, I'd like more information to launch my club's official website.",
    },
  },
};
