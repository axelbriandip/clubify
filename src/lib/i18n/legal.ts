import type { AppLocale } from "./types";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LegalDocumentCopy = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  updatedLabel: string;
  updatedDate: string;
  sections: LegalSection[];
  contactTitle: string;
  contactBody: string;
};

export type LegalUiCopy = {
  backToHome: string;
  switchToLight: string;
  switchToDark: string;
  termsLink: string;
  privacyLink: string;
  panelAccess: string;
  crossLinkLabelTerms: string;
  crossLinkLabelPrivacy: string;
  whatsappLabel: string;
  emailLabel: string;
  noContactFallback: string;
  notFound: {
    badge: string;
    title: string;
    description: string;
    homeCta: string;
    loginCta: string;
  };
};

export const LEGAL_UI_COPY: Record<AppLocale, LegalUiCopy> = {
  "es-AR": {
    backToHome: "Volver al inicio",
    switchToLight: "Cambiar a modo claro",
    switchToDark: "Cambiar a modo oscuro",
    termsLink: "Términos y Condiciones",
    privacyLink: "Política de Privacidad",
    panelAccess: "Acceso al panel",
    crossLinkLabelTerms: "Leer Términos y Condiciones",
    crossLinkLabelPrivacy: "Leer Política de Privacidad",
    whatsappLabel: "WhatsApp oficial",
    emailLabel: "Correo de soporte",
    noContactFallback: "Consultá los canales de soporte desde tu panel de club.",
    notFound: {
      badge: "Error 404",
      title: "Página no encontrada",
      description:
        "La dirección que buscás no existe, fue movida o el club todavía no se encuentra disponible.",
      homeCta: "Volver al inicio",
      loginCta: "Ir al acceso",
    },
  },
  "es-ES": {
    backToHome: "Volver al inicio",
    switchToLight: "Cambiar a modo claro",
    switchToDark: "Cambiar a modo oscuro",
    termsLink: "Términos y Condiciones",
    privacyLink: "Política de Privacidad",
    panelAccess: "Acceso al panel",
    crossLinkLabelTerms: "Leer Términos y Condiciones",
    crossLinkLabelPrivacy: "Leer Política de Privacidad",
    whatsappLabel: "WhatsApp oficial",
    emailLabel: "Correo de soporte",
    noContactFallback: "Consulta los canales de soporte desde tu panel de club.",
    notFound: {
      badge: "Error 404",
      title: "Página no encontrada",
      description:
        "La dirección que buscas no existe, ha sido movida o el club todavía no está disponible.",
      homeCta: "Volver al inicio",
      loginCta: "Ir al acceso",
    },
  },
  en: {
    backToHome: "Back to home",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    termsLink: "Terms & Conditions",
    privacyLink: "Privacy Policy",
    panelAccess: "Panel access",
    crossLinkLabelTerms: "Read Terms & Conditions",
    crossLinkLabelPrivacy: "Read Privacy Policy",
    whatsappLabel: "Official WhatsApp",
    emailLabel: "Support email",
    noContactFallback: "Check support channels inside your club dashboard.",
    notFound: {
      badge: "Error 404",
      title: "Page not found",
      description:
        "The page you are looking for does not exist, was moved, or the club is not currently available.",
      homeCta: "Back to home",
      loginCta: "Go to login",
    },
  },
};

