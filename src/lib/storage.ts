import type { AppLocale } from "@/lib/i18n/types";

export const CLUB_ASSETS_BUCKET = "club-assets";
export const MAX_ASSET_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (límite real del bucket)
export const MAX_RAW_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB (límite previo a compresión)
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type ImageValidationCode =
  | "invalid_mime"
  | "raw_too_large"
  | "final_too_large";

const VALIDATION_MESSAGES: Record<
  AppLocale,
  Record<ImageValidationCode, string>
> = {
  "es-AR": {
    invalid_mime: "Formato no permitido. Usá imágenes PNG, JPG o WEBP.",
    raw_too_large: "La imagen original supera el máximo permitido de 15 MB.",
    final_too_large:
      "Incluso optimizada, la imagen supera el máximo de 5 MB del servidor.",
  },
  "es-ES": {
    invalid_mime: "Formato no permitido. Usa imágenes PNG, JPG o WEBP.",
    raw_too_large: "La imagen original supera el máximo permitido de 15 MB.",
    final_too_large:
      "Incluso optimizada, la imagen supera el máximo de 5 MB del servidor.",
  },
  en: {
    invalid_mime: "Unsupported format. Please use PNG, JPG, or WEBP images.",
    raw_too_large: "The original image exceeds the 15 MB maximum limit.",
    final_too_large:
      "Even after optimization, the image exceeds the 5 MB server limit.",
  },
};

export type AssetModule =
  | "logos"
  | "banners"
  | "hero"
  | "matches"
  | "rivals"
  | "authorities"
  | "history"
  | "squad"
  | "squad-career"
  | "news"
  | "sponsors";

const EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/**
 * Sanitiza un nombre de archivo (sin acentos, minúsculas, guiones) y arma
 * `{clubId}/{module}/{uuid}-{nombre}.{ext}`, compatible con `storage_path_club_id`.
 */
export function buildAssetPath(
  clubId: string,
  module: AssetModule,
  fileName: string,
  mimeType: string
): string {
  const dot = fileName.lastIndexOf(".");
  const baseRaw = dot > 0 ? fileName.slice(0, dot) : fileName;
  const sanitized =
    baseRaw
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "imagen";

  const extFromName =
    dot > 0 ? fileName.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const ext = EXT_BY_MIME[mimeType] ?? (extFromName || "png");
  const uid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return `${clubId}/${module}/${uid}-${sanitized}.${ext}`;
}

export function getImageValidationMessage(
  code: ImageValidationCode,
  locale: AppLocale = "es-AR"
): string {
  return VALIDATION_MESSAGES[locale]?.[code] ?? VALIDATION_MESSAGES["es-AR"][code];
}

export function validateRawImageInput(file: File): ImageValidationCode | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return "invalid_mime";
  }
  if (file.size > MAX_RAW_IMAGE_SIZE_BYTES) {
    return "raw_too_large";
  }
  return null;
}

export function validateFinalAssetSize(file: File): ImageValidationCode | null {
  if (file.size > MAX_ASSET_SIZE_BYTES) {
    return "final_too_large";
  }
  return null;
}

export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return VALIDATION_MESSAGES["es-AR"].invalid_mime;
  }
  if (file.size > MAX_ASSET_SIZE_BYTES) {
    return "La imagen supera el máximo permitido de 5 MB.";
  }
  return null;
}

const PUBLIC_OBJECT_MARKER = `/object/public/${CLUB_ASSETS_BUCKET}/`;

/**
 * Extrae el path relativo dentro del bucket `club-assets` verificando
 * estrictamente que pertenezca al club y módulo indicados.
 */
export function extractManagedAssetPath(
  url: string | null | undefined,
  clubId: string,
  module: AssetModule
): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const idx = parsed.pathname.indexOf(PUBLIC_OBJECT_MARKER);
    if (idx === -1) return null;
    const rawPath = decodeURIComponent(
      parsed.pathname.slice(idx + PUBLIC_OBJECT_MARKER.length)
    );
    if (rawPath.includes("..")) return null;
    const expectedPrefix = `${clubId}/${module}/`;
    if (!rawPath.startsWith(expectedPrefix)) return null;
    const rest = rawPath.slice(expectedPrefix.length);
    if (!rest) return null;
    return rawPath;
  } catch {
    return null;
  }
}

type StorageBucketClient = {
  storage: {
    from: (bucket: string) => {
      remove: (paths: string[]) => Promise<{ error: unknown }>;
    };
  };
};

/** Borrado best-effort de archivos de un módulo específico del club. */
export async function removeManagedAssets(
  supabase: StorageBucketClient,
  urls: (string | null | undefined)[],
  clubId: string,
  module: AssetModule
): Promise<void> {
  const paths = Array.from(
    new Set(
      urls
        .map((u) => extractManagedAssetPath(u, clubId, module))
        .filter((p): p is string => Boolean(p))
    )
  );
  if (paths.length === 0) return;
  try {
    const { error } = await supabase.storage
      .from(CLUB_ASSETS_BUCKET)
      .remove(paths);
    if (error) {
      console.error(`[storage] error al borrar en ${module}:`, error);
    }
  } catch (err) {
    console.error(`[storage] excepción al borrar en ${module}:`, err);
  }
}
