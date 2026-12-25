import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AccionConfirmada from "@/components/admin/Confirmar";
import FotoAdmin from "@/components/admin/FotoAdmin";
import { FormularioAlbum } from "@/components/admin/FormulariosContenido";
import SubirFotos from "@/components/admin/SubirFotos";
import { Aviso, CabeceraPanel, EstadoVacio, fechaCorta } from "@/components/admin/ui";
import { aviso, espaciosActivos } from "@/lib/admin/contenido";
import { gestionaEspacio, puedeEditarFoto, puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { urlsFotos } from "@/lib/galeria/servidor";
import { eliminarAlbum } from "../acciones";

export const metadata: Metadata = { title: "Álbum" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PaginaAlbum({ params, searchParams }: PageProps<"/admin/galeria/[id]">) {
  const { supabase, perfil } = await exigirModulo("galeria");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: a } = await supabase.from("albumes")
    .select("*, espacio:espacios(nombre), evento:eventos(titulo), fotos(*)")
    .eq("id", id).order("destacada", { referencedTable: "fotos", ascending: false })
    .order("creado_en", { referencedTable: "fotos" }).maybeSingle();
  if (!a) notFound();

  const esAdmin = puedePublicar(perfil);
  const gestiona = gestionaEspacio(perfil, a.espacio_id);
  const urls = await urlsFotos(supabase, a.fotos);
  const [espacios, { data: eventos }] = gestiona ? await Promise.all([
    espaciosActivos(supabase),
    supabase.from("eventos").select("id, titulo, espacio_id, inicia_en").order("inicia_en", { ascending: false }).limit(200),
  ]) : [[], { data: [] }];
  const mensaje = aviso((await searchParams).aviso);
  const publicadas = a.fotos.filter((f) => f.estado === "aprobada").length;

  return (
    <div className="grid gap-7">
      <Link href="/admin/galeria" className="enlace w-fit"><span aria-hidden="true">←</span> Galería</Link>
      <CabeceraPanel titulo={a.titulo} bajada={[a.espacio?.nombre, fechaCorta(a.fecha), a.evento?.titulo].filter(Boolean).join(" · ")}>
        {publicadas > 0 && <Link href={`/galeria/${a.id}`} className="btn btn-secundario">Ver en el sitio ↗</Link>}
      </CabeceraPanel>
      {mensaje && <Aviso tono="exito">{mensaje}</Aviso>}
      {publicadas === 0 && a.fotos.length > 0 && <Aviso>El álbum aparecerá en el sitio cuando tenga al menos una foto aprobada.</Aviso>}

      {gestiona && <SubirFotos albumId={a.id} espacioId={a.espacio_id} tituloAlbum={a.titulo} />}

      <section aria-labelledby="fotos-album" className="grid gap-4">
        <h2 id="fotos-album" className="titulo-bloque text-xl">Fotos ({a.fotos.length})</h2>
        {a.fotos.length === 0 ? (
          <EstadoVacio titulo="Este álbum todavía no tiene fotos" icono="archivo">Súbelas con el formulario de arriba.</EstadoVacio>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {a.fotos.map((f) => (
              <FotoAdmin key={f.id} esAdmin={esAdmin} puedeEditar={puedeEditarFoto(perfil, f)} f={{
                id: f.id, mini: urls.get(f.id)?.mini ?? null, grande: urls.get(f.id)?.grande ?? null,
                texto_alternativo: f.texto_alternativo, titulo: f.titulo, descripcion: f.descripcion, tomada_en: f.tomada_en,
                destacada: f.destacada, estado: f.estado, menores_identificables: f.menores_identificables,
                consentimiento_confirmado: f.consentimiento_confirmado, politica_revisada: f.politica_revisada,
                motivo_rechazo: f.motivo_rechazo, album: null, espacio: a.espacio?.nombre ?? a.espacio_id,
              }} />
            ))}
          </ul>
        )}
      </section>

      {gestiona && (
        <details className="tarjeta p-5">
          <summary className="cursor-pointer font-bold text-scout">Editar datos del álbum</summary>
          <div className="mt-5">
            <FormularioAlbum espacioFijo espacios={espacios} eventos={eventos ?? []} inicial={{
              id: a.id, titulo: a.titulo, descripcion: a.descripcion, fecha: a.fecha, espacio_id: a.espacio_id, evento_id: a.evento_id,
            }} />
          </div>
          {(esAdmin || publicadas === 0) && (
            <div className="mt-6 border-t border-borde pt-5">
              <AccionConfirmada accion={eliminarAlbum} campos={{ id: a.id }} peligro boton="Eliminar álbum" confirmar="Sí, eliminar el álbum"
                titulo="¿Eliminar el álbum y todas sus fotos?"
                mensaje={<p>Se borran {a.fotos.length} fotos del panel{publicadas ? " y del sitio" : ""}. No se puede deshacer.</p>} />
            </div>
          )}
        </details>
      )}
    </div>
  );
}