export const TERMS_COPY: Record<AppLocale, LegalDocumentCopy> = {
  "es-AR": {
    metaTitle: "Términos y Condiciones",
    metaDescription:
      "Condiciones generales de uso de Grex Club para portales oficiales de clubes deportivos.",
    eyebrow: "Documentación legal",
    title: "Términos y Condiciones",
    subtitle:
      "Reglas generales de contratación, uso y responsabilidades de la plataforma Grex Club.",
    updatedLabel: "Última actualización",
    updatedDate: "Diciembre 2026",
    sections: [
      {
        heading: "1. Objeto del servicio",
        paragraphs: [
          "Grex Club provee una plataforma SaaS autoadministrable para que clubes e instituciones deportivas gestionen y publiquen su sitio web oficial, incluyendo información institucional, partidos, planteles, noticias, campaña de socios y sponsors.",
        ],
      },
      {
        heading: "2. Planes, período de prueba (TRIAL) y pagos",
        paragraphs: [
          "El servicio se ofrece bajo los planes Plan Base, Plan Club y Plan Pro, con límites y funcionalidades diferenciadas según el plan contratado. Los clubes nuevos pueden contar con un período de prueba (TRIAL) por los días acordados al momento del alta.",
          "El abono mensual se gestiona por los canales comerciales habilitados y se registra en el panel del club. Luego de la fecha de fin del plan, el club dispone de un período de gracia de 5 días corridos antes de pasar a estado suspendido.",
        ],
      },
      {
        heading: "3. Suspensión por falta de pago",
        paragraphs: [
          "Si el abono no se regulariza finalizado el período de gracia, el club pasa a estado SUSPENDIDO: el sitio público mostrará un aviso temporal de sitio inactivo y el panel quedará restringido a la sección de Mi Plan hasta confirmar el pago.",
        ],
      },
      {
        heading: "4. Contenidos y responsabilidad del club (incluyendo menores)",
        paragraphs: [
          "Cada club cliente es el único titular y responsable de los textos, escudos, logotipos, fotografías, enlaces y datos de integrantes cargados a través de su cuenta administradora.",
          "En particular, cuando el club publique nombres, fichas deportivas o fotografías de jugadores y jugadoras pertenecientes a categorías formativas o menores de edad, declara contar con la debida autorización expresa de sus padres, madres o tutores legales.",
        ],
      },
      {
        heading: "5. Uso aceptable y prohibiciones",
        paragraphs: [
          "Está prohibido utilizar la plataforma para difundir contenido ilícito, difamatorio, discriminatorio, que infrinja derechos de propiedad intelectual de terceros o que intente comprometer la seguridad o disponibilidad del servicio.",
        ],
      },
      {
        heading: "6. Disponibilidad y soporte técnico",
        paragraphs: [
          "Grex Club realiza esfuerzos razonables para mantener la plataforma operativa y segura de forma continua, reservándose ventanas de mantenimiento programado. El equipo administrador de Grex Club puede acceder al panel del club con fines de soporte técnico o configuración inicial.",
        ],
      },
    ],
    contactTitle: "Contacto oficial",
    contactBody:
      "Para consultas comerciales, soporte o notificaciones vinculadas a estos Términos y Condiciones, podés comunicarte por los siguientes canales:",
  },
  "es-ES": {
    metaTitle: "Términos y Condiciones",
    metaDescription:
      "Condiciones generales de uso de Grex Club para portales oficiales de clubes deportivos.",
    eyebrow: "Documentación legal",
    title: "Términos y Condiciones",
    subtitle:
      "Condiciones generales de contratación, uso y responsabilidades de la plataforma Grex Club.",
    updatedLabel: "Última actualización",
    updatedDate: "Diciembre 2026",
    sections: [
      {
        heading: "1. Objeto del servicio",
        paragraphs: [
          "Grex Club ofrece una plataforma SaaS autoadministrable para que clubes y entidades deportivas gestionen y publiquen su sitio web oficial, incluyendo información institucional, partidos, plantillas, noticias, socios y patrocinadores.",
        ],
      },
      {
        heading: "2. Planes, período de prueba (TRIAL) y pagos",
        paragraphs: [
          "El servicio se presta bajo los planes Plan Base, Plan Club y Plan Pro, con límites y funcionalidades diferenciadas según la suscripción contratada. Los clubes nuevos pueden disfrutar de un período de prueba (TRIAL) conforme a las condiciones del alta.",
          "La cuota mensual se gestiona mediante los canales comerciales habilitados y se registra en el panel del club. Tras la fecha de finalización del plan, el club dispone de un período de gracia de 5 días naturales antes de pasar a estado suspendido.",
        ],
      },
      {
        heading: "3. Suspensión por impago",
        paragraphs: [
          "Si el pago no se regulariza una vez vencido el período de gracia, el club pasa a estado SUSPENDIDO: el sitio público mostrará un aviso de sitio temporalmente inactivo y el acceso al panel quedará limitado a la consulta de Mi Plan hasta regularizar la suscripción.",
        ],
      },
      {
        heading: "4. Contenidos y responsabilidad del club (incluidos menores)",
        paragraphs: [
          "Cada club cliente es el único responsable de los textos, escudos, logotipos, fotografías, enlaces y datos de integrantes publicados mediante su cuenta administradora.",
          "En particular, cuando el club publique nombres, fichas deportivas o fotografías de jugadores y jugadoras pertenecientes a categorías inferiores o menores de edad, declara disponer de la autorización expresa de sus padres o tutores legales.",
        ],
      },
      {
        heading: "5. Uso aceptable y prohibiciones",
        paragraphs: [
          "Queda prohibido utilizar la plataforma para difundir contenido ilícito, difamatorio, discriminatorio, que vulnere derechos de propiedad intelectual de terceros o que pretenda comprometer la seguridad o estabilidad del servicio.",
        ],
      },
      {
        heading: "6. Disponibilidad y soporte técnico",
        paragraphs: [
          "Grex Club aplica medidas razonables para mantener la plataforma disponible y segura, pudiendo efectuar mantenimientos programados. El equipo técnico de Grex Club puede acceder al panel del club con fines de soporte o configuración inicial.",
        ],
      },
    ],
    contactTitle: "Contacto oficial",
    contactBody:
      "Para consultas comerciales, soporte o notificaciones relacionadas con estos Términos y Condiciones, puedes contactar a través de:",
  },
  en: {
    metaTitle: "Terms & Conditions",
    metaDescription:
      "General terms of service for Grex Club official sports club websites.",
    eyebrow: "Legal documentation",
    title: "Terms & Conditions",
    subtitle:
      "General rules covering subscription, acceptable use, and responsibilities on Grex Club.",
    updatedLabel: "Last updated",
    updatedDate: "December 2026",
    sections: [
      {
        heading: "1. Scope of service",
        paragraphs: [
          "Grex Club provides a self-managed SaaS platform enabling sports clubs and institutions to build and publish their official website, including institutional pages, match results, squads, news, membership campaigns, and sponsors.",
        ],
      },
      {
        heading: "2. Plans, trial period (TRIAL), and billing",
        paragraphs: [
          "The service is offered under Base Plan, Club Plan, and Pro Plan, with feature limits matching the active subscription. New clubs may receive an introductory TRIAL period as agreed upon onboarding.",
          "Monthly subscriptions are handled through our enabled commercial channels and recorded in the club panel. Following the plan end date, a 5-day grace period applies before suspension.",
        ],
      },
      {
        heading: "3. Suspension for non-payment",
        paragraphs: [
          "If payment is not settled once the grace period expires, the club transitions to SUSPENDED status: the public website displays a temporary inactive notice and dashboard access is restricted to the My Plan section until settled.",
        ],
      },
      {
        heading: "4. Club content & responsibility (including minors)",
        paragraphs: [
          "Each customer club is solely responsible for all texts, crests, logos, photographs, links, and member records published through its administrator account.",
          "Specifically, whenever a club publishes names, sporting profiles, or photos of youth or minor athletes, the club represents and warrants that it holds express authorization from parents or legal guardians.",
        ],
      },
      {
        heading: "5. Acceptable use",
        paragraphs: [
          "Using the platform to publish unlawful, defamatory, or infringing content, or attempting to compromise service security or availability, is strictly prohibited.",
        ],
      },
      {
        heading: "6. Availability & technical support",
        paragraphs: [
          "Grex Club takes reasonable measures to keep the service available and secure, subject to scheduled maintenance windows. Authorized Grex Club support personnel may access the club panel for troubleshooting or initial setup.",
        ],
      },
    ],
    contactTitle: "Official contact",
    contactBody:
      "For commercial inquiries, technical support, or notices regarding these Terms & Conditions, please reach out via:",
  },
};

