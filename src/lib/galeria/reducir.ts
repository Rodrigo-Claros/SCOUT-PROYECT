// En el navegador: reduce la foto antes de enviarla (las fotos de teléfono pesan 3–12 MB).
// El servidor igual la vuelve a procesar y le quita los metadatos.

const LADO_MAXIMO = 2400;
const MAX_ENVIO = 4 * 1024 * 1024; // por debajo del límite de 4,5 MB de las funciones de Vercel

export async function reducirImagen(archivo: File): Promise<Blob> {
  let imagen: ImageBitmap;
  try {
    imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  } catch {
    // El navegador no sabe leerla (p. ej. HEIC en Chrome): se manda tal cual si no es muy pesada.
    if (archivo.size <= MAX_ENVIO) return archivo;
    throw new Error("Este navegador no puede leer el formato. Conviértela a JPG o súbela desde el teléfono.");
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  for (const calidad of [0.86, 0.75, 0.6]) {
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", calidad));
    if (blob && blob.size <= MAX_ENVIO) return blob;
  }
  throw new Error("La foto es demasiado pesada incluso reducida.");
}
