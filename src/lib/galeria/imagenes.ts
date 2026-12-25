import "server-only";
import sharp, { type Metadata } from "sharp";

// Cada foto se vuelve a codificar en el servidor, aunque el navegador ya la haya reducido:
// así se descartan los metadatos (incluida la ubicación GPS del teléfono) y cualquier archivo
// que no sea realmente una imagen. Se guardan dos tamaños en WebP: no hace falta el
// optimizador de imágenes de Vercel (que en el plan gratuito tiene cuota).

export const MAX_BYTES_SUBIDA = 6 * 1024 * 1024;
const FORMATOS = new Set(["jpeg", "png", "webp", "heif", "avif"]);
export const TAMANOS = { grande: 1600, mini: 480 } as const;

export class ImagenNoValida extends Error {}

export async function procesarImagen(entrada: Buffer) {
  if (entrada.byteLength > MAX_BYTES_SUBIDA) throw new ImagenNoValida("La foto pesa más de 6 MB.");
  let meta: Metadata;
  try {
    meta = await sharp(entrada, { limitInputPixels: 60_000_000 }).metadata();
  } catch {
    throw new ImagenNoValida("El archivo no es una imagen válida.");
  }
  if (!meta.format || !FORMATOS.has(meta.format)) throw new ImagenNoValida("Usa fotos JPG, PNG, WebP o HEIC.");
  if (!meta.width || !meta.height || Math.min(meta.width, meta.height) < 300) {
    throw new ImagenNoValida("La foto es demasiado pequeña (mínimo 300 píxeles por lado).");
  }

  // rotate() aplica la orientación de la cámara antes de descartar los metadatos.
  const base = sharp(entrada, { limitInputPixels: 60_000_000 }).rotate();
  const [grande, mini] = await Promise.all([
    base.clone().resize({ width: TAMANOS.grande, height: TAMANOS.grande, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer({ resolveWithObject: true }),
    base.clone().resize({ width: TAMANOS.mini, height: TAMANOS.mini, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 74 }).toBuffer({ resolveWithObject: true }),
  ]);
  return {
    grande: grande.data, mini: mini.data,
    ancho: grande.info.width, alto: grande.info.height, bytes: grande.data.byteLength + mini.data.byteLength,
  };
}
