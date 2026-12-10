import "server-only";

import { PLAN_LABELS, STATUS_LABELS, type ClubStatus, type PlanType } from "@/lib/clubs";
import { getPlatformSettings } from "@/lib/platform-settings";
import { getSiteBaseUrlFromEnv } from "@/lib/public-helpers";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_SITE_URL = "https://grexclub.vercel.app";
const DEFAULT_FROM_EMAIL = "GREX:Club <onboarding@resend.dev>";

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

export type SendEmailResult =
  | { ok: true; id?: string }
  | { ok: false; skipped?: boolean; error: string };

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getEmailSiteUrl(requestOrigin?: string): string {
  const fromEnv = getSiteBaseUrlFromEnv();
  if (fromEnv) return fromEnv;
  if (requestOrigin) return requestOrigin.replace(/\/+$/, "");
  return DEFAULT_SITE_URL;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeWithBreaks(raw: string): string {
  return escapeHtml(raw).replace(/\r?\n/g, "<br />");
}

function getFromEmail(): string {
  const raw = process.env.RESEND_FROM_EMAIL?.trim();
  return raw || DEFAULT_FROM_EMAIL;
}

export async function resolveGrexAdminEmail(): Promise<string | null> {
  const fromEnv = process.env.GREX_ADMIN_EMAIL?.trim();
  if (fromEnv) return fromEnv;
  try {
    const settings = await getPlatformSettings();
    const fromDb = settings.sales_email?.trim();
    if (fromDb) return fromDb;
  } catch {
    // Fallback controlado
  }
  return null;
}

export async function sendEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn(
      "[email] RESEND_API_KEY no configurada. Envío omitido:",
      JSON.stringify({ to: input.to, subject: input.subject })
    );
    return {
      ok: false,
      skipped: true,
      error: "Servicio de correo no configurado (RESEND_API_KEY).",
    };
  }

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: getFromEmail(),
        to: Array.isArray(input.to) ? input.to : [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      cache: "no-store",
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: string;
    };

    if (!res.ok) {
      const msg = data.message || data.error || `HTTP ${res.status}`;
      console.error("[email] Error de Resend:", res.status, msg);
      return { ok: false, error: msg };
    }

    return { ok: true, id: data.id };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error de red";
    console.error("[email] Excepción al enviar correo:", msg);
    return { ok: false, error: msg };
  }
}

