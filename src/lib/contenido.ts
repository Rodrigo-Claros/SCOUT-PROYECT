import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fechaSVDesdeInstante } from "@/lib/fecha-sv";
import { formatHora, hoyEnElSalvador } from "@/lib/formato";
import { urlPublica } from "@/lib/galeria/rutas";
import { configPublica } from "@/lib/supabase/config";
import { clienteAnonimo } from "@/lib/supabase/servidor";
import type { CategoriaEventoId, Evento, ImagenPublica, Noticia } from "@/types";
import { getEventos, getEventosSinFecha, getNoticias } from "./data";

// Contenido publicado desde el panel, para el sitio público.
// · Se lee SIN sesión (rol anónimo): RLS solo entrega lo publicado y las fotos aprobadas.
// · Cada lectura se guarda en la caché de Next con una etiqueta; el panel la invalida al publicar
//   (updateTag) y, además, se renueva sola cada 5 minutos (perfil «contenido» en next.config.ts),
//   así aparecen las publicaciones programadas.
// · Si Supabase no está configurado o no responde, se devuelve vacío: el sitio sigue con sus JSON.

function cliente() {
  return configPublica() ? clienteAnonimo() : null;
}

interface FilaFoto { id: string; texto_alternativo: string; ancho: number; alto: number }
const imagen = (f: FilaFoto | null | undefined): ImagenPublica | null => {
  const src = f ? urlPublica(f.id, "grande") : null;
  return f && src ? { src, mini: urlPublica(f.id, "mini")!, alt: f.texto_alternativo, ancho: f.ancho, alto: f.alto } : null;
};

// ── Publicaciones ───────────────────────────────────────────────────────────────────

export interface PublicacionCompleta extends Noticia {
  subtitulo: string | null; cuerpo: string | null; espacioNombre: string; publicadoEn: string; actualizadoEn: string;
}

const COLUMNAS_PUBLICACION = "id, slug, titulo, subtitulo, resumen, categoria, espacio_id, publicado_en, actualizado_en, "
  + "espacio:espacios(nombre), portada:fotos(id, texto_alternativo, ancho, alto)";

type FilaPublicacion = {
  id: string; slug: string; titulo: string; subtitulo: string | null; resumen: string | null; categoria: string;
  espacio_id: string; publicado_en: string | null; actualizado_en: string;
  espacio: { nombre: string } | null; portada: FilaFoto | null; cuerpo?: string | null;
};

function aNoticia(p: FilaPublicacion): PublicacionCompleta {
  return {
    id: `panel-${p.id}`, slug: p.slug, titulo: p.titulo, fecha: fechaSVDesdeInstante(p.publicado_en!),
    tipo: p.categoria as Noticia["tipo"], categorias: [p.espacio?.nombre], resumen: p.resumen,
    imagen: null, urlOriginal: `/noticias/${p.slug}`, interna: true, portada: imagen(p.portada), espacioId: p.espacio_id,
    subtitulo: p.subtitulo, cuerpo: p.cuerpo ?? null, espacioNombre: p.espacio?.nombre ?? "Scouts de El Salvador",
    publicadoEn: p.publicado_en!, actualizadoEn: p.actualizado_en,
  };
}

/** Publicaciones del panel ya visibles, de la más reciente a la más antigua (sin el contenido completo). */
export async function getPublicacionesPanel(): Promise<PublicacionCompleta[]> {
  "use cache";
  cacheTag("publicaciones");
  cacheLife("contenido");
  const supabase = cliente();
  if (!supabase) return [];
  const { data, error } = await supabase.from("publicaciones").select(COLUMNAS_PUBLICACION)
    .order("publicado_en", { ascending: false }).limit(300);
  if (error) { console.error("Publicaciones públicas:", error.message); return []; }
  return (data as unknown as FilaPublicacion[]).map(aNoticia);
}