export const PRIVACY_COPY: Record<AppLocale, LegalDocumentCopy> = {
  "es-AR": {
    metaTitle: "Política de Privacidad",
    metaDescription:
      "Cómo Grex Club trata los datos de cuentas administradoras, contenidos públicos y cookies técnicas.",
    eyebrow: "Privacidad y datos",
    title: "Política de Privacidad",
    subtitle:
      "Información transparente sobre los datos que procesamos, nuestras cookies técnicas y tus derechos.",
    updatedLabel: "Última actualización",
    updatedDate: "Diciembre 2026",
    sections: [
      {
        heading: "1. Qué datos procesamos",
        paragraphs: [
          "Grex Club procesa únicamente la información necesaria para operar el servicio:",
        ],
        bullets: [
          "Datos de cuenta de administradores del club (nombre, apellido, correo electrónico y credenciales gestionadas mediante autenticación segura).",
          "Contenidos institucionales y deportivos que cada club decide publicar en su portal oficial (escudos, noticias, partidos, planteles, sponsors y vías de contacto).",
          "Registros administrativos internos de suscripción y pagos cargados por Grex Club.",
        ],
      },
      {
        heading: "2. Uso exclusivo de cookies técnicas y preferencias",
        paragraphs: [
          "La plataforma utiliza cookies y almacenamiento local estrictamente técnicos y funcionales para recordar el idioma elegido, el tema claro/oscuro y mantener la sesión iniciada en los paneles privados:",
        ],
        bullets: [
          "grex_locale y grex_currency: idioma y moneda en la plataforma Grex Club.",
          "grex_public_theme: preferencia de tema claro/oscuro en /, /login y páginas legales.",
          "grex_club_locale_<slug> y grex_club_theme:<slug>: idioma y tema elegidos por cada visitante en el sitio público de un club.",
          "grex_admin_locale y grex-admin-theme: idioma y tema del administrador en los paneles privados.",
          "Cookies de sesión de Supabase Auth para autenticar el acceso a /superadmin y /admin/club.",
        ],
      },
      {
        heading: "3. Analítica agregada opcional",
        paragraphs: [
          "De forma opcional, la plataforma pública de Grex Club (excluyendo los paneles privados de administración) puede utilizar Google Analytics 4 para medir métricas agregadas de visitas e interacción con los botones de consulta comercial, sin vender datos personales a terceros.",
        ],
      },
      {
        heading: "4. Infraestructura y proveedores",
        paragraphs: [
          "La aplicación se aloja y opera sobre infraestructura cloud de Vercel y Supabase, con cifrado en tránsito (HTTPS/TLS) y controles de acceso por rol y políticas de seguridad a nivel de fila (RLS).",
        ],
      },
      {
        heading: "5. Derechos de acceso, rectificación y eliminación",
        paragraphs: [
          "Los administradores y representantes de cada club pueden solicitar el acceso, actualización, rectificación o eliminación de sus datos de cuenta o de los contenidos alojados en la plataforma escribiendo a los canales de soporte de Grex Club.",
        ],
      },
    ],
    contactTitle: "Consultas de privacidad",
    contactBody:
      "Para ejercer tus derechos o realizar consultas sobre privacidad y tratamiento de datos, contactanos a través de:",
  },
  "es-ES": {
    metaTitle: "Política de Privacidad",
    metaDescription:
      "Cómo Grex Club trata los datos de cuentas administradoras, contenidos públicos y cookies técnicas.",
    eyebrow: "Privacidad y datos",
    title: "Política de Privacidad",
    subtitle:
      "Información transparente sobre los datos que tratamos, nuestras cookies técnicas y tus derechos.",
    updatedLabel: "Última actualización",
    updatedDate: "Diciembre 2026",
    sections: [
      {
        heading: "1. Qué datos tratamos",
        paragraphs: [
          "Grex Club trata únicamente la información necesaria para prestar el servicio:",
        ],
        bullets: [
          "Datos de cuenta de administradores del club (nombre, apellidos, correo electrónico y credenciales mediante autenticación segura).",
          "Contenidos institucionales y deportivos que cada club publica en su web oficial (escudos, noticias, partidos, plantillas, patrocinadores y contacto).",
          "Registros administrativos de suscripción y pagos gestionados por Grex Club.",
        ],
      },
      {
        heading: "2. Uso exclusivo de cookies técnicas y preferencias",
        paragraphs: [
          "La plataforma emplea cookies y almacenamiento local de carácter estrictamente técnico y funcional para recordar el idioma, el modo claro/oscuro y mantener la sesión iniciada:",
        ],
        bullets: [
          "grex_locale y grex_currency: idioma y divisa en la plataforma Grex Club.",
          "grex_public_theme: preferencia de tema claro/oscuro en /, /login y páginas legales.",
          "grex_club_locale_<slug> y grex_club_theme:<slug>: idioma y tema elegidos por cada visitante en el sitio público de un club.",
          "grex_admin_locale y grex-admin-theme: idioma y tema en los paneles privados de administración.",
          "Cookies de sesión de Supabase Auth para autenticar el acceso a /superadmin y /admin/club.",
        ],
      },
      {
        heading: "3. Analítica agregada opcional",
        paragraphs: [
          "De forma opcional, la plataforma pública de Grex Club (excluyendo los paneles privados de gestión) puede emplear Google Analytics 4 para obtener métricas agregadas de uso y conversión comercial, sin ceder ni vender datos personales a terceros.",
        ],
      },
      {
        heading: "4. Infraestructura y proveedores",
        paragraphs: [
          "El servicio opera sobre infraestructura cloud de Vercel y Supabase, aplicando cifrado en tránsito (HTTPS/TLS) y controles de acceso basados en roles y seguridad a nivel de fila (RLS).",
        ],
      },
      {
        heading: "5. Derechos de acceso, rectificación y supresión",
        paragraphs: [
          "Los administradores y representantes de cada club pueden solicitar el acceso, rectificación o supresión de sus datos de cuenta o de los contenidos alojados escribiendo a los canales de soporte de Grex Club.",
        ],
      },
    ],
    contactTitle: "Consultas sobre privacidad",
    contactBody:
      "Para ejercer tus derechos o resolver dudas sobre privacidad y tratamiento de datos, puedes escribirnos a:",
  },
  en: {
    metaTitle: "Privacy Policy",
    metaDescription:
      "How Grex Club processes admin account data, public club content, and technical cookies.",
    eyebrow: "Privacy & data",
    title: "Privacy Policy",
    subtitle:
      "Transparent overview of the data we process, technical cookies, and your rights.",
    updatedLabel: "Last updated",
    updatedDate: "December 2026",
    sections: [
      {
        heading: "1. Data we process",
        paragraphs: [
          "Grex Club processes only the information strictly required to operate the service:",
        ],
        bullets: [
          "Club administrator account details (first name, last name, email address, and securely managed authentication credentials).",
          "Institutional and sporting content published by each club on its official site (crests, news, fixtures, squads, sponsors, and contact details).",
          "Internal subscription and payment records managed by Grex Club.",
        ],
      },
      {
        heading: "2. Strictly technical & preference cookies",
        paragraphs: [
          "The platform relies on strictly technical and functional cookies/local storage to remember language selection, light/dark mode, and keep private dashboard sessions active:",
        ],
        bullets: [
          "grex_locale & grex_currency: language and currency preferences on Grex Club.",
          "grex_public_theme: light/dark theme preference on /, /login, and legal pages.",
          "grex_club_locale_<slug> & grex_club_theme:<slug>: visitor language and theme on a club's public site.",
          "grex_admin_locale & grex-admin-theme: administrator language and theme inside private dashboards.",
          "Supabase Auth session cookies to authenticate access to /superadmin and /admin/club.",
        ],
      },
      {
        heading: "3. Optional aggregated analytics",
        paragraphs: [
          "Optionally, public Grex Club marketing pages (excluding private admin dashboards) may use Google Analytics 4 to measure aggregated traffic and demo CTA interactions, without selling personal data to third parties.",
        ],
      },
      {
        heading: "4. Infrastructure & cloud providers",
        paragraphs: [
          "Grex Club runs on Vercel and Supabase cloud infrastructure, protected by HTTPS/TLS encryption in transit, role-based access control, and Row Level Security (RLS).",
        ],
      },
      {
        heading: "5. Access, correction & deletion rights",
        paragraphs: [
          "Club administrators and authorized representatives may request access to, correction of, or deletion of their account data or hosted club content by contacting Grex Club support.",
        ],
      },
    ],
    contactTitle: "Privacy inquiries",
    contactBody:
      "To exercise your rights or ask questions regarding privacy and data handling, contact us at:",
  },
};
