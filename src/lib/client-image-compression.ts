"use client";

import { MAX_ASSET_SIZE_BYTES } from "@/lib/storage";

export type CompressionResult = {
  file: File;
  wasCompressed: boolean;
  originalSize: number;
  finalSize: number;
};

type OutputMime = "image/jpeg" | "image/png";

type CompressionProfile =
  | {
      maxDimension: number;
      mode: "jpeg";
      quality: number;
    }
  | {
      maxDimension: number;
      mode: "portrait";
      quality: number;
    }
  | {
      maxDimension: number;
      mode: "logo";
      quality: number;
    }
  | {
      maxDimension: number;
      mode: "fallback";
      quality: number;
    };

function resolveProfile(module: string): CompressionProfile {
  switch (module) {
    case "hero":
    case "banners":
      return { maxDimension: 1920, mode: "jpeg", quality: 0.82 };
    case "news":
    case "history":
      return { maxDimension: 1600, mode: "jpeg", quality: 0.82 };
    case "squad":
    case "authorities":
      return { maxDimension: 800, mode: "portrait", quality: 0.82 };
    case "logos":
    case "sponsors":
      return { maxDimension: 800, mode: "logo", quality: 0.85 };
    case "rivals":
    case "matches":
    case "squad-career":
      return { maxDimension: 600, mode: "logo", quality: 0.85 };
    default:
      return { maxDimension: 1600, mode: "fallback", quality: 0.82 };
  }
}

function replaceFileExtension(fileName: string, targetMime: OutputMime): string {
  const ext = targetMime === "image/png" ? "png" : "jpg";
  const dot = fileName.lastIndexOf(".");
  const base = dot > 0 ? fileName.slice(0, dot) : fileName;
  return `${base || "imagen"}.${ext}`;
}

function hasRealTransparency(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): boolean {
  try {
    const { data } = ctx.getImageData(0, 0, width, height);
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) return true;
    }
  } catch {
    return false;
  }
  return false;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: OutputMime,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob),
      mime,
      mime === "image/jpeg" ? quality : undefined
    );
  });
}

type DecodedSource = {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
};

async function decodeImageSource(file: File): Promise<DecodedSource> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Continuar con fallback HTMLImageElement
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = objectUrl;
    });

    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function compressImageForUpload(
  file: File,
  module: string
): Promise<CompressionResult> {
  const originalSize = file.size;

  if (typeof window === "undefined" || typeof document === "undefined") {
    return { file, wasCompressed: false, originalSize, finalSize: originalSize };
  }

  let source: DecodedSource | null = null;
  try {
    source = await decodeImageSource(file);
    if (!source.width || !source.height) {
      return { file, wasCompressed: false, originalSize, finalSize: originalSize };
    }

    const profile = resolveProfile(module);
    const maxSide = Math.max(source.width, source.height);
    const scale = maxSide > profile.maxDimension ? profile.maxDimension / maxSide : 1;
    const targetWidth = Math.max(1, Math.round(source.width * scale));
    const targetHeight = Math.max(1, Math.round(source.height * scale));
    const wasResized = scale < 1;

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file, wasCompressed: false, originalSize, finalSize: originalSize };
    }

    let targetMime: OutputMime = "image/jpeg";

    if (profile.mode === "jpeg") {
      targetMime = "image/jpeg";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      source.draw(ctx, targetWidth, targetHeight);
    } else if (profile.mode === "logo") {
      targetMime =
        file.type === "image/png" || file.type === "image/webp"
          ? "image/png"
          : "image/jpeg";
      if (targetMime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }
      source.draw(ctx, targetWidth, targetHeight);
    } else if (profile.mode === "portrait") {
      source.draw(ctx, targetWidth, targetHeight);
      const keepPng =
        file.type === "image/png" &&
        hasRealTransparency(ctx, targetWidth, targetHeight);
      if (keepPng) {
        targetMime = "image/png";
      } else {
        targetMime = "image/jpeg";
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.globalCompositeOperation = "source-over";
      }
    } else {
      targetMime = file.type === "image/png" ? "image/png" : "image/jpeg";
      if (targetMime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }
      source.draw(ctx, targetWidth, targetHeight);
    }

    let blob = await canvasToBlob(canvas, targetMime, profile.quality);
    if (!blob) {
      return { file, wasCompressed: false, originalSize, finalSize: originalSize };
    }

    if (targetMime === "image/jpeg" && blob.size > MAX_ASSET_SIZE_BYTES) {
      const retryBlob = await canvasToBlob(canvas, "image/jpeg", 0.72);
      if (retryBlob && retryBlob.size < blob.size) {
        blob = retryBlob;
      }
    }

    // Si no fue necesario redimensionar y el formato ya coincidía sin achicar peso, conservar original.
    if (!wasResized && file.type === targetMime && blob.size >= originalSize) {
      return {
        file,
        wasCompressed: false,
        originalSize,
        finalSize: originalSize,
      };
    }

    const nextName = replaceFileExtension(file.name, targetMime);
    const compressedFile = new File([blob], nextName, {
      type: targetMime,
      lastModified: file.lastModified,
    });

    return {
      file: compressedFile,
      wasCompressed: true,
      originalSize,
      finalSize: compressedFile.size,
    };
  } catch {
    return { file, wasCompressed: false, originalSize, finalSize: originalSize };
  } finally {
    source?.cleanup();
  }
}
