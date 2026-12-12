import "server-only";

import { createHash } from "node:crypto";
import sharp from "sharp";
import { PRODUCT_IMAGE_MAX_BYTES, PRODUCT_IMAGE_MAX_EDGE } from "@/lib/product-images";

const DECLARED_FORMAT: Record<string, string> = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
};

export type OptimizedImage = {
  data: Buffer;
  hash: string;
  mimeType: "image/webp";
  ext: "webp";
  width: number;
  height: number;
};

/*
  Optimasi foto produk satu arah: resize proporsional (tanpa upscale) ke tepi
  maksimum, luruskan EXIF, simpan WebP. MIME diklaim wajib cocok dengan format
  asli; hasil selalu WebP (mendukung alpha PNG) dan di-hash sebagai nama file.
*/
export async function optimizeProductImage(
  input: Buffer,
  declaredMime: string,
): Promise<OptimizedImage> {
  if (!(declaredMime in DECLARED_FORMAT)) throw new Error("UNSUPPORTED_TYPE");

  const metadata = await sharp(input, { limitInputPixels: 40_000_000 }).metadata();
  if (!metadata.width || !metadata.height) throw new Error("INVALID_IMAGE");
  if (DECLARED_FORMAT[declaredMime] !== metadata.format) throw new Error("MIME_MISMATCH");

  let data = await sharp(input, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize(PRODUCT_IMAGE_MAX_EDGE, PRODUCT_IMAGE_MAX_EDGE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer();

  if (data.length > PRODUCT_IMAGE_MAX_BYTES) {
    // Gambar sangat detail: satu ulangan dengan kualitas lebih rendah.
    data = await sharp(input, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(PRODUCT_IMAGE_MAX_EDGE, PRODUCT_IMAGE_MAX_EDGE, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 60 })
      .toBuffer();
  }
  if (data.length > PRODUCT_IMAGE_MAX_BYTES) throw new Error("TOO_LARGE");

  const info = await sharp(data).metadata();
  return {
    data,
    hash: createHash("sha256").update(data).digest("hex"),
    mimeType: "image/webp",
    ext: "webp",
    width: info.width ?? 0,
    height: info.height ?? 0,
  };
}