function renderGrexEmailShell({
  preheader,
  eyebrow,
  title,
  bodyHtml,
  cta,
  footerNote,
}: {
  preheader: string;
  eyebrow: string;
  title: string;
  bodyHtml: string;
  cta?: { label: string; href: string };
  footerNote?: string;
}): string {
  const safePreheader = escapeHtml(preheader);
  const safeEyebrow = escapeHtml(eyebrow);
  const safeTitle = escapeHtml(title);
  const safeFooter = escapeHtml(
    footerNote ?? "GREX:Club — Tu escudo en la web."
  );

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAFAFA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0D0D0D;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAFAFA;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E4E4E7;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#192484;padding:22px 28px;">
              <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#B8C7FF;">${safeEyebrow}</p>
              <p style="margin:6px 0 0;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">GREX:Club</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.25;font-weight:800;color:#0D0D0D;">${safeTitle}</h1>
              <div style="font-size:15px;line-height:1.6;color:#27272A;">
                ${bodyHtml}
              </div>
              ${
                cta
                  ? `<div style="margin:26px 0 8px;">
                <a href="${escapeHtml(cta.href)}" style="display:inline-block;background-color:#4260E6;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:13px 24px;border-radius:10px;">
                  ${escapeHtml(cta.label)}
                </a>
              </div>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="background-color:#F4F4F5;border-top:1px solid #E4E4E7;padding:16px 28px;font-size:12px;line-height:1.5;color:#71717A;">
              ${safeFooter}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderKeyValueRows(rows: Array<[string, string]>): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;background-color:#FAFAFA;border:1px solid #E4E4E7;border-radius:12px;">
    ${rows
      .map(
        ([k, v], idx) => `<tr>
      <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#52525B;width:38%;${idx > 0 ? "border-top:1px solid #E4E4E7;" : ""}">${escapeHtml(k)}</td>
      <td style="padding:10px 14px;font-size:13px;color:#0D0D0D;${idx > 0 ? "border-top:1px solid #E4E4E7;" : ""}">${escapeHtml(v)}</td>
    </tr>`
      )
      .join("")}
  </table>`;
}

// ---------------------------------------------------------------------------
// 1. Formulario de contacto público -> Casilla del club
// ---------------------------------------------------------------------------

export async function sendClubContactEmail(params: {
  to: string;
  clubName: string;
  senderName: string;
  senderEmail: string;
  subject: string | null;
  message: string;
}): Promise<SendEmailResult> {
  const cleanSubject = params.subject?.trim() || "Consulta desde la web";
  const mailSubject = `[${params.clubName}] Nuevo mensaje desde la web: ${cleanSubject}`;

  const bodyHtml = `
    <p style="margin:0 0 12px;">Recibiste una nueva consulta desde el formulario de contacto de <strong>${escapeHtml(params.clubName)}</strong>.</p>
    ${renderKeyValueRows([
      ["Nombre", params.senderName],
      ["Correo", params.senderEmail],
      ["Asunto", cleanSubject],
    ])}
    <div style="margin-top:16px;padding:16px;background-color:#FAFAFA;border-left:4px solid #4260E6;border-radius:8px;">
      <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#52525B;">Mensaje</p>
      <p style="margin:0;font-size:15px;line-height:1.6;color:#0D0D0D;">${escapeWithBreaks(params.message)}</p>
    </div>
    <p style="margin:16px 0 0;font-size:13px;color:#52525B;">Podés responder directamente a este correo para escribirle a ${escapeHtml(params.senderEmail)}.</p>
  `;

  const html = renderGrexEmailShell({
    preheader: `Nuevo mensaje de ${params.senderName} para ${params.clubName}`,
    eyebrow: "Contacto desde el sitio oficial",
    title: `Nuevo mensaje para ${params.clubName}`,
    bodyHtml,
    footerNote: `Enviado desde el portal oficial de ${params.clubName} en GREX:Club.`,
  });

  const text = [
    `Nuevo mensaje desde la web de ${params.clubName}`,
    ``,
    `Nombre: ${params.senderName}`,
    `Correo: ${params.senderEmail}`,
    `Asunto: ${cleanSubject}`,
    ``,
    `Mensaje:`,
    params.message,
    ``,
    `Respondé este correo para contestarle a ${params.senderEmail}.`,
  ].join("\n");

  return sendEmail({
    to: params.to,
    subject: mailSubject,
    html,
    text,
    replyTo: params.senderEmail,
  });
}

// ---------------------------------------------------------------------------
// 2. Correo 1 — Aviso interno a Grex Club al crear usuario/club
// ---------------------------------------------------------------------------

export async function sendInternalNewClubAdminEmail(params: {
  clubId: string;
  clubName: string;
  clubSlug: string;
  planType: PlanType;
  status: ClubStatus;
  planStartDate: string | null;
  planEndDate: string | null;
  adminEmail: string;
  adminFirstName: string | null;
  adminLastName: string | null;
  adminPhone: string | null;
  siteUrl?: string;
}): Promise<SendEmailResult> {
  const adminInbox = await resolveGrexAdminEmail();
  if (!adminInbox) {
    console.warn("[email] GREX_ADMIN_EMAIL no configurado; Correo 1 omitido.");
    return { ok: false, skipped: true, error: "GREX_ADMIN_EMAIL no definido." };
  }

  const baseUrl = params.siteUrl || getEmailSiteUrl();
  const superAdminUrl = `${baseUrl}/superadmin/clubes/${params.clubId}`;
  const fullName =
    [params.adminFirstName, params.adminLastName].filter(Boolean).join(" ") ||
    "Sin especificar";
  const datesLabel =
    params.planStartDate || params.planEndDate
      ? `${params.planStartDate ?? "—"} al ${params.planEndDate ?? "—"}`
      : "Sin fechas definidas";

  const bodyHtml = `
    <p style="margin:0 0 12px;">Se dio de alta un administrador para el club <strong>${escapeHtml(params.clubName)}</strong>. El usuario recibió el enlace para confirmar su correo.</p>
    ${renderKeyValueRows([
      ["Club", params.clubName],
      ["Slug", `/${params.clubSlug}`],
      ["Plan", PLAN_LABELS[params.planType]],
      ["Estado", STATUS_LABELS[params.status]],
      ["Vigencia", datesLabel],
      ["Administrador", fullName],
      ["Email", params.adminEmail],
      ["Teléfono", params.adminPhone || "—"],
    ])}
  `;

  const html = renderGrexEmailShell({
    preheader: `Nuevo alta: ${params.clubName} (${params.adminEmail})`,
    eyebrow: "Aviso interno · SuperAdmin",
    title: `Nuevo administrador creado: ${params.clubName}`,
    bodyHtml,
    cta: { label: "Ver club en SuperAdmin", href: superAdminUrl },
  });

  const text = [
    `Nuevo administrador creado en GREX:Club`,
    `Club: ${params.clubName} (/${params.clubSlug})`,
    `Plan: ${PLAN_LABELS[params.planType]} | Estado: ${STATUS_LABELS[params.status]}`,
    `Vigencia: ${datesLabel}`,
    `Administrador: ${fullName} (${params.adminEmail})`,
    `Teléfono: ${params.adminPhone || "—"}`,
    `Ver en SuperAdmin: ${superAdminUrl}`,
  ].join("\n");

  return sendEmail({
    to: adminInbox,
    subject: `[GREX:Club] Nuevo alta: ${params.clubName} (${params.adminEmail})`,
    html,
    text,
  });
}

// ---------------------------------------------------------------------------
// 3. Correo 2 — Confirmación de cuenta al usuario creado
// ---------------------------------------------------------------------------

export async function sendAdminAccountConfirmationEmail(params: {
  to: string;
  clubName: string;
  adminFirstName: string | null;
  tempPassword?: string | null;
  confirmUrl: string;
  loginUrl: string;
}): Promise<SendEmailResult> {
  const greetingName = params.adminFirstName?.trim() || "hola";
  const rows: Array<[string, string]> = [
    ["Portal del club", params.clubName],
    ["Acceso al panel", params.loginUrl],
    ["Tu email", params.to],
  ];
  if (params.tempPassword) {
    rows.push(["Contraseña temporal", params.tempPassword]);
  }

  const bodyHtml = `
    <p style="margin:0 0 12px;">¡Hola, <strong>${escapeHtml(greetingName)}</strong>! Ya preparamos el acceso administrativo de <strong>${escapeHtml(params.clubName)}</strong> en GREX:Club.</p>
    <p style="margin:0 0 12px;">Antes de ingresar por primera vez, confirmá tu dirección de correo haciendo clic en el botón de abajo:</p>
    ${renderKeyValueRows(rows)}
    <p style="margin:14px 0 0;font-size:13px;color:#52525B;">Si el botón no funciona, copiá y pegá este enlace en tu navegador:<br /><span style="word-break:break-all;color:#192484;">${escapeHtml(params.confirmUrl)}</span></p>
  `;

  const html = renderGrexEmailShell({
    preheader: `Confirmá tu cuenta para administrar ${params.clubName}`,
    eyebrow: "Activación de cuenta",
    title: `Confirmá tu cuenta en GREX:Club`,
    bodyHtml,
    cta: { label: "Confirmar mi cuenta", href: params.confirmUrl },
    footerNote: `Si no esperabas este correo de ${params.clubName}, podés ignorarlo.`,
  });

  const text = [
    `Hola ${greetingName}, ya creamos tu cuenta para administrar ${params.clubName} en GREX:Club.`,
    ``,
    `Confirmá tu cuenta ingresando a este enlace:`,
    params.confirmUrl,
    ``,
    `Datos de acceso:`,
    `Login: ${params.loginUrl}`,
    `Email: ${params.to}`,
    ...(params.tempPassword ? [`Contraseña temporal: ${params.tempPassword}`] : []),
  ].join("\n");

  return sendEmail({
    to: params.to,
    subject: `Confirmá tu cuenta de ${params.clubName} en GREX:Club`,
    html,
    text,
  });
}

// ---------------------------------------------------------------------------
// 4. Correo 3 — Aviso interno a Grex Club al confirmarse la cuenta
// ---------------------------------------------------------------------------

export async function sendInternalAccountConfirmedEmail(params: {
  clubId: string;
  clubName: string;
  adminEmail: string;
  adminName: string | null;
  confirmedAtIso: string;
  siteUrl?: string;
}): Promise<SendEmailResult> {
  const adminInbox = await resolveGrexAdminEmail();
  if (!adminInbox) {
    console.warn("[email] GREX_ADMIN_EMAIL no configurado; Correo 3 omitido.");
    return { ok: false, skipped: true, error: "GREX_ADMIN_EMAIL no definido." };
  }

  const baseUrl = params.siteUrl || getEmailSiteUrl();
  const superAdminUrl = `${baseUrl}/superadmin/clubes/${params.clubId}`;
  const formattedAr = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(params.confirmedAtIso));

  const displayAdmin = params.adminName?.trim()
    ? `${params.adminName.trim()} (${params.adminEmail})`
    : params.adminEmail;

  const bodyHtml = `
    <p style="margin:0 0 12px;">El administrador <strong>${escapeHtml(displayAdmin)}</strong> del club <strong>${escapeHtml(params.clubName)}</strong> confirmó su correo y activó su cuenta.</p>
    ${renderKeyValueRows([
      ["Club", params.clubName],
      ["Usuario", displayAdmin],
      ["Fecha y hora (AR)", `${formattedAr} hs`],
    ])}
  `;

  const html = renderGrexEmailShell({
    preheader: `${params.clubName}: cuenta confirmada por ${params.adminEmail}`,
    eyebrow: "Aviso interno · Cuenta confirmada",
    title: `Cuenta activada: ${params.clubName}`,
    bodyHtml,
    cta: { label: "Ver club en SuperAdmin", href: superAdminUrl },
  });

  const text = [
    `Cuenta confirmada en GREX:Club`,
    `Club: ${params.clubName}`,
    `Usuario: ${displayAdmin}`,
    `Fecha y hora (AR): ${formattedAr} hs`,
    `Ver en SuperAdmin: ${superAdminUrl}`,
  ].join("\n");

  return sendEmail({
    to: adminInbox,
    subject: `[GREX:Club] Cuenta confirmada: ${params.clubName} (${params.adminEmail})`,
    html,
    text,
  });
}

