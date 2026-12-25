import type { Metadata } from "next";
import Link from "next/link";
import CuadriculaMes from "@/components/CuadriculaMes";
import Icono from "@/components/Icono";
import { Aviso, CabeceraPanel, Celda, EstadoPastilla, EstadoVacio, Fila, Pastilla, Tabla } from "@/components/admin/ui";
import { aviso } from "@/lib/admin/contenido";
import { ESTADOS_CONTENIDO, puedePublicar, type EstadoContenido } from "@/lib/admin/permisos";
import { hoySV } from "@/lib/admin/resumen";
import { exigirModulo } from "@/lib/admin/sesion";
import { getCategoriasEventos } from "@/lib/data";
import { moverMes } from "@/lib/fecha-sv";
import { formatRango } from "@/lib/formato";

export const metadata: Metadata = { title: "Calendario" };

export default async function PaginaCalendario({ searchParams }: PageProps<"/admin/calendario">) {
  const { supabase, perfil } = await exigirModulo("calendario");
  const esAdmin = puedePublicar(perfil);
  const p = await searchParams;
  const hoy = hoySV();
  const vista = p.vista === "lista" ? "lista" : "mes";
  const mes = typeof p.mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(p.mes) ? p.mes : hoy.slice(0, 7);
  const estado = ESTADOS_CONTENIDO.includes(p.estado as EstadoContenido) ? p.estado as EstadoContenido : "";

  let consulta = supabase.from("eventos")
    .select("id, titulo, inicia_en, termina_en, hora_inicio, lugar, estado, cancelado, categoria, espacio_id, espacio:espacios(nombre)")
    .order("inicia_en").limit(1000);
  if (!esAdmin) consulta = consulta.eq("espacio_id", perfil.espacio_id);
  if (estado) consulta = consulta.eq("estado", estado);
  const { data, error } = await consulta;
  const eventos = data ?? [];
  const colores = new Map(getCategoriasEventos().map((c) => [c.id as string, c.color]));
  const pendientes = eventos.filter((e) => e.estado === "en_revision").length;
  const enlace = (cambios: Record<string, string>) => {
    const q = new URLSearchParams({ vista, mes, ...(estado ? { estado } : {}), ...cambios });
    return `/admin/calendario?${q}`;
  };

  return (
    <div className="grid gap-7">
      <CabeceraPanel titulo="Calendario" bajada={esAdmin
        ? "Eventos de todas las ramas y organizaciones. Los publicados aparecen en el calendario del sitio, la portada y la página de cada rama."
        : "Eventos de tu espacio. Los que envíes a revisión se publican cuando el nivel nacional los aprueba."}>
        <Link href="/admin/calendario/nuevo" className="btn btn-principal">Nuevo evento</Link>
      </CabeceraPanel>
      {aviso(p.aviso) && <Aviso tono="exito">{aviso(p.aviso)}</Aviso>}
      {error && <Aviso tono="error">No se pudieron cargar los eventos. Recarga la página.</Aviso>}
      {esAdmin && pendientes > 0 && !estado && (
        <Aviso titulo={`${pendientes} ${pendientes === 1 ? "evento espera" : "eventos esperan"} tu aprobación`}>
          <Link href={enlace({ vista: "lista", estado: "en_revision" })} className="enlace">Ver pendientes</Link>
        </Aviso>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Vista" className="flex gap-2">
          <Link href={enlace({ vista: "mes" })} aria-current={vista === "mes" ? "page" : undefined} className="chip">Mes</Link>
          <Link href={enlace({ vista: "lista" })} aria-current={vista === "lista" ? "page" : undefined} className="chip">Lista</Link>
        </nav>
        <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
          <Link href={enlace({ estado: "" })} aria-current={!estado ? "page" : undefined} className="chip">Todos</Link>
          {(["en_revision", "borrador", "publicado", "rechazado", "archivado"] as const).map((e) => (
            <Link key={e} href={enlace({ estado: e })} aria-current={estado === e ? "page" : undefined} className="chip">
              <EstadoPastilla estado={e} tipo="evento" />
            </Link>
          ))}
        </nav>
      </div>

      {vista === "mes" ? (
        <section className="tarjeta p-4 lg:p-6">
          <CuadriculaMes clave={mes} hoy={hoy}
            eventos={eventos.map((e) => ({
              id: e.id, titulo: e.estado === "publicado" ? e.titulo : `${e.titulo} (${e.estado === "en_revision" ? "pendiente" : e.estado})`,
              inicio: e.inicia_en, fin: e.termina_en, color: colores.get(e.categoria) ?? "#8a80a0", cancelado: e.cancelado,
              href: `/admin/calendario/${e.id}`, detalle: [e.lugar, e.espacio?.nombre].filter(Boolean).join(" · "),
            }))}
            navegacion={
              <div className="flex gap-2">
                <Link href={enlace({ mes: moverMes(mes, -1) })} className="btn btn-secundario min-h-11 px-3" aria-label="Mes anterior"><Icono nombre="izquierda" className="size-4.5" /></Link>
                <Link href={enlace({ mes: hoy.slice(0, 7) })} className="btn btn-secundario min-h-11 px-3">Hoy</Link>
                <Link href={enlace({ mes: moverMes(mes, 1) })} className="btn btn-secundario min-h-11 px-3" aria-label="Mes siguiente"><Icono nombre="derecha" className="size-4.5" /></Link>
              </div>
            } />
        </section>
      ) : eventos.length === 0 ? (
        <EstadoVacio titulo={estado ? "No hay eventos con este estado" : "Todavía no hay eventos en el panel"} icono="calendario">
          El calendario del sitio sigue mostrando los eventos anteriores. Los que crees aquí se suman al publicarse.
        </EstadoVacio>
      ) : (
        [["Próximos y en curso", eventos.filter((e) => e.termina_en >= hoy)], ["Anteriores", eventos.filter((e) => e.termina_en < hoy).reverse()]]
          .filter(([, l]) => l.length).map(([titulo, lista]) => (
            <Tabla key={titulo as string} titulo={titulo as string} encabezados={["Evento", "Fechas", "Estado", "Espacio"]}>
              {(lista as typeof eventos).map((e) => (
                <Fila key={e.id}>
                  <Celda etiqueta="Evento" principal>
                    <Link href={`/admin/calendario/${e.id}`} className={`font-bold text-scout hover:underline ${e.cancelado ? "line-through" : ""}`}>{e.titulo}</Link>
                    {e.lugar && <span className="block text-sm text-gris">{e.lugar}</span>}
                  </Celda>
                  <Celda etiqueta="Fechas">{formatRango(e.inicia_en, e.termina_en, true)}</Celda>
                  <Celda etiqueta="Estado">
                    <span className="flex flex-wrap gap-1.5"><EstadoPastilla estado={e.estado} tipo="evento" />{e.cancelado && <Pastilla tono="rojo">Cancelado</Pastilla>}</span>
                  </Celda>
                  <Celda etiqueta="Espacio">{e.espacio?.nombre ?? e.espacio_id}</Celda>
                </Fila>
              ))}
            </Tabla>
          ))
      )}
    </div>
  );
}
