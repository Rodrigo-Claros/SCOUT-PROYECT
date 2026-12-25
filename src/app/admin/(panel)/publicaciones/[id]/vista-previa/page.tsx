import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticuloPublicacion from "@/components/ArticuloPublicacion";
import { Aviso } from "@/components/admin/ui";
import { estadoVisible } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { fechaSVDesdeInstante } from "@/lib/fecha-sv";
import { urlsFotos } from "@/lib/galeria/servidor";
import type { Noticia } from "@/types";

export const metadata: Metadata = { title: "Vista previa" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Así se verá la publicación en el sitio, con el mismo componente que usa /noticias/[slug]. */
export default async function VistaPrevia({ params }: PageProps<"/admin/publicaciones/[id]/vista-previa">) {
  const { supabase } = await exigirModulo("publicaciones");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: p } = await supabase.from("publicaciones")
    .select("id, titulo, subtitulo, resumen, cuerpo, categoria, estado, publicado_en, espacio:espacios(nombre), portada:fotos(id, espacio_id, estado, texto_alternativo, ancho, alto)")
    .eq("id", id).maybeSingle();
  if (!p) notFound();

  const urls = p.portada ? (await urlsFotos(supabase, [p.portada])).get(p.portada.id) : null;
  const portada = p.portada && urls?.grande && urls.mini
    ? { src: urls.grande, mini: urls.mini, alt: p.portada.texto_alternativo, ancho: p.portada.ancho, alto: p.portada.alto } : null;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/publicaciones/${p.id}`} className="enlace"><span aria-hidden="true">←</span> Volver a editar</Link>
        <p className="font-bold text-scout-oscuro">Vista previa: así se verá en el sitio</p>
      </div>
      {estadoVisible(p.estado, p.publicado_en) !== "publicado" && (
        <Aviso>Todavía no es pública. {p.portada && p.portada.estado !== "aprobada" && "La imagen de portada se verá cuando se apruebe."}</Aviso>
      )}
      <div className="overflow-hidden rounded-lg border-2 border-dashed border-scout bg-white">
        <ArticuloPublicacion migas={false} a={{
          titulo: p.titulo, subtitulo: p.subtitulo, resumen: p.resumen, cuerpo: p.cuerpo, tipo: p.categoria as Noticia["tipo"],
          fecha: p.publicado_en ? fechaSVDesdeInstante(p.publicado_en) : null, espacioNombre: p.espacio?.nombre ?? "", portada,
        }} />
      </div>
    </div>
  );
}