// ---------------------------------------------------------------------------
// 5. Correo 4 — Bienvenida y sugerencia de cambio de clave al confirmarse
// ---------------------------------------------------------------------------

export async function sendAdminWelcomeConfirmedEmail(params: {
  to: string;
  clubId: string;
  clubName: string;
  adminFirstName: string | null;
  siteUrl?: string;
}): Promise<SendEmailResult> {
  const baseUrl = params.siteUrl || getEmailSiteUrl();
  const panelUrl = `${baseUrl}/admin/club/${params.clubId}`;
  const greetingName = params.adminFirstName?.trim() || "hola";

  const bodyHtml = `
    <p style="margin:0 0 12px;">¡Bienvenido/a a <strong>GREX:Club</strong>, ${escapeHtml(greetingName)}!</p>
    <p style="margin:0 0 12px;">Tu correo quedó verificado y la cuenta de administrador de <strong>${escapeHtml(params.clubName)}</strong> ya está activa.</p>
    <div style="margin:16px 0;padding:14px 16px;background-color:#F2F5FC;border:1px solid #C7D4FA;border-radius:10px;">
      <p style="margin:0;font-size:14px;color:#192484;"><strong>Recomendación de seguridad:</strong> al entrar al panel, ingresá a la sección <strong>Mi Usuario</strong> para cambiar tu contraseña inicial por una clave personal.</p>
    </div>
    <p style="margin:0;font-size:14px;color:#52525B;">Ya podés cargar noticias, partidos, planteles, sponsors y personalizar los colores de tu club.</p>
  `;

  const html = renderGrexEmailShell({
    preheader: `Tu cuenta de ${params.clubName} ya está activa en GREX:Club`,
    eyebrow: "Cuenta verificada",
    title: `¡Tu cuenta de ${params.clubName} está lista!`,
    bodyHtml,
    cta: { label: "Ingresar al panel del club", href: panelUrl },
  });

  const text = [
    `¡Bienvenido/a a GREX:Club, ${greetingName}!`,
    ``,
    `Tu correo quedó verificado y tu cuenta para ${params.clubName} ya está activa.`,
    `Ingresá a tu panel: ${panelUrl}`,
    ``,
    `Recomendación de seguridad: entrá a "Mi Usuario" dentro del panel para cambiar tu contraseña inicial por una clave personal.`,
  ].join("\n");

  return sendEmail({
    to: params.to,
    subject: `¡Cuenta verificada! Bienvenido/a a GREX:Club (${params.clubName})`,
    html,
    text,
  });
}
