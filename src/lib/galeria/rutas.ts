// Dónde vive cada foto. Puro: lo usan el servidor, las páginas públicas y las pruebas.
//   Sin aprobar: depósito privado galeria-privada/<espacio>/<id>/{grande,mini}.webp
//   Aprobada:    depósito público  galeria/<id>/{grande,mini}.webp
// La ruta pública no incluye el espacio ni el álbum.

export const DEPOSITO_PRIVADO = "galeria-privada";
export const DEPOSITO_PUBLICO = "galeria";
export type Tamano = "grande" | "mini";

export const rutaPrivada = (f: { id: string; espacio_id: string }, t: Tamano) => `${f.espacio_id}/${f.id}/${t}.webp`;
export const rutaPublica = (id: string, t: Tamano) => `${id}/${t}.webp`;

export function urlPublica(id: string, t: Tamano) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return base ? `${base}/storage/v1/object/public/${DEPOSITO_PUBLICO}/${rutaPublica(id, t)}` : null;
}
