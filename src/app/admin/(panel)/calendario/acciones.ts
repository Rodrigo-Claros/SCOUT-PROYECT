"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { mensajeError } from "@/lib/admin/errores";
import type { EstadoFormulario } from "@/lib/admin/formulario";
import { gestionaEspacio, puedeEditarContenido, puedePublicar, type EstadoContenido } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import {
  CAMPOS_EVENTO, erroresPorCampo, esquemaCancelacion, esquemaEvento, esquemaId, esquemaRevision, leerFormulario,
} from "@/lib/admin/validacion";

// Mismas capas que las publicaciones: sesión y permiso aquí, RLS y triggers en la base.
// Los eventos publicados aparecen en /calendario, la portada y la página de su rama (etiqueta «eventos»).

const ESTADO_POR_INTENCION = { borrador: "borrador", revision: "en_revision", publicar: "publicado" } as const;

export async function guardarEvento(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("calendario");
  const entrada = leerFormulario(datos, CAMPOS_EVENTO);
  const r = esquemaEvento.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };
  const d = r.data;
  const esAdmin = puedePublicar(perfil);

  if (!gestionaEspacio(perfil, d.espacio_id)) return { errores: { espacio_id: "No puedes crear eventos en ese espacio." }, valores: entrada };
  if (d.intencion === "publicar" && !esAdmin) return { error: "Solo el administrador nacional publica. Envíalo a revisión.", valores: entrada };

  let actual: { estado: EstadoContenido; espacio_id: string } | null = null;
  if (d.id) {
    const { data } = await supabase.from("eventos").select("estado, espacio_id").eq("id", d.id).maybeSingle();
    if (!data) return { error: "El evento no existe o no tienes acceso.", valores: entrada };
    if (!puedeEditarContenido(perfil, data)) return { error: "Este evento ya no se puede editar desde tu cuenta.", valores: entrada };
    actual = data;
  }
  if (d.intencion === "guardar" && !actual) return { error: "Acción no válida.", valores: entrada };
  const estado = d.intencion === "guardar" ? actual!.estado : ESTADO_POR_INTENCION[d.intencion];
  if (!esAdmin && !["borrador", "en_revision"].includes(estado)) return { error: "No puedes publicar directamente.", valores: entrada };

  const fila = {
    titulo: d.titulo, descripcion: d.descripcion, lugar: d.lugar, inicia_en: d.inicia_en, termina_en: d.termina_en,
    hora_inicio: d.hora_inicio, hora_fin: d.hora_fin, espacio_id: d.espacio_id, categoria: d.categoria,
    imagen_id: d.imagen_id, requiere_inscripcion: d.requiere_inscripcion,
    inscripcion_url: d.requiere_inscripcion ? d.inscripcion_url : null,
    inscripcion_detalle: d.requiere_inscripcion ? d.inscripcion_detalle : null,
    inscripcion_hasta: d.requiere_inscripcion ? d.inscripcion_hasta : null,
    cupos: d.requiere_inscripcion ? d.cupos : null,
    estado,
  };
  const { data, error } = actual
    ? await supabase.from("eventos").update(fila).eq("id", d.id!).select("id").maybeSingle()
    : await supabase.from("eventos").insert(fila).select("id").single();
  if (error) return { error: mensajeError(error) ?? undefined, valores: entrada };
  if (!data) return { error: "No tienes permiso para hacer este cambio.", valores: entrada };

  updateTag("eventos");
  redirect(`/admin/calendario/${data.id}?aviso=${{ borrador: "guardado", en_revision: "enviado", publicado: "publicado",
    programado: "publicado", rechazado: "guardado", archivado: "guardado" }[estado]}`);
}

export async function revisarEvento(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("calendario");
  if (!puedePublicar(perfil)) return { error: "Solo el administrador nacional aprueba o rechaza eventos." };
  const r = esquemaRevision.safeParse(leerFormulario(datos, ["id", "decision", "motivo"]));
  if (!r.success) return { errores: erroresPorCampo(r.error) };
  const { id, decision, motivo } = r.data;
  const cambio = {
    aprobar: { estado: "publicado" as const },
    rechazar: { estado: "rechazado" as const, motivo_rechazo: motivo },
    archivar: { estado: "archivado" as const },
    devolver: { estado: "borrador" as const },
  }[decision];
  const { data, error } = await supabase.from("eventos").update(cambio).eq("id", id).select("id").maybeSingle();
  if (error) return { error: mensajeError(error) ?? undefined };
  if (!data) return { error: "El evento no existe o no tienes acceso." };
  updateTag("eventos");
  redirect(`/admin/calendario/${id}?aviso=${{ aprobar: "publicado", rechazar: "rechazado", archivar: "archivado", devolver: "devuelto" }[decision]}`);
}

/** Cancelar lo puede hacer el espacio dueño del evento: la función de la base comprueba el permiso. */
export async function cancelarEvento(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase } = await exigirModulo("calendario");
  const r = esquemaCancelacion.safeParse(leerFormulario(datos, ["id", "motivo"]));
  if (!r.success) return { errores: erroresPorCampo(r.error) };
  const { error } = await supabase.rpc("cancelar_evento", { evento: r.data.id, motivo: r.data.motivo });
  if (error) return { error: mensajeError(error, "cancelar el evento") ?? undefined };
  updateTag("eventos");
  redirect(`/admin/calendario/${r.data.id}?aviso=cancelado`);
}

export async function reactivarEvento(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("calendario");
  if (!puedePublicar(perfil)) return { error: "Solo el administrador nacional puede reactivar un evento cancelado." };
  const r = esquemaId.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Evento no válido." };
  const { data, error } = await supabase.from("eventos").update({ cancelado: false, motivo_cancelacion: null })
    .eq("id", r.data.id).select("id").maybeSingle();
  if (error) return { error: mensajeError(error) ?? undefined };
  if (!data) return { error: "El evento no existe o no tienes acceso." };
  updateTag("eventos");
  redirect(`/admin/calendario/${r.data.id}?aviso=reactivado`);
}

export async function eliminarEvento(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase } = await exigirModulo("calendario");
  const r = esquemaId.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Evento no válido." };
  const { data, error } = await supabase.from("eventos").delete().eq("id", r.data.id).select("id");
  if (error) return { error: mensajeError(error, "eliminar") ?? undefined };
  if (!data?.length) return { error: "No puedes eliminar este evento." };
  updateTag("eventos");
  redirect("/admin/calendario?aviso=eliminado");
}
