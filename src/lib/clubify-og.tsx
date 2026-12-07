import "server-only";
import { ImageResponse } from "next/og";
import { loadBarlowCondensedFont } from "@/lib/news-share-image";

export const CLUBIFY_OG_SIZE = {
  width: 1200,
  height: 630,
};

export const CLUBIFY_OG_ALT =
  "Clubify — La web oficial de tu club, lista para jugar";

function resolveSiteHost(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://somosclubify.vercel.app";
  try {
    return new URL(raw).host;
  } catch {
    return "somosclubify.vercel.app";
  }
}

export async function renderClubifyOgImage(): Promise<ImageResponse> {
  const barlowFont = await loadBarlowCondensedFont();
  const hostLabel = resolveSiteHost();

  const fonts = barlowFont
    ? [
        {
          name: "Barlow Condensed",
          data: barlowFont,
          style: "normal" as const,
          weight: 800 as const,
        },
      ]
    : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B1B33",
          color: "#FFFFFF",
          padding: "56px 72px",
          overflow: "hidden",
        }}
      >
        {/* Detalles geométricos sutiles en Naranja Fueguino */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            backgroundColor: "#F4811F",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -110,
            top: -110,
            width: 440,
            height: 440,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(244,129,31,0.22) 0%, rgba(244,129,31,0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 54,
            bottom: -40,
            width: 240,
            height: 240,
            border: "2px solid rgba(244,129,31,0.18)",
            borderRadius: 36,
            transform: "rotate(18deg)",
            display: "flex",
          }}
        />

        {/* Header: Marca Clubify */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 74,
              height: 74,
              borderRadius: 18,
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 268.41 275"
              width={48}
              height={49}
            >
              <path
                fill="#FFFFFF"
                d="M212.32,96.49v51.56l0,.59c.21,3.18,3.87,77.37-98.72,110.78C11,226,14.69,151.82,14.89,148.74l0-.59V45c49.57-1.72,83.4-18,98.69-27.16,14.24,8.54,44.61,23.25,88.81,26.6l14.2-14.2C150.44,29,113.63,0,113.63,0S75.23,30.27,6.33,30.27q-3.09,0-6.25-.09V147.56S-7.11,238.11,113.63,275c120.73-36.89,113.54-127.44,113.54-127.44V81.63Z"
              />
              <path
                fill="#FFFFFF"
                d="M166.74,144.84V146l.09,1.17c0,.08.11,9.56-5.47,21-8.15,16.69-24.18,29.53-47.72,38.25C62.05,187.27,60.36,152.77,60.45,147l.07-.4V87.39a169.85,169.85,0,0,0,53.11-15.71,168.11,168.11,0,0,0,46.8,14.74l27.25-27.25c-47.57-1.2-74.05-22-74.05-22s-28,22.08-78.27,22.08q-2.25,0-4.56-.06v85.62s-5.24,66,82.83,93c88.06-26.91,82.82-93,82.82-93V112.35l-29.71,29.71Z"
              />
              <polygon
                fill="#F4811F"
                points="227.17 30.18 212.31 45.04 196.45 60.9 166.74 90.62 113.47 143.88 77.01 107.42 76.93 148.28 113.47 184.82 166.74 131.56 196.45 101.84 212.31 85.98 227.17 71.12 268.41 29.89 227.17 30.18"
              />
            </svg>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: barlowFont ? '"Barlow Condensed"' : "sans-serif",
                fontSize: 46,
                fontWeight: 800,
                letterSpacing: "0.04em",
                lineHeight: 1,
                color: "#FFFFFF",
              }}
            >
              CLUBIFY
            </span>
            <span
              style={{
                fontSize: 18,
                color: "#CBD5E1",
                marginTop: 4,
              }}
            >
              El portal de tu club
            </span>
          </div>
        </div>

        {/* Zona central segura */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 960,
            position: "relative",
          }}
        >
          <div
            style={{
              fontFamily: barlowFont ? '"Barlow Condensed"' : "sans-serif",
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>La web oficial de tu club,</span>
            <span style={{ color: "#F4811F" }}>lista para jugar</span>
          </div>

          <div
            style={{
              fontSize: 28,
              lineHeight: 1.35,
              color: "#E2E8F0",
              maxWidth: 880,
              display: "flex",
            }}
          >
            Partidos, planteles, noticias, socios y sponsors. Autoadministrable
            desde el celular.
          </div>
        </div>

        {/* Pie discreto */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 9999,
              padding: "10px 20px",
              fontSize: 20,
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 9999,
                backgroundColor: "#F4811F",
                display: "flex",
              }}
            />
            <span>{hostLabel}</span>
          </div>

          <span
            style={{
              fontSize: 18,
              color: "#94A3B8",
              display: "flex",
            }}
          >
            Plataforma web para clubes deportivos
          </span>
        </div>
      </div>
    ),
    {
      ...CLUBIFY_OG_SIZE,
      ...(fonts ? { fonts } : {}),
    }
  );
}
