import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import FotoAdmin from "@/components/admin/FotoAdmin";
import { Aviso, CabeceraPanel, EstadoVacio } from "@/components/admin/ui";
import { puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { urlsFotos } from "@/lib/galeria/servidor";

export const metadata: Metadata = { title: "Fotos por revisar" };

/** Cola de revisión: solo el administrador nacional publica fotos. */
export default async function RevisionFotos() {
  const { supabase, perfil } = await exigirModulo("galeria");
  if (!puedePublicar(perfil)) redirect("/admin/galeria");
  const { data, error } = await supabase.from("fotos")
    .select("*, album:albumes(titulo), espacio:espacios(nombre)")
    .eq("estado", "pendiente").order("creado_en").limit(120);
  const fotos = data ?? [];
  const urls = await urlsFotos(supabase, fotos);
  const sinAutorizacion = fotos.filter((f) => f.menores_identificables && !f.consentimiento_confirmado).length;

  return (
    <div className="grid gap-7">
      <Link href="/admin/galeria" className="enlace w-fit"><span aria-hidden="true">←</span> Galería</Link>
      <CabeceraPanel titulo="Fotos por revisar" bajada="Revisa cada foto con la lista de control. Solo las que apruebes pasan al sitio público." />
      {error && <Aviso tono="error">No se pudieron cargar las fotos. Recarga la página.</Aviso>}
      {sinAutorizacion > 0 && (
        <Aviso titulo={`${sinAutorizacion} con menores sin autorización confirmada`}>
          No se pueden publicar hasta confirmar la autorización de las familias. Si no la hay, no las apruebes.
        </Aviso>
      )}
      {fotos.length === 0 ? (
        <EstadoVacio titulo="No hay fotos pendientes" icono="archivo">Cuando una rama suba fotos aparecerán aquí.</EstadoVacio>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {fotos.map((f) => (
            <FotoAdmin key={f.id} esAdmin puedeEditar f={{
              id: f.id, mini: urls.get(f.id)?.mini ?? null, grande: urls.get(f.id)?.grande ?? null,
              texto_alternativo: f.texto_alternativo, titulo: f.titulo, descripcion: f.descripcion, tomada_en: f.tomada_en,
              destacada: f.destacada, estado: f.estado, menores_identificables: f.menores_identificables,
              consentimiento_confirmado: f.consentimiento_confirmado, politica_revisada: f.politica_revisada,
              motivo_rechazo: f.motivo_rechazo, album: f.album?.titulo ?? "Portada o imagen de evento", espacio: f.espacio?.nombre ?? f.espacio_id,
            }} />
          ))}
        </ul>
      )}
    </div>
  );
}
