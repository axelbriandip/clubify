import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { resolvePublicNewsShareContext } from "@/lib/news-share-image";
import { truncateAtWordBoundary } from "@/lib/public-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function NewsOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string; newsSlug: string }>;
}) {
  const { slug, newsSlug } = await params;
  const ctx = await resolvePublicNewsShareContext(slug, newsSlug, 1200);

  if (ctx.status === "not_found") notFound();

  if (ctx.status === "suspended") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0f172a",
            color: "#f8fafc",
            fontFamily: "sans-serif",
            padding: "48px",
          }}
        >
          <div style={{ fontSize: 42, fontWeight: 700 }}>
            Sitio temporalmente inactivo
          </div>
          <div style={{ marginTop: 14, fontSize: 22, color: "#94a3b8" }}>
            Powered by Grex Club
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const {
    club,
    item,
    category,
    coverDataUri,
    crestDataUri,
    barlowFont,
    theme,
    accentBarColor,
  } = ctx;

  const cleanTitle = truncateAtWordBoundary(
    item.title.replace(/\*/g, "").toUpperCase(),
    95
  );
  const titleFontSize =
    cleanTitle.length > 70 ? 52 : cleanTitle.length > 46 ? 60 : 68;
  const fontFamily = barlowFont ? '"Barlow Condensed"' : "sans-serif";

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: theme.surfaceDark,
          overflow: "hidden",
          fontFamily,
        }}
      >
        {coverDataUri ? (
          <img
            src={coverDataUri}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(circle at 82% 28%, ${theme.primary} 0%, ${theme.surfaceDark} 68%)`,
            }}
          />
        )}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background: coverDataUri
              ? `linear-gradient(90deg, ${theme.surfaceDark} 0%, ${theme.surfaceDark}F2 44%, ${theme.surfaceDark}AD 68%, ${theme.surfaceDark}40 100%)`
              : `linear-gradient(90deg, ${theme.surfaceDark} 0%, ${theme.surfaceDark}CC 60%, transparent 100%)`,
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: 14,
            backgroundColor: accentBarColor,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "68%",
            height: "100%",
            padding: "52px 48px 52px 62px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {crestDataUri && (
              <img
                src={crestDataUri}
                alt=""
                style={{ width: 72, height: 72, objectFit: "contain" }}
              />
            )}
            {category?.name && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 18px",
                  borderRadius: 8,
                  backgroundColor: theme.primary,
                  color: theme.primaryFg,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  fontFamily: "sans-serif",
                }}
              >
                {category.name}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: titleFontSize,
              fontWeight: 800,
              lineHeight: 1.04,
              color: "#ffffff",
              letterSpacing: -0.5,
            }}
          >
            {cleanTitle}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 24,
              fontWeight: 600,
              color: "#e2e8f0",
              fontFamily: "sans-serif",
            }}
          >
            <span>{"\u2014"} {club.name}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: barlowFont
        ? [
            {
              name: "Barlow Condensed",
              data: barlowFont,
              style: "normal",
              weight: 800,
            },
          ]
        : undefined,
    }
  );
}
