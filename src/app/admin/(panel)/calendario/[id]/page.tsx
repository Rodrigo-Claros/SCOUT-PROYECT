import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormularioEvento } from "@/components/admin/FormulariosContenido";
import RevisionContenido from "@/components/admin/RevisionContenido";
import { Aviso, CabeceraPanel, EstadoPastilla, Panel, Pastilla, fechaHora } from "@/components/admin/ui";
import { aviso, espaciosActivos, fotosParaSelector } from "@/lib/admin/contenido";
import { puedeCancelarEvento, puedeEditarContenido, puedeEliminarContenido, puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { formatRango } from "@/lib/formato";

export const metadata: Metadata = { title: "Evento" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PaginaEvento({ params, searchParams }: PageProps<"/admin/calendario/[id]">) {
  const { supabase, perfil } = await exigirModulo("calendario");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: e } = await supabase.from("eventos")
    .select("*, espacio:espacios(nombre), autor:perfiles!eventos_autor_id_fkey(nombre), revisor:perfiles!eventos_revisado_por_fkey(nombre), imagen:fotos(estado)")
    .eq("id", id).maybeSingle();
  if (!e) notFound();

  const esAdmin = puedePublicar(perfil);
  const editable = puedeEditarContenido(perfil, e);
  const [espacios, fotos] = editable ? await Promise.all([espaciosActivos(supabase), fotosParaSelector(supabase, e.imagen_id)]) : [[], []];
  const mensaje = aviso((await searchParams).aviso);

  return (
    <div className="grid gap-7">
      <Link href="/admin/calendario" className="enlace w-fit"><span aria-hidden="true">←</span> Calendario</Link>
      <CabeceraPanel titulo={e.titulo} bajada={`${formatRango(e.inicia_en, e.termina_en, true)}${e.lugar ? ` · ${e.lugar}` : ""}`}>
        {e.estado === "publicado" && <Link href={`/calendario#panel-${e.id}`} className="btn btn-secundario">Ver en el sitio ↗</Link>}
      </CabeceraPanel>
      {mensaje && <Aviso tono="exito">{mensaje}</Aviso>}

      <Panel titulo="Estado y revisión">
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-sm font-bold text-gris">Estado</dt><dd className="mt-1 flex flex-wrap gap-1.5">
            <EstadoPastilla estado={e.estado} tipo="evento" />{e.cancelado && <Pastilla tono="rojo">Cancelado</Pastilla>}</dd></div>
          <div><dt className="text-sm font-bold text-gris">Espacio</dt><dd className="mt-1">{e.espacio?.nombre}</dd></div>
          <div><dt className="text-sm font-bold text-gris">Creado por</dt><dd className="mt-1">{e.autor?.nombre ?? "—"}</dd></div>
          <div><dt className="text-sm font-bold text-gris">Última edición</dt><dd className="mt-1">{fechaHora(e.actualizado_en)}</dd></div>
          {e.revisado_en && <div><dt className="text-sm font-bold text-gris">Revisado por</dt><dd className="mt-1">{e.revisor?.nombre ?? "—"}, {fechaHora(e.revisado_en)}</dd></div>}
        </dl>
        {e.cancelado && <div className="mt-4"><Aviso tono="error" titulo="Evento cancelado">{e.motivo_cancelacion}</Aviso></div>}
        {e.estado === "rechazado" && e.motivo_rechazo && (
          <div className="mt-4"><Aviso tono="error" titulo="Motivo del rechazo">{e.motivo_rechazo}{!esAdmin && " Corrígelo y vuelve a enviarlo."}</Aviso></div>
        )}
        {e.estado === "en_revision" && !esAdmin && <div className="mt-4"><Aviso>Está esperando la aprobación del nivel nacional.</Aviso></div>}
        {e.imagen && e.imagen.estado !== "aprobada" && (
          <div className="mt-4"><Aviso titulo="La fotografía aún no está aprobada">Se mostrará cuando se apruebe en <Link href="/admin/galeria/revision" className="enlace">Galería › Por revisar</Link>.</Aviso></div>
        )}
        <div className="mt-5">
          <RevisionContenido tipo="evento" id={e.id} titulo={e.titulo} estado={e.estado} esAdmin={esAdmin} cancelado={e.cancelado}
            puedeEliminar={puedeEliminarContenido(perfil, e)} puedeCancelar={puedeCancelarEvento(perfil, e)} />
        </div>
      </Panel>

      {editable ? (
        <FormularioEvento espacios={espacios} fotos={fotos} esAdmin={esAdmin} espacioFijo={!esAdmin} estado={e.estado}
          inicial={{
            id: e.id, titulo: e.titulo, descripcion: e.descripcion, lugar: e.lugar, inicia_en: e.inicia_en, termina_en: e.termina_en,
            hora_inicio: e.hora_inicio, hora_fin: e.hora_fin, espacio_id: e.espacio_id, categoria: e.categoria, imagen_id: e.imagen_id,
            requiere_inscripcion: e.requiere_inscripcion ? "on" : "", inscripcion_url: e.inscripcion_url,
            inscripcion_detalle: e.inscripcion_detalle, inscripcion_hasta: e.inscripcion_hasta, cupos: e.cupos?.toString(),
          }} />
      ) : (
        <Aviso titulo="Solo lectura">
          {e.estado === "publicado"
            ? "Ya está publicado: para cambiar fechas o lugar, pídeselo al nivel nacional. Si no se realizará, usa «Cancelar evento»."
            : "No puedes editar este evento."}
        </Aviso>
      )}
    </div>
  );
}
