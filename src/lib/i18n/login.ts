import type { AppLocale } from "./types";

export type LoginCopy = {
  backToHome: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  bullets: string[];
  trustFooter: string;
  cardTitle: string;
  cardSubtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  showPassword: string;
  hidePassword: string;
  submitIdle: string;
  submitPending: string;
  newClubPrefix: string;
  newClubLink: string;
  switchToLight: string;
  switchToDark: string;
  errors: {
    noProfile: string;
    inactive: string;
    invalidCredentials: string;
    missingFields: string;
  };
};

export const LOGIN_COPY: Record<AppLocale, LoginCopy> = {
  "es-AR": {
    backToHome: "Volver a Grex Club",
    heroTitleStart: "El panel oficial de tu club, ",
    heroTitleAccent: "siempre a mano",
    heroSubtitle:
      "Actualizá resultados, noticias, planteles, sponsors y campaña de socios desde el celular o la computadora.",
    bullets: [
      "Carga rápida desde la cancha",
      "Placas listas para WhatsApp e Instagram",
      "Modo claro y oscuro en todo el panel",
    ],
    trustFooter: "Acceso exclusivo para dirigentes y administradores habilitados.",
    cardTitle: "Ingresar a Grex Club",
    cardSubtitle: "Accedé al panel administrativo de tu club.",
    emailLabel: "Email",
    emailPlaceholder: "tu@club.com",
    passwordLabel: "Contraseña",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    submitIdle: "Ingresar",
    submitPending: "Ingresando...",
    newClubPrefix: "¿Querés sumar tu club a Grex Club?",
    newClubLink: "Solicitá una demo",
    switchToLight: "Cambiar a modo claro",
    switchToDark: "Cambiar a modo oscuro",
    errors: {
      noProfile: "Tu usuario no tiene un perfil habilitado en Grex Club.",
      inactive:
        "Tu cuenta está desactivada. Contactá al administrador del sistema.",
      invalidCredentials: "Email o contraseña incorrectos.",
      missingFields: "Ingresá tu email y contraseña.",
    },
  },
  "es-ES": {
    backToHome: "Volver a Grex Club",
    heroTitleStart: "El panel oficial de tu club, ",
    heroTitleAccent: "siempre a mano",
    heroSubtitle:
      "Actualiza resultados, noticias, plantillas, patrocinadores y campaña de socios desde el móvil o el ordenador.",
    bullets: [
      "Gestión rápida desde el campo",
      "Gráficas listas para WhatsApp e Instagram",
      "Modo claro y oscuro en todo el panel",
    ],
    trustFooter: "Acceso exclusivo para directivos y administradores autorizados.",
    cardTitle: "Acceder a Grex Club",
    cardSubtitle: "Entra al panel de gestión de tu club.",
    emailLabel: "Correo electrónico",
    emailPlaceholder: "tu@club.com",
    passwordLabel: "Contraseña",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    submitIdle: "Acceder",
    submitPending: "Accediendo...",
    newClubPrefix: "¿Quieres incorporar tu club a Grex Club?",
    newClubLink: "Solicita una demo",
    switchToLight: "Cambiar a modo claro",
    switchToDark: "Cambiar a modo oscuro",
    errors: {
      noProfile: "Tu usuario no tiene un perfil habilitado en Grex Club.",
      inactive:
        "Tu cuenta está desactivada. Contacta con el administrador del sistema.",
      invalidCredentials: "Correo electrónico o contraseña incorrectos.",
      missingFields: "Introduce tu correo electrónico y contraseña.",
    },
  },
  en: {
    backToHome: "Back to Grex Club",
    heroTitleStart: "Your club's official dashboard, ",
    heroTitleAccent: "always at hand",
    heroSubtitle:
      "Update match scores, news, squads, sponsors, and membership campaigns from your phone or desktop.",
    bullets: [
      "Fast pitchside updates from mobile",
      "Ready-to-share WhatsApp & Instagram graphics",
      "Light and dark mode across the entire panel",
    ],
    trustFooter: "Restricted access for authorized club directors and admins.",
    cardTitle: "Sign in to Grex Club",
    cardSubtitle: "Access your club's admin dashboard.",
    emailLabel: "Email",
    emailPlaceholder: "you@club.com",
    passwordLabel: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    submitIdle: "Sign in",
    submitPending: "Signing in...",
    newClubPrefix: "Want to bring your club onto Grex Club?",
    newClubLink: "Request a demo",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    errors: {
      noProfile: "Your account does not have an active profile in Grex Club.",
      inactive: "Your account is disabled. Please contact your system administrator.",
      invalidCredentials: "Incorrect email or password.",
      missingFields: "Please enter your email and password.",
    },
  },
};
