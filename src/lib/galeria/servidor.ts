import "server-only";
import type { clienteSesion } from "@/lib/supabase/servidor";
import { clienteServicio } from "@/lib/supabase/servicio";
import { DEPOSITO_PRIVADO, DEPOSITO_PUBLICO, rutaPrivada, rutaPublica, urlPublica, type Tamano } from "./rutas";

type Cliente = Awaited<ReturnType<typeof clienteSesion>>;
export interface FotoArchivo { id: string; espacio_id: string; estado: "pendiente" | "aprobada" | "rechazada" }
export interface UrlsFoto { mini: string | null; grande: string | null }

const TAMANOS: Tamano[] = ["grande", "mini"];

/**
 * Direcciones para mostrar fotos en el panel: las aprobadas, públicas; las demás, enlaces
 * firmados de 10 minutos que solo se generan si la sesión puede ver esa carpeta (RLS de Storage).
 */
export async function urlsFotos(supabase: Cliente, fotos: FotoArchivo[]): Promise<Map<string, UrlsFoto>> {
  const salida = new Map<string, UrlsFoto>();
  const privadas = fotos.filter((f) => f.estado !== "aprobada");
  for (const f of fotos) if (f.estado === "aprobada") salida.set(f.id, { mini: urlPublica(f.id, "mini"), grande: urlPublica(f.id, "grande") });
  if (privadas.length) {
    const rutas = privadas.flatMap((f) => TAMANOS.map((t) => rutaPrivada(f, t)));
    const { data, error } = await supabase.storage.from(DEPOSITO_PRIVADO).createSignedUrls(rutas, 600);
    if (error) console.error("Galería: no se pudieron firmar las fotos", error.message);
    const porRuta = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
    for (const f of privadas) {
      salida.set(f.id, { mini: porRuta.get(rutaPrivada(f, "mini")) ?? null, grande: porRuta.get(rutaPrivada(f, "grande")) ?? null });
    }
  }
  return salida;
}

/** Sube las dos versiones al depósito privado con la sesión de quien sube (RLS de Storage decide). */
export async function guardarArchivos(supabase: Cliente, f: Pick<FotoArchivo, "id" | "espacio_id">, archivos: Record<Tamano, Buffer>) {
  for (const t of TAMANOS) {
    const { error } = await supabase.storage.from(DEPOSITO_PRIVADO)
      .upload(rutaPrivada(f, t), archivos[t], { contentType: "image/webp", upsert: false, cacheControl: "3600" });
    if (error) {
      await supabase.storage.from(DEPOSITO_PRIVADO).remove(TAMANOS.map((x) => rutaPrivada(f, x)));
      throw new Error(`No se pudo guardar la foto: ${error.message}`);
    }
  }
}

// Mover entre depósitos lo hace el servidor con la clave secreta, siempre DESPUÉS de que la
// base aceptó el cambio de estado con la sesión del administrador.
async function mover(f: Pick<FotoArchivo, "id" | "espacio_id">, haciaPublico: boolean) {
  const almacen = clienteServicio().storage;
  for (const t of TAMANOS) {
    const [origen, destino] = haciaPublico
      ? [rutaPrivada(f, t), rutaPublica(f.id, t)] : [rutaPublica(f.id, t), rutaPrivada(f, t)];
    const { error } = await almacen.from(haciaPublico ? DEPOSITO_PRIVADO : DEPOSITO_PUBLICO)
      .move(origen, destino, { destinationBucket: haciaPublico ? DEPOSITO_PUBLICO : DEPOSITO_PRIVADO });
    if (error && !/not.?found/i.test(error.message)) throw new Error(`No se pudo mover la foto: ${error.message}`);
  }
}

export const publicarArchivos = (f: Pick<FotoArchivo, "id" | "espacio_id">) => mover(f, true);
export const retirarArchivos = (f: Pick<FotoArchivo, "id" | "espacio_id">) => mover(f, false);

/** Borra la foto de los dos depósitos (si no está en alguno, no pasa nada). */
export async function borrarArchivos(fotos: Pick<FotoArchivo, "id" | "espacio_id">[]) {
  if (!fotos.length) return;
  const almacen = clienteServicio().storage;
  const resultados = await Promise.all([
    almacen.from(DEPOSITO_PRIVADO).remove(fotos.flatMap((f) => TAMANOS.map((t) => rutaPrivada(f, t)))),
    almacen.from(DEPOSITO_PUBLICO).remove(fotos.flatMap((f) => TAMANOS.map((t) => rutaPublica(f.id, t)))),
  ]);
  for (const r of resultados) if (r.error) console.error("Galería: no se pudieron borrar archivos", r.error.message);
}