/** Una publicación completa por su dirección; null si no existe o no está publicada. */
export async function getPublicacion(slug: string): Promise<PublicacionCompleta | null> {
  "use cache";
  cacheTag("publicaciones");
  cacheLife("contenido");
  const supabase = cliente();
  if (!supabase || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return null;
  const { data, error } = await supabase.from("publicaciones").select(`${COLUMNAS_PUBLICACION}, cuerpo`)
    .eq("slug", slug).maybeSingle();
  if (error) { console.error("Publicación pública:", error.message); return null; }
  return data ? aNoticia(data as unknown as FilaPublicacion) : null;
}

/** Noticias del sitio anterior (JSON) y del panel, juntas y ordenadas. */
export async function getNoticiasSitio(): Promise<Noticia[]> {
  const panel = await getPublicacionesPanel();
  return [...panel, ...getNoticias()].sort((a, b) => b.fecha.localeCompare(a.fecha));
}

// ── Eventos ─────────────────────────────────────────────────────────────────────────

function horario(inicio: string | null, fin: string | null) {
  if (!inicio) return null;
  return fin ? `${formatHora(inicio.slice(0, 5))} a ${formatHora(fin.slice(0, 5))}` : `Desde las ${formatHora(inicio.slice(0, 5))}`;
}

/** Eventos publicados desde el panel (incluidos los cancelados, que se muestran como tales). */
export async function getEventosPanel(): Promise<Evento[]> {
  "use cache";
  cacheTag("eventos");
  cacheLife("contenido");
  const supabase = cliente();
  if (!supabase) return [];
  const { data, error } = await supabase.from("eventos")
    .select("id, titulo, descripcion, lugar, inicia_en, termina_en, hora_inicio, hora_fin, categoria, espacio_id, cancelado, "
      + "motivo_cancelacion, requiere_inscripcion, inscripcion_url, inscripcion_detalle, inscripcion_hasta, cupos, "
      + "imagen:fotos(id, texto_alternativo, ancho, alto)")
    .eq("estado", "publicado").order("inicia_en").limit(500);
  if (error) { console.error("Eventos públicos:", error.message); return []; }
  type Fila = {
    id: string; titulo: string; descripcion: string | null; lugar: string | null; inicia_en: string; termina_en: string;
    hora_inicio: string | null; hora_fin: string | null; categoria: string; espacio_id: string; cancelado: boolean;
    motivo_cancelacion: string | null; requiere_inscripcion: boolean; inscripcion_url: string | null;
    inscripcion_detalle: string | null; inscripcion_hasta: string | null; cupos: number | null; imagen: FilaFoto | null;
  };
  return (data as unknown as Fila[]).map((e) => ({
    id: `panel-${e.id}`, titulo: e.titulo, fechaInicio: e.inicia_en, fechaFin: e.termina_en,
    categoria: e.categoria as CategoriaEventoId, ambito: e.categoria === "internacional" ? "internacional" : "nacional",
    lugar: e.lugar, descripcion: e.descripcion, fuente: "Panel administrativo",
    inscripcionUrl: e.requiere_inscripcion && !e.cancelado ? e.inscripcion_url : null,
    inscripcion: e.requiere_inscripcion ? { detalle: e.inscripcion_detalle, hasta: e.inscripcion_hasta, cupos: e.cupos } : null,
    cancelado: e.cancelado, motivoCancelacion: e.motivo_cancelacion, horario: horario(e.hora_inicio, e.hora_fin),
    imagen: imagen(e.imagen), espacioId: e.espacio_id,
  }));
}

/** Igual que getEventos() de data.ts, pero con los eventos del panel incluidos. */
export async function getEventosSitio(f: Parameters<typeof getEventos>[0] = {}): Promise<Evento[]> {
  const panel = (await getEventosPanel()).filter((e) =>
    (!f.categoria || e.categoria === f.categoria) &&
    (!f.anio || e.fechaInicio!.startsWith(String(f.anio))) &&
    (!f.desde || (e.fechaFin ?? "") >= f.desde));
  return [...getEventos(f), ...panel].sort((a, b) => (a.fechaInicio ?? "9999").localeCompare(b.fechaInicio ?? "9999"));
}

export { getEventosSinFecha };

/** Fecha de hoy para páginas en caché (el navegador la corrige con la fecha real). */
export async function getHoySV() {
  "use cache";
  cacheLife("hours");
  return hoyEnElSalvador();
}

/** Eventos del panel de un espacio que aún no terminan. La fecha de hoy se lee dentro de la caché. */
export async function getProximosDelEspacio(espacioId: string): Promise<Evento[]> {
  "use cache";
  cacheTag("eventos");
  cacheLife("contenido");
  const hoy = hoyEnElSalvador();
  return (await getEventosPanel()).filter((e) => e.espacioId === espacioId && (e.fechaFin ?? "") >= hoy);
}

// ── Galería ─────────────────────────────────────────────────────────────────────────

export interface FotoPublica extends ImagenPublica {
  id: string; titulo: string | null; descripcion: string | null; destacada: boolean; fecha: string;
}
export interface AlbumPublico {
  id: string; titulo: string; descripcion: string | null; fecha: string; espacioId: string; espacioNombre: string;
  evento: { id: string; titulo: string } | null; fotos: FotoPublica[];
}

/** Álbumes con al menos una foto aprobada; dentro, las destacadas primero. */
export async function getGaleriaPublica(): Promise<AlbumPublico[]> {
  "use cache";
  cacheTag("galeria");
  cacheLife("contenido");
  const supabase = cliente();
  if (!supabase) return [];
  const [albumes, fotos] = await Promise.all([
    supabase.from("albumes").select("id, titulo, descripcion, fecha, espacio_id, espacio:espacios(nombre), evento:eventos(id, titulo)")
      .order("fecha", { ascending: false }).limit(300),
    supabase.from("fotos").select("id, album_id, texto_alternativo, titulo, descripcion, ancho, alto, tomada_en, destacada, creado_en")
      .eq("estado", "aprobada").not("album_id", "is", null).order("destacada", { ascending: false }).order("creado_en").limit(5000),
  ]);
  if (albumes.error || fotos.error) {
    console.error("Galería pública:", albumes.error?.message ?? fotos.error?.message);
    return [];
  }
  const porAlbum = Map.groupBy(fotos.data, (f) => f.album_id!);
  return albumes.data.map((a) => ({
    id: a.id, titulo: a.titulo, descripcion: a.descripcion, fecha: a.fecha, espacioId: a.espacio_id,
    espacioNombre: (a.espacio as { nombre: string } | null)?.nombre ?? "",
    evento: a.evento as { id: string; titulo: string } | null,
    fotos: (porAlbum.get(a.id) ?? []).map((f) => ({
      ...imagen(f)!, id: f.id, titulo: f.titulo, descripcion: f.descripcion, destacada: f.destacada, fecha: f.tomada_en ?? a.fecha,
    })),
  })).filter((a) => a.fotos.length > 0);
}

/** Fotos destacadas (para la portada, ramas y apartados), de los álbumes más recientes. */
export async function getFotosDestacadas(espacioId?: string, cantidad = 5) {
  const albumes = (await getGaleriaPublica()).filter((a) => !espacioId || a.espacioId === espacioId);
  const destacadas = albumes.flatMap((a) => a.fotos.filter((f) => f.destacada));
  const resto = albumes.flatMap((a) => a.fotos.filter((f) => !f.destacada));
  return [...destacadas, ...resto].slice(0, cantidad);
}
