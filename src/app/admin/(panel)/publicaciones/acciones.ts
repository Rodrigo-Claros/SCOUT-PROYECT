"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { mensajeError } from "@/lib/admin/errores";
import type { EstadoFormulario } from "@/lib/admin/formulario";
import { gestionaEspacio, puedeEditarContenido, puedePublicar, type EstadoContenido } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import {
  CAMPOS_PUBLICACION, crearSlug, erroresPorCampo, esquemaId, esquemaPublicacion, esquemaRevision, leerFormulario,
} from "@/lib/admin/validacion";

// Cada acción vuelve a comprobar la sesión y el permiso; la base (RLS y triggers) lo comprueba otra vez.
// Después de un cambio se invalida la etiqueta «publicaciones»: el sitio público se actualiza solo.

const ESTADO_POR_INTENCION = { borrador: "borrador", revision: "en_revision", publicar: "publicado" } as const;

export async function guardarPublicacion(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("publicaciones");
  const entrada = leerFormulario(datos, CAMPOS_PUBLICACION);
  const r = esquemaPublicacion.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };
  const d = r.data;
  const esAdmin = puedePublicar(perfil);

  if (!gestionaEspacio(perfil, d.espacio_id)) return { errores: { espacio_id: "No puedes publicar en ese espacio." }, valores: entrada };
  if (d.intencion === "publicar" && !esAdmin) return { error: "Solo el administrador nacional publica. Envíala a revisión.", valores: entrada };

  let actual: { estado: EstadoContenido; espacio_id: string; titulo: string; publicado_en: string | null } | null = null;
  if (d.id) {
    const { data } = await supabase.from("publicaciones").select("estado, espacio_id, titulo, publicado_en").eq("id", d.id).maybeSingle();
    if (!data) return { error: "La publicación no existe o no tienes acceso.", valores: entrada };
    if (!puedeEditarContenido(perfil, data)) return { error: "Esta publicación ya no se puede editar desde tu cuenta.", valores: entrada };
    actual = data;
  }
  if (d.intencion === "guardar" && !actual) return { error: "Acción no válida.", valores: entrada };
  // «Guardar» conserva el estado (solo lo ve el admin en contenido publicado o archivado).
  const estado = d.intencion === "guardar" ? actual!.estado : ESTADO_POR_INTENCION[d.intencion];
  if (!esAdmin && !["borrador", "en_revision"].includes(estado)) return { error: "No puedes publicar directamente.", valores: entrada };

  const fila = {
    titulo: d.titulo, subtitulo: d.subtitulo, resumen: d.resumen, cuerpo: d.cuerpo, categoria: d.categoria,
    espacio_id: d.espacio_id, portada_id: d.portada_id, estado,
    // La fecha de publicación solo la decide el nivel nacional (el trigger la ignora para los demás).
    ...(esAdmin ? { publicado_en: d.publicado_en ?? (estado === "publicado" ? actual?.publicado_en ?? null : null) } : {}),
  };

  // La dirección (slug) se fija al publicar por primera vez; antes sigue al título.
  const nuevoSlug = !actual || (!actual.publicado_en && actual.titulo !== d.titulo);
  let id = d.id;
  for (let intento = 0; intento < 6; intento++) {
    const slug = intento === 0 ? crearSlug(d.titulo) : `${crearSlug(d.titulo)}-${intento + 1}`;
    const consulta = actual
      ? supabase.from("publicaciones").update({ ...fila, ...(nuevoSlug ? { slug } : {}) }).eq("id", d.id!).select("id").maybeSingle()
      : supabase.from("publicaciones").insert({ ...fila, slug }).select("id").single();
    const { data, error } = await consulta;
    if (error?.code === "23505" && nuevoSlug) continue; // ya existe esa dirección: se prueba con -2, -3…
    if (error) return { error: mensajeError(error) ?? undefined, valores: entrada };
    if (!data) return { error: "No tienes permiso para hacer este cambio.", valores: entrada };
    id = data.id;
    break;
  }
  if (!id) return { error: "No se pudo crear una dirección única. Cambia un poco el título.", valores: entrada };

  updateTag("publicaciones");
  const aviso = { borrador: "guardada", en_revision: "enviada", publicado: "publicada", programado: "publicada",
    rechazado: "guardada", archivado: "guardada" }[estado];
  redirect(`/admin/publicaciones/${id}?aviso=${aviso}`);
}

export async function revisarPublicacion(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("publicaciones");
  if (!puedePublicar(perfil)) return { error: "Solo el administrador nacional aprueba o rechaza publicaciones." };
  const r = esquemaRevision.safeParse(leerFormulario(datos, ["id", "decision", "motivo"]));
  if (!r.success) return { errores: erroresPorCampo(r.error) };
  const { id, decision, motivo } = r.data;
  const cambio = {
    aprobar: { estado: "publicado" as const },
    rechazar: { estado: "rechazado" as const, motivo_rechazo: motivo },
    archivar: { estado: "archivado" as const },
    devolver: { estado: "borrador" as const },
  }[decision];
  const { data, error } = await supabase.from("publicaciones").update(cambio).eq("id", id).select("id, estado").maybeSingle();
  if (error) return { error: mensajeError(error) ?? undefined };
  if (!data) return { error: "La publicación no existe o no tienes acceso." };
  updateTag("publicaciones");
  redirect(`/admin/publicaciones/${id}?aviso=${{ aprobar: data.estado === "programado" ? "programada" : "publicada",
    rechazar: "rechazada", archivar: "archivada", devolver: "devuelta" }[decision]}`);
}

export async function eliminarPublicacion(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase } = await exigirModulo("publicaciones");
  const r = esquemaId.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Publicación no válida." };
  const { data, error } = await supabase.from("publicaciones").delete().eq("id", r.data.id).select("id");
  if (error) return { error: mensajeError(error, "eliminar") ?? undefined };
  if (!data?.length) return { error: "No puedes eliminar esta publicación." };
  updateTag("publicaciones");
  redirect("/admin/publicaciones?aviso=eliminada");
}
