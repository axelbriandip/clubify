import { ImageResponse } from "next/og";
import { resolvePublicNewsShareContext } from "@/lib/news-share-image";
import { buildNewsExcerpt, truncateAtWordBoundary } from "@/lib/public-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string; newsSlug: string }> }
) {
  const { slug, newsSlug } = await params;
  const rawFoto = new URL(req.url).searchParams.get("foto");
  const parsedFoto = rawFoto && /^\d+$/.test(rawFoto) ? Number(rawFoto) : null;
  const ctx = await resolvePublicNewsShareContext(slug, newsSlug, 1080, parsedFoto);

  if (ctx.status !== "ok") {
    return new Response("Not found", { status: 404 });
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
    100
  );
  const titleFontSize =
    cleanTitle.length > 74 ? 58 : cleanTitle.length > 48 ? 66 : 74;

  const excerpt = buildNewsExcerpt(item.summary, item.subtitle, item.content, 110);
  const fontFamily = barlowFont ? '"Barlow Condensed"' : "sans-serif";

  const imageRes = new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: theme.surfaceDark,
          overflow: "hidden",
          fontFamily,
        }}
      >
        {/* Foto de portada a sangre */}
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
              background: `radial-gradient(circle at 75% 24%, ${theme.primary} 0%, ${theme.surfaceDark} 72%)`,
            }}
          />
        )}

        {/* Degradado fuerte de abajo hacia arriba + leve lateral teñido */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: coverDataUri
              ? `linear-gradient(180deg, ${theme.surfaceDark}66 0%, ${theme.surfaceDark}4D 35%, ${theme.surfaceDark}EB 72%, ${theme.surfaceDark} 100%)`
              : `linear-gradient(180deg, ${theme.surfaceDark}40 0%, ${theme.surfaceDark} 100%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, ${theme.surfaceDark}75 0%, transparent 65%)`,
          }}
        />

        {/* Franja superior de acento (14px) */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 14,
            backgroundColor: accentBarColor,
          }}
        />

        {/* Arriba: Escudo + Categoría */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "62px 64px 0 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {crestDataUri && (
              <img
                src={crestDataUri}
                alt=""
                style={{ width: 88, height: 88, objectFit: "contain" }}
              />
            )}
            {category?.name && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 22px",
                  borderRadius: 10,
                  backgroundColor: theme.primary,
                  color: theme.primaryFg,
                  fontSize: 24,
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
        </div>

        {/* Zona inferior: Titular, bajada breve y firma */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            gap: 22,
            padding: "0 64px 68px 64px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: titleFontSize,
              fontWeight: 800,
              lineHeight: 1.02,
              color: "#ffffff",
              letterSpacing: -0.5,
            }}
          >
            {cleanTitle}
          </div>

          {excerpt && (
            <div
              style={{
                display: "flex",
                fontSize: 28,
                lineHeight: 1.35,
                color: "#e2e8f0",
                fontFamily: "sans-serif",
              }}
            >
              {excerpt}
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 18,
              borderTop: "2px solid rgba(255,255,255,0.18)",
              fontSize: 26,
              fontWeight: 700,
              color: "#f8fafc",
              fontFamily: "sans-serif",
            }}
          >
            <span>{"\u2014"} {club.name}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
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

  const reqUrl = new URL(req.url);
  const isDownload = reqUrl.searchParams.get("download") === "1";
  const safeSlug =
    newsSlug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "noticia";

  const headers = new Headers(imageRes.headers);
  headers.set("Content-Type", "image/png");
  headers.set(
    "Cache-Control",
    "public, max-age=300, stale-while-revalidate=600"
  );
  headers.set(
    "Content-Disposition",
    `${isDownload ? "attachment" : "inline"}; filename="${safeSlug}-instagram.png"`
  );

  return new Response(imageRes.body, {
    status: 200,
    headers,
  });
}
