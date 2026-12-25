"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { mensajeError } from "@/lib/admin/errores";
import type { EstadoFormulario } from "@/lib/admin/formulario";
import { gestionaEspacio, puedePublicar, revisionFotoCompleta } from "@/lib/admin/permisos";
import { exigirModulo, registrarActividad } from "@/lib/admin/sesion";
import {
  CAMPOS_ALBUM, CAMPOS_FOTO, erroresPorCampo, esquemaAlbum, esquemaFoto, esquemaId, esquemaRevisionFoto, esquemaSubida,
  leerFormulario,
} from "@/lib/admin/validacion";
import { ImagenNoValida, MAX_BYTES_SUBIDA, procesarImagen } from "@/lib/galeria/imagenes";
import { borrarArchivos, guardarArchivos, publicarArchivos, retirarArchivos, urlsFotos } from "@/lib/galeria/servidor";
import { clienteServicio } from "@/lib/supabase/servicio";

// Privacidad: toda foto entra «pendiente» al depósito privado. Solo el administrador nacional la
// aprueba, con la revisión de privacidad completa; recién entonces pasa al depósito público.

/** Las fotos cambian álbumes, portadas de publicaciones e imágenes de eventos en el sitio. */
function invalidarSitio() {
  updateTag("galeria");
  updateTag("publicaciones");
  updateTag("eventos");
}

export async function guardarAlbum(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("galeria");
  const entrada = leerFormulario(datos, CAMPOS_ALBUM);
  const r = esquemaAlbum.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };
  const { id, ...fila } = r.data;
  if (!id && !gestionaEspacio(perfil, fila.espacio_id)) {
    return { errores: { espacio_id: "No puedes crear álbumes en ese espacio." }, valores: entrada };
  }
  // El espacio de un álbum no cambia (lo fija el trigger); se ignora al editar.
  const { data, error } = id
    ? await supabase.from("albumes").update({ titulo: fila.titulo, descripcion: fila.descripcion, fecha: fila.fecha, evento_id: fila.evento_id })
      .eq("id", id).select("id").maybeSingle()
    : await supabase.from("albumes").insert(fila).select("id").single();
  if (error) {
    if (error.code === "42501") return { errores: { evento_id: "Ese evento pertenece a otro espacio." }, valores: entrada };
    return { error: mensajeError(error) ?? undefined, valores: entrada };
  }
  if (!data) return { error: "No tienes permiso para editar este álbum.", valores: entrada };
  updateTag("galeria");
  redirect(`/admin/galeria/${data.id}?aviso=${id ? "guardado" : "creado"}`);
}

export async function eliminarAlbum(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase } = await exigirModulo("galeria");
  const r = esquemaId.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Álbum no válido." };
  const { data: fotos } = await supabase.from("fotos").select("id, espacio_id").eq("album_id", r.data.id);
  const { data, error } = await supabase.from("albumes").delete().eq("id", r.data.id).select("id");
  if (error) return { error: mensajeError(error, "eliminar") ?? undefined };
  if (!data?.length) return { error: "No puedes eliminar este álbum: tiene fotos publicadas. Pide al nivel nacional que las retire." };
  await borrarArchivos(fotos ?? []); // las filas se borraron en cascada; ahora los archivos
  invalidarSitio();
  redirect("/admin/galeria?aviso=album-eliminado");
}

export interface ResultadoSubida { error?: string; foto?: { id: string; mini: string | null; texto: string } }

/** Recibe UNA foto (el navegador las manda de a una, ya reducidas) y la guarda como pendiente. */
export async function subirFoto(datos: FormData): Promise<ResultadoSubida> {
  const { supabase, perfil } = await exigirModulo("galeria");
  const archivo = datos.get("archivo");
  if (!(archivo instanceof File) || archivo.size === 0) return { error: "Elige una foto." };
  if (archivo.size > MAX_BYTES_SUBIDA) return { error: "La foto pesa más de 6 MB." };
  const r = esquemaSubida.safeParse(leerFormulario(datos,
    ["album_id", "espacio_id", "texto_alternativo", "menores_identificables", "consentimiento_confirmado"]));
  if (!r.success) return { error: Object.values(erroresPorCampo(r.error))[0] };
  const d = r.data;

  let espacio = d.espacio_id;
  if (d.album_id) {
    const { data: album } = await supabase.from("albumes").select("espacio_id").eq("id", d.album_id).maybeSingle();
    if (!album) return { error: "El álbum no existe o no tienes acceso." };
    espacio = album.espacio_id;
  }
  if (!gestionaEspacio(perfil, espacio)) return { error: "No puedes subir fotos a ese espacio." };

  let imagen: Awaited<ReturnType<typeof procesarImagen>>;
  try {
    imagen = await procesarImagen(Buffer.from(await archivo.arrayBuffer()));
  } catch (e) {
    if (e instanceof ImagenNoValida) return { error: e.message };
    console.error("Procesar foto", e);
    return { error: "No se pudo procesar la foto." };
  }

  const id = randomUUID();
  const { error } = await supabase.from("fotos").insert({
    id, espacio_id: espacio, album_id: d.album_id, texto_alternativo: d.texto_alternativo,
    ancho: imagen.ancho, alto: imagen.alto, bytes: imagen.bytes,
    menores_identificables: d.menores_identificables, consentimiento_confirmado: d.consentimiento_confirmado,
  });
  if (error) return { error: mensajeError(error, "guardar la foto") ?? undefined };
  try {
    await guardarArchivos(supabase, { id, espacio_id: espacio }, { grande: imagen.grande, mini: imagen.mini });
  } catch (e) {
    console.error(e);
    await supabase.from("fotos").delete().eq("id", id);
    return { error: "No se pudo guardar la foto en el almacenamiento. Vuelve a intentarlo." };
  }
  const urls = await urlsFotos(supabase, [{ id, espacio_id: espacio, estado: "pendiente" }]);
  return { foto: { id, mini: urls.get(id)?.mini ?? null, texto: d.texto_alternativo } };
}

