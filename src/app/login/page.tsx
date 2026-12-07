import { Suspense } from "react";
import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, MessageCircle } from "lucide-react";
import { ClubifyLogo } from "@/components/ClubifyLogo";
import {
  buildPlatformMailtoUrl,
  buildPlatformWhatsAppUrl,
  getPlatformSettings,
} from "@/lib/platform-settings";
import { LoginForm } from "./login-form";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-landing-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-landing-sans",
});

export const metadata: Metadata = {
  title: "Ingresar — Clubify",
  description:
    "Accedé al panel autoadministrable de tu club deportivo en Clubify.",
};

const ERRORS: Record<string, string> = {
  disabled: "Tu usuario está desactivado. Contactá a Clubify.",
  no_profile: "Tu usuario no tiene un perfil asignado. Contactá a Clubify.",
};

const BULLETS = [
  "Actualizá partidos, resultados y planteles desde el celular.",
  "Publicá noticias con placas automáticas para WhatsApp e Instagram.",
  "Administrá socios, sponsors y portadas sin conocimientos técnicos.",
];

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <LoginForm next={next} initialError={error ? ERRORS[error] : undefined} />
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const settings = await getPlatformSettings();
  const helpMessage =
    "Hola! Necesito ayuda para ingresar al panel de mi club en Clubify.";
  const waHref = buildPlatformWhatsAppUrl(settings.sales_whatsapp, helpMessage);
  const mailHref = buildPlatformMailtoUrl(
    settings.sales_email,
    "Ayuda de acceso — Clubify",
    helpMessage
  );

  return (
    <main
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} font-landing-sans grid min-h-screen bg-[#F8FAFC] text-[#0B1B33] lg:grid-cols-2`}
    >
      {/* Panel izquierdo institucional (desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1B33] p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(244, 129, 31, 0.22), transparent 48%), radial-gradient(circle at 80% 85%, rgba(255, 255, 255, 0.08), transparent 45%)",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <ClubifyLogo variant="white" layout="full" className="h-9 w-auto" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="font-landing-display text-4xl leading-none font-extrabold uppercase xl:text-5xl">
            El panel de tu club,{" "}
            <span className="text-[#F4811F]">siempre a mano</span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-200">
            Ingresá con tu cuenta para gestionar el sitio oficial de tu
            institución en minutos.
          </p>
          <ul className="space-y-3 text-sm text-slate-200">
            {BULLETS.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#F4811F]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-300">
          Clubify · Sitios web autoadministrables para clubes deportivos
        </p>
      </div>

      {/* Columna derecha: Formulario */}
      <div className="flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-[#1E293B] transition-colors hover:text-[#0B1B33]"
          >
            <ArrowLeft className="size-4" />
            Volver a Clubify
          </Link>

          <Link href="/" className="lg:hidden" aria-label="Clubify">
            <ClubifyLogo variant="color" layout="full" className="h-7 w-auto" />
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[#0B1B33]">
                Ingresar al panel
              </h2>
              <p className="text-sm text-[#1E293B]">
                Ingresá con tu email y contraseña para administrar tu club.
              </p>
            </div>

            <Suspense fallback={null}>
              <LoginContent searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md text-center text-xs text-[#1E293B]/80">
          <p>¿Necesitás ayuda para ingresar o querés activar tu club?</p>
          {(waHref || mailHref) && (
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-4">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#D96E12] hover:underline"
                >
                  <MessageCircle className="size-3.5" />
                  Escribir por WhatsApp
                </a>
              )}
              {mailHref && (
                <a
                  href={mailHref}
                  className="inline-flex items-center gap-1 font-medium text-[#0B1B33] hover:underline"
                >
                  <Mail className="size-3.5" />
                  {settings.sales_email}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
