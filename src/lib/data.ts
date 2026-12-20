// Capa de acceso a datos. Hoy lee JSON estáticos; mañana puede leer de
// WordPress (REST), Supabase u otro CMS sin cambiar los componentes.
import type * as T from "@/types";
import { ramaParaEdad } from "@/lib/formato";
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

export const getOrganizacion = () => organizacion as T.Organizacion;
export const getNavegacion = () => navegacion as T.Navegacion;
export const getEstadisticas = () => estadisticas as T.Estadisticas;
export const getProgramas = () => programas as T.Programa[];
// Copia antes de ordenar: .sort() modificaría el arreglo importado del JSON.
export const getCursos = () => [...(cursos as T.Curso[])].sort((a, b) => (a.nivel ?? 0) - (b.nivel ?? 0));
export const getFaq = (categoria?: string) =>
  (faq as T.Pregunta[]).filter((p) => !categoria || p.categoria === categoria);

// Ramas
export const getRamas = () => ramas as T.Rama[];
export const getRama = (id: string) => getRamas().find((r) => r.id === id);
export const getRamaPorEdad = (edad: number) => ramaParaEdad(getRamas(), edad);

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

// Para la portada: próximos eventos desde `hoy`; si no hay (el calendario
// publicado ya pasó), los más recientes del último calendario disponible.
export function getEventosDestacados(hoy: string, cantidad = 4) {
  const proximos = getEventos({ desde: hoy });
  if (proximos.length > 0) return { modo: "proximos" as const, eventos: proximos.slice(0, cantidad) };
  const conFecha = getEventos().filter((e) => e.fechaInicio);
  const anio = Number(conFecha.at(-1)?.fechaInicio?.slice(0, 4)) || null;
  return { modo: "recientes" as const, anio, eventos: conFecha.slice(-cantidad).reverse() };
}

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