/** Deja una sola línea en la bitácora por cada tanda de fotos subidas. */
export async function registrarSubida(cantidad: number, albumId: string | null) {
  const { supabase, perfil } = await exigirModulo("galeria");
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 500) return;
  let titulo = "imágenes sueltas";
  if (albumId) {
    const { data } = await supabase.from("albumes").select("titulo").eq("id", albumId).maybeSingle();
    if (!data) return;
    titulo = data.titulo;
  }
  await registrarActividad(perfil, "subir_fotos", "albumes", albumId, { titulo, cantidad: String(cantidad) });
}

export async function editarFoto(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase } = await exigirModulo("galeria");
  const entrada = leerFormulario(datos, CAMPOS_FOTO);
  const r = esquemaFoto.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };
  const { id, ...cambios } = r.data;
  const { data, error } = await supabase.from("fotos").update(cambios).eq("id", id).select("id, estado").maybeSingle();
  if (error) return { error: mensajeError(error) ?? undefined, valores: entrada };
  if (!data) return { error: "No puedes editar esta foto (si ya está publicada, solo el nivel nacional la cambia).", valores: entrada };
  if (data.estado === "aprobada") invalidarSitio(); else refresh();
  return { ok: data.estado === "pendiente" ? "Guardado. La foto queda pendiente de revisión." : "Cambios guardados." };
}

export async function revisarFoto(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirModulo("galeria");
  if (!puedePublicar(perfil)) return { error: "Solo el administrador nacional revisa y publica fotos." };
  const entrada = leerFormulario(datos, ["id", "decision", "politica_revisada", "menores_identificables", "consentimiento_confirmado", "motivo"]);
  const r = esquemaRevisionFoto.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };
  const d = r.data;
  const { data: foto } = await supabase.from("fotos").select("id, espacio_id, estado").eq("id", d.id).maybeSingle();
  if (!foto) return { error: "La foto no existe." };

  const privacidad = {
    politica_revisada: d.politica_revisada, menores_identificables: d.menores_identificables,
    consentimiento_confirmado: d.consentimiento_confirmado,
  };
  if (d.decision === "aprobar") {
    const falta = revisionFotoCompleta({ politicaRevisada: d.politica_revisada, menoresIdentificables: d.menores_identificables,
      consentimientoConfirmado: d.consentimiento_confirmado });
    if (falta) return { error: falta, valores: entrada };
    // Primero la base (con la sesión: RLS y el check de privacidad deciden), después los archivos.
    const { error } = await supabase.from("fotos").update({ ...privacidad, estado: "aprobada" }).eq("id", d.id);
    if (error) return { error: mensajeError(error) ?? undefined, valores: entrada };
    if (foto.estado !== "aprobada") {
      try {
        await publicarArchivos(foto);
      } catch (e) {
        console.error(e);
        await clienteServicio().from("fotos").update({ estado: foto.estado }).eq("id", d.id);
        return { error: "No se pudo publicar el archivo. La foto sigue sin publicar; vuelve a intentarlo." };
      }
    }
  } else {
    // Retirar o rechazar: el archivo sale del depósito público ANTES de cambiar la base.
    if (foto.estado === "aprobada") {
      try {
        await retirarArchivos(foto);
      } catch (e) {
        console.error(e);
        return { error: "No se pudo retirar el archivo. Vuelve a intentarlo." };
      }
    }
    const cambio = d.decision === "rechazar"
      ? { ...privacidad, estado: "rechazada" as const, motivo_rechazo: d.motivo }
      : { ...privacidad, estado: "pendiente" as const };
    const { error } = await supabase.from("fotos").update(cambio).eq("id", d.id);
    if (error) {
      if (foto.estado === "aprobada") await publicarArchivos(foto).catch(console.error);
      return { error: mensajeError(error) ?? undefined, valores: entrada };
    }
  }
  invalidarSitio();
  refresh();
  return { ok: { aprobar: "Foto publicada.", rechazar: "Foto no aprobada.", retirar: "Foto retirada del sitio público." }[d.decision] };
}

export async function eliminarFoto(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase } = await exigirModulo("galeria");
  const r = esquemaId.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Foto no válida." };
  const { data, error } = await supabase.from("fotos").delete().eq("id", r.data.id).select("id, espacio_id, estado");
  if (error) return { error: mensajeError(error, "eliminar") ?? undefined };
  if (!data?.length) return { error: "No puedes eliminar esta foto (si está publicada, solo el nivel nacional puede)." };
  await borrarArchivos(data);
  if (data[0].estado === "aprobada") invalidarSitio(); else refresh();
  return { ok: "Foto eliminada." };
}
