import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormularioPublicacion } from "@/components/admin/FormulariosContenido";
import RevisionContenido from "@/components/admin/RevisionContenido";
import { Aviso, CabeceraPanel, EstadoPastilla, Panel, fechaHora } from "@/components/admin/ui";
import { aviso, espaciosActivos, fotosParaSelector } from "@/lib/admin/contenido";
import { estadoVisible, puedeEditarContenido, puedeEliminarContenido, puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { localSVDesdeInstante } from "@/lib/fecha-sv";

export const metadata: Metadata = { title: "Publicación" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PaginaPublicacion({ params, searchParams }: PageProps<"/admin/publicaciones/[id]">) {
  const { supabase, perfil } = await exigirModulo("publicaciones");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: p } = await supabase.from("publicaciones")
    .select("*, espacio:espacios(nombre), autor:perfiles!publicaciones_autor_id_fkey(nombre), revisor:perfiles!publicaciones_revisado_por_fkey(nombre), portada:fotos(estado)")
    .eq("id", id).maybeSingle();
  if (!p) notFound();

  const esAdmin = puedePublicar(perfil);
  const editable = puedeEditarContenido(perfil, p);
  const visible = estadoVisible(p.estado, p.publicado_en);
  const [espacios, fotos] = editable ? await Promise.all([espaciosActivos(supabase), fotosParaSelector(supabase, p.portada_id)]) : [[], []];
  const mensaje = aviso((await searchParams).aviso);

  return (
    <div className="grid gap-7">
      <Link href="/admin/publicaciones" className="enlace w-fit"><span aria-hidden="true">←</span> Publicaciones</Link>
      <CabeceraPanel titulo={p.titulo}>
        <Link href={`/admin/publicaciones/${p.id}/vista-previa`} className="btn btn-secundario">Vista previa</Link>
        {visible === "publicado" && <Link href={`/noticias/${p.slug}`} className="btn btn-secundario">Ver en el sitio ↗</Link>}
      </CabeceraPanel>
      {mensaje && <Aviso tono="exito">{mensaje}</Aviso>}

      <Panel titulo="Estado y revisión">
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-sm font-bold text-gris">Estado</dt><dd className="mt-1"><EstadoPastilla estado={visible} /></dd></div>
          <div><dt className="text-sm font-bold text-gris">Espacio</dt><dd className="mt-1">{p.espacio?.nombre}</dd></div>
          <div><dt className="text-sm font-bold text-gris">Autor</dt><dd className="mt-1">{p.autor?.nombre ?? "—"}</dd></div>
          <div><dt className="text-sm font-bold text-gris">Creada</dt><dd className="mt-1">{fechaHora(p.creado_en)}</dd></div>
          <div><dt className="text-sm font-bold text-gris">Publicación</dt><dd className="mt-1">{fechaHora(p.publicado_en) ?? "—"}</dd></div>
          {p.revisado_en && <div><dt className="text-sm font-bold text-gris">Revisada por</dt><dd className="mt-1">{p.revisor?.nombre ?? "—"}, {fechaHora(p.revisado_en)}</dd></div>}
        </dl>
        {p.estado === "rechazado" && p.motivo_rechazo && (
          <div className="mt-4"><Aviso tono="error" titulo="Motivo del rechazo">{p.motivo_rechazo}{!esAdmin && " Corrígela y vuelve a enviarla."}</Aviso></div>
        )}
        {p.estado === "en_revision" && !esAdmin && <div className="mt-4"><Aviso>Está esperando la aprobación del nivel nacional.</Aviso></div>}
        {p.portada && p.portada.estado !== "aprobada" && (
          <div className="mt-4"><Aviso titulo="La imagen de portada aún no está aprobada">
            La publicación se verá sin imagen hasta que la foto se apruebe en <Link href="/admin/galeria/revision" className="enlace">Galería › Por revisar</Link>.
          </Aviso></div>
        )}
        <div className="mt-5">
          <RevisionContenido tipo="publicacion" id={p.id} titulo={p.titulo} estado={p.estado} esAdmin={esAdmin}
            puedeEliminar={puedeEliminarContenido(perfil, p)} />
        </div>
      </Panel>

      {editable ? (
        <FormularioPublicacion espacios={espacios} fotos={fotos} esAdmin={esAdmin} espacioFijo={!esAdmin} estado={p.estado}
          inicial={{
            id: p.id, titulo: p.titulo, subtitulo: p.subtitulo, resumen: p.resumen, cuerpo: p.cuerpo, categoria: p.categoria,
            espacio_id: p.espacio_id, portada_id: p.portada_id, publicado_en: localSVDesdeInstante(p.publicado_en),
          }} />
      ) : (
        <Aviso titulo="Solo lectura">
          {visible === "publicado" || p.estado === "programado"
            ? "Ya fue aprobada: solo el nivel nacional puede cambiarla. Si hay que corregir algo, pídeselo."
            : "No puedes editar esta publicación."}
        </Aviso>
      )}
    </div>
  );
}
