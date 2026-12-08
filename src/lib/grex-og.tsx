import "server-only";
import { ImageResponse } from "next/og";
import { loadBarlowCondensedFont } from "@/lib/news-share-image";

export const GREX_OG_SIZE = {
  width: 1200,
  height: 630,
};

export const GREX_OG_ALT = "Grex Club — Presencia digital de primera";

function resolveSiteHost(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://grexclub.vercel.app";
  try {
    return new URL(raw).host;
  } catch {
    return "grexclub.vercel.app";
  }
}

export async function renderGrexOgImage(): Promise<ImageResponse> {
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
          backgroundColor: "#09090B",
          color: "#FAFAFA",
          padding: "56px 72px",
          overflow: "hidden",
        }}
      >
        {/* Detalles geométricos sutiles en Verde Esmeralda */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            backgroundColor: "#10B981",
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
              "radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0) 70%)",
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
            border: "2px solid rgba(16,185,129,0.22)",
            borderRadius: 36,
            transform: "rotate(18deg)",
            display: "flex",
          }}
        />

        {/* Header: Marca Grex Club */}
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
              viewBox="0 0 238.55 275"
              width={43}
              height={50}
            >
              <path
                fill="#FFFFFF"
                d="M232.75,47.34,119.27,0,5.79,47.34S-38.76,222.78,119.27,275C277.31,222.78,232.75,47.34,232.75,47.34ZM119.27,244.6V133.67H31c-4.11-26.72-2-51.36.1-65.86L119.27,31V133.67h88.28q-.36,2.36-.78,4.74C197.46,190,168,225.7,119.27,244.6Z"
              />
              <path
                fill="#FFFFFF"
                d="M146.22,159.57a15.78,15.78,0,0,1,5.34-3.5,18.12,18.12,0,0,1,6.77-1.24,16.83,16.83,0,0,1,7.26,1.58,18,18,0,0,1,6,4.66l7.89-7.22a24,24,0,0,0-9.32-6.95,33.44,33.44,0,0,0-23.73-.38,26.9,26.9,0,0,0-9.1,5.68,26,26,0,0,0-6,8.65,28.85,28.85,0,0,0,0,21.81,26.35,26.35,0,0,0,6,8.65,26.62,26.62,0,0,0,9.06,5.68,31.73,31.73,0,0,0,11.32,2,31.06,31.06,0,0,0,12.49-2.41,24.24,24.24,0,0,0,9.32-7l-7.89-7.22a18.5,18.5,0,0,1-6,4.7,16.43,16.43,0,0,1-7.26,1.62,18.12,18.12,0,0,1-6.77-1.24,15.67,15.67,0,0,1-8.84-8.84,19.51,19.51,0,0,1,0-13.69A15.83,15.83,0,0,1,146.22,159.57Z"
              />
              <path
                fill="#FFFFFF"
                d="M89.31,93.43H81.62v7.68H89v7.8a19.62,19.62,0,0,1-2.45,1.1,21.19,21.19,0,0,1-7,1.2,17.87,17.87,0,0,1-6.89-1.28,16.53,16.53,0,0,1-5.42-3.54A15.23,15.23,0,0,1,63.63,101a19.09,19.09,0,0,1,0-13.59,15.25,15.25,0,0,1,3.54-5.35,16,16,0,0,1,5.46-3.51,18.77,18.77,0,0,1,6.93-1.24A18.56,18.56,0,0,1,87,78.78a19.46,19.46,0,0,1,6.33,4.56l7.76-7.24a25.08,25.08,0,0,0-9.46-6.78A32.7,32.7,0,0,0,79,67a32.55,32.55,0,0,0-11.6,2,27.29,27.29,0,0,0-9.19,5.68,26,26,0,0,0-6.07,8.67,29,29,0,0,0,0,21.85,26.27,26.27,0,0,0,15.11,14.35,32.31,32.31,0,0,0,11.53,2,39.19,39.19,0,0,0,11.3-1.69,31.42,31.42,0,0,0,10-5V93.43H89.31Z"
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
              GREX CLUB
            </span>
            <span
              style={{
                fontSize: 18,
                color: "#A1A1AA",
                marginTop: 4,
              }}
            >
              El portal oficial de tu club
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
              fontSize: 82,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Presencia digital</span>
            <span style={{ color: "#34D399" }}>de primera</span>
          </div>

          <div
            style={{
              fontSize: 27,
              lineHeight: 1.35,
              color: "#E4E4E7",
              maxWidth: 900,
              display: "flex",
            }}
          >
            Portales oficiales autoadministrables para clubes deportivos:
            partidos, planteles, noticias, socios y sponsors.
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
                backgroundColor: "#10B981",
                display: "flex",
              }}
            />
            <span>{hostLabel}</span>
          </div>

          <span
            style={{
              fontSize: 18,
              color: "#A1A1AA",
              display: "flex",
            }}
          >
            Plataforma web para clubes deportivos
          </span>
        </div>
      </div>
    ),
    {
      ...GREX_OG_SIZE,
      ...(fonts ? { fonts } : {}),
    }
  );
}
