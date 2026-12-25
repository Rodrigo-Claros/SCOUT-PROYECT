// Capa de acceso a datos. Hoy lee JSON estáticos; mañana puede leer de
// WordPress (REST), Supabase u otro CMS sin cambiar los componentes.
import type * as T from "@/types";
import { edadesRama, formatFecha, ramaParaEdad } from "@/lib/formato";
import organizacion from "@/data/organizacion.json";
import ramas from "@/data/ramas.json";
import estructura from "@/data/estructura.json";
import departamentos from "@/data/departamentos.json";
import grupos from "@/data/grupos.json";
import eventos from "@/data/eventos.json";
import categoriasEventos from "@/data/categorias-eventos.json";
import cursos from "@/data/cursos.json";
import documentos from "@/data/documentos.json";
import categoriasDocumentos from "@/data/categorias-documentos.json";
import noticias from "@/data/noticias.json";
import programas from "@/data/programas.json";
import faq from "@/data/faq.json";
import estadisticas from "@/data/estadisticas.json";
import navegacion from "@/data/navegacion.json";
import certificados from "@/data/certificados.json";
import uniforme from "@/data/uniforme.json";
import fotos from "@/data/fotos.json";
import apartados from "@/data/apartados.json";

export const getOrganizacion = () => organizacion as T.Organizacion;
export const getNavegacion = () => navegacion as T.Navegacion;
export const getEstadisticas = () => estadisticas as T.Estadisticas;
export const getProgramas = () => programas as T.Programa[];
// Copia antes de ordenar: .sort() modificaría el arreglo importado del JSON.
export const getCursos = () => [...(cursos as T.Curso[])].sort((a, b) => (a.nivel ?? 0) - (b.nivel ?? 0));
export const getCertificados = () => certificados as T.Certificado[];
export const getFoto = (id: keyof typeof fotos) => fotos[id] as T.Foto;
export const getApartados = () => apartados as T.Apartado[];
export const getApartado = (id: string) => getApartados().find((a) => a.id === id);
export const getFaq = (categoria?: string) =>
  (faq as T.Pregunta[]).filter((p) => !categoria || p.categoria === categoria);

// Ramas
export const getRamas = () => ramas as T.Rama[];
export const getRama = (id: string) => getRamas().find((r) => r.id === id);
export const getRamaPorEdad = (edad: number) => ramaParaEdad(getRamas(), edad);

export const getUniforme = () => uniforme as T.Uniforme;

/** Las cinco entradas del menú «Ramas»: las cuatro ramas y la Dirigencia. */
export const getMenuRamas = (): T.RamaMenu[] => [
  ...getRamas().map((r) => ({
    nombre: r.nombre, href: `/ramas/${r.id}`, detalle: edadesRama(r), insignia: getUniforme().ramas[r.id].insignia,
  })),
  { nombre: "Dirigencia", href: "/ramas/dirigencia", detalle: "Personas adultas voluntarias", insignia: "region-interamericana" },
];

// Estructura y grupos
export const getEstructura = () => estructura as T.Estructura;
export const getDepartamentos = () => departamentos as T.Departamento[];
export const getGrupos = (f: { departamentoId?: string; distritoId?: string; texto?: string } = {}) =>
  (grupos as T.Grupo[]).filter((g) =>
    g.activo &&
    (!f.departamentoId || g.departamentoId === f.departamentoId) &&
    (!f.distritoId || g.distritoId === f.distritoId) &&
    (!f.texto || `${g.numero} ${g.nombre ?? ""} ${g.lugarReunion ?? ""}`.toLowerCase().includes(f.texto.toLowerCase())));
export const getGrupo = (numero: number) => (grupos as T.Grupo[]).find((g) => g.numero === numero);

// Eventos
export const getCategoriasEventos = () => categoriasEventos as T.CategoriaEvento[];
export const getEventos = (f: { categoria?: string; anio?: number; desde?: string } = {}) =>
  (eventos as T.Evento[])
    .filter((e) =>
      (!f.categoria || e.categoria === f.categoria) &&
      (!f.anio || (e.fechaInicio?.startsWith(String(f.anio)) ?? e.anio === f.anio)) &&
      (!f.desde || (e.fechaFin ?? "") >= f.desde))
    .sort((a, b) => (a.fechaInicio ?? "9999").localeCompare(b.fechaInicio ?? "9999"));

// Eventos sin fecha (p. ej. internacionales): ningún filtro de fecha los incluye,
// así que se muestran aparte como «Fechas por confirmar».
export const getEventosSinFecha = () =>
  (eventos as T.Evento[]).filter((e) => !e.fechaInicio)
    .sort((a, b) => (a.anio ?? 0) - (b.anio ?? 0));

// Documentos
export const getCategoriasDocumentos = () => categoriasDocumentos as T.CategoriaDocumento[];
export const getDocumentos = (f: { categoria?: string; soloVigentes?: boolean; texto?: string } = {}) =>
  (documentos as T.Documento[])
    .filter((d) =>
      (!f.categoria || d.categoria === f.categoria) &&
      (!f.soloVigentes || d.vigente) &&
      (!f.texto || d.titulo.toLowerCase().includes(f.texto.toLowerCase())))
    .sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion));

// Noticias
export const getNoticias = (tipo?: T.Noticia["tipo"]) =>
  (noticias as T.Noticia[]).filter((n) => !tipo || n.tipo === tipo)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

// Buscador del sitio: un índice ligero con lo que ya está publicado.
export function getIndiceBusqueda(): T.ResultadoBusqueda[] {
  const categoria = (id: string) => getCategoriasDocumentos().find((c) => c.id === id)?.nombre ?? null;
  const paginas = getNavegacion().principal.flatMap((i) => [i, ...(i.hijos ?? []).filter((h) => h.href !== i.href)]);
  return [
    ...paginas.map((p) => ({ tipo: "Página", titulo: p.titulo, detalle: null, href: p.href, externo: false })),
    ...getCursos().map((c) => ({ tipo: "Curso", titulo: c.nombre, detalle: c.descripcion, href: "/adultos/cursos", externo: false })),
    ...getGrupos().map((g) => ({
      tipo: "Grupo", titulo: `Grupo ${g.numero}${g.nombre ? ` ${g.nombre}` : ""}`, detalle: g.lugarReunion,
      href: `/grupos/${g.numero}`, externo: false,
    })),
    ...getDocumentos().map((d) => ({
      tipo: "Documento", titulo: d.titulo, detalle: `${categoria(d.categoria)} · ${d.anio}${d.vigente ? "" : " · Histórico"}`,
      href: d.url, externo: true,
    })),
    ...getNoticias().map((n) => ({ tipo: "Noticia", titulo: n.titulo, detalle: formatFecha(n.fecha), href: n.urlOriginal, externo: true })),
    ...getEventos().map((e) => ({
      tipo: "Evento", titulo: e.titulo, detalle: e.fechaInicio ?? (e.anio ? `${e.anio} · fechas por confirmar` : null),
      href: "/calendario", externo: false,
    })),
  ];
}
