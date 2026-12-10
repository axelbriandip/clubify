import { NextRequest, NextResponse } from "next/server";
import { isValidUuid } from "@/lib/auth-guard";
import type { ClubStatus, VisibleSections } from "@/lib/clubs";
import { sendClubContactEmail } from "@/lib/email";
import { isSectionVisible } from "@/lib/public-helpers";
import { createClient } from "@/lib/supabase/server";
import { isValidEmail } from "@/lib/validation";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MIN_FORM_FILL_MS = 2000;

const rateLimitStore = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(key: string, now: number): boolean {
  const prev = rateLimitStore.get(key) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(key, recent);
    return true;
  }
  recent.push(now);
  rateLimitStore.set(key, recent);

  if (rateLimitStore.size > 500) {
    for (const [k, list] of rateLimitStore.entries()) {
      const alive = list.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (alive.length === 0) rateLimitStore.delete(k);
      else rateLimitStore.set(k, alive);
    }
  }
  return false;
}

function hasHeaderInjection(v: string): boolean {
  return /[\r\n]/.test(v);
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Solicitud inválida." },
      { status: 400 }
    );
  }

  // Honeypot oculto: si un bot lo completa, respondemos ok sin enviar nada.
  const honeypot = typeof body.website === "string" ? body.website.trim() : "";
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const startedAt =
    typeof body.startedAt === "number" ? body.startedAt : undefined;
  const now = Date.now();
  if (startedAt && now - startedAt < MIN_FORM_FILL_MS) {
    return NextResponse.json(
      { ok: false, error: "Esperá un instante antes de enviar tu consulta." },
      { status: 400 }
    );
  }

  const clubId = typeof body.clubId === "string" ? body.clubId.trim() : "";
  if (!isValidUuid(clubId)) {
    return NextResponse.json(
      { ok: false, error: "Club inválido." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2 || name.length > 100 || hasHeaderInjection(name)) {
    return NextResponse.json(
      { ok: false, error: "Ingresá tu nombre (entre 2 y 100 caracteres)." },
      { status: 400 }
    );
  }

  if (
    !email ||
    email.length > 160 ||
    hasHeaderInjection(email) ||
    !isValidEmail(email)
  ) {
    return NextResponse.json(
      { ok: false, error: "Ingresá un correo electrónico válido." },
      { status: 400 }
    );
  }

  if (subject.length > 150 || hasHeaderInjection(subject)) {
    return NextResponse.json(
      { ok: false, error: "El asunto no puede superar los 150 caracteres." },
      { status: 400 }
    );
  }

  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      {
        ok: false,
        error: "Escribí un mensaje de entre 10 y 3000 caracteres.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(req);
  if (isRateLimited(`${ip}:${clubId}`, now)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Alcanzaste el límite de envíos. Probá nuevamente en unos minutos.",
      },
      { status: 429 }
    );
  }

  const supabase = await createClient();
  const [{ data: club }, { data: contact }] = await Promise.all([
    supabase
      .from("clubs")
      .select("id, name, short_name, status, visible_sections")
      .eq("id", clubId)
      .maybeSingle<{
        id: string;
        name: string;
        short_name: string | null;
        status: ClubStatus;
        visible_sections: VisibleSections | null;
      }>(),
    supabase
      .from("club_contact")
      .select("email")
      .eq("club_id", clubId)
      .maybeSingle<{ email: string | null }>(),
  ]);

  if (
    !club ||
    club.status === "SUSPENDIDO" ||
    !isSectionVisible(club, "contacto")
  ) {
    return NextResponse.json(
      { ok: false, error: "El formulario no está disponible para este club." },
      { status: 404 }
    );
  }

  const destinationEmail = contact?.email?.trim() ?? "";
  if (!destinationEmail || !isValidEmail(destinationEmail)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Este club todavía no tiene un correo de contacto configurado.",
      },
      { status: 400 }
    );
  }

  const sendRes = await sendClubContactEmail({
    to: destinationEmail,
    clubName: club.short_name || club.name,
    senderName: name,
    senderEmail: email,
    subject: subject || null,
    message,
  });

  if (!sendRes.ok) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "No pudimos enviar tu mensaje en este momento. Probá nuevamente más tarde.",
      },
      { status: sendRes.skipped ? 503 : 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
