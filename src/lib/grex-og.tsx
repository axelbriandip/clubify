import "server-only";
import { ImageResponse } from "next/og";
import { loadBarlowCondensedFont } from "@/lib/news-share-image";

export const GREX_OG_SIZE = {
  width: 1200,
  height: 630,
};

export const GREX_OG_ALT = "GREX:Club — Tu escudo en la web";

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
          backgroundColor: "#0D0D0D",
          color: "#FAFAFA",
          padding: "56px 72px",
          overflow: "hidden",
        }}
      >
        {/* Detalles geométricos sutiles en Bold Blue / Light Blue */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            backgroundColor: "#4260E6",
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
              "radial-gradient(circle, rgba(66,96,230,0.28) 0%, rgba(25,36,132,0) 70%)",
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
            border: "2px solid rgba(66,96,230,0.28)",
            borderRadius: 36,
            transform: "rotate(18deg)",
            display: "flex",
          }}
        />

        {/* Header: Marca GREX:Club */}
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
              backgroundColor: "rgba(25,36,132,0.38)",
              border: "1px solid rgba(66,96,230,0.45)",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 78 61"
              width={46}
              height={36}
            >
              <path
                fill="#FFFFFF"
                d="M77.11,57.37V39.78S73.54,23.51,59.66,23.51H28.8A1.79,1.79,0,0,0,27,25.29V35.61a1.79,1.79,0,0,0,1.79,1.78H57.37a2,2,0,0,1,2,2h0a2,2,0,0,1-2,2H26.56A11.13,11.13,0,0,1,17.91,30c0-9.67,9.1-10.81,9.1-10.81H75.33a1.78,1.78,0,0,0,1.78-1.78V3.23a1.78,1.78,0,0,0-1.78-1.78H26.1S0,2.63,0,30.3,25.76,59.15,25.76,59.15H75.33A1.77,1.77,0,0,0,77.11,57.37Z"
              />
            </svg>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontFamily: barlowFont ? '"Barlow Condensed"' : "sans-serif",
                fontSize: 46,
                fontWeight: 800,
                letterSpacing: "0.04em",
                lineHeight: 1,
                display: "flex",
                alignItems: "baseline",
              }}
            >
              <span style={{ color: "#FFFFFF" }}>GREX</span>
              <span style={{ color: "#6B85FF" }}>:Club</span>
            </div>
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
            <span>Tu escudo</span>
            <span style={{ color: "#6B85FF" }}>en la web</span>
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
                backgroundColor: "#4260E6",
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
