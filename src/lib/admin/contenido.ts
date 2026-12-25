import "server-only";
import type { OpcionFoto } from "@/components/admin/SelectorFoto";
import { urlsFotos } from "@/lib/galeria/servidor";
import type { clienteSesion } from "@/lib/supabase/servidor";

type Cliente = Awaited<ReturnType<typeof clienteSesion>>;

/** Ramas y organizaciones activas (para los formularios). */
export async function espaciosActivos(supabase: Cliente) {
  const { data } = await supabase.from("espacios").select("id, nombre").eq("activo", true).order("nombre");
  return data ?? [];
}

/** Fotos para elegir portada o imagen de evento: las de su espacio y las ya publicadas (RLS decide). */
export async function fotosParaSelector(supabase: Cliente, incluir?: string | null): Promise<OpcionFoto[]> {
  const { data } = await supabase.from("fotos").select("id, espacio_id, estado, texto_alternativo")
    .neq("estado", "rechazada").order("creado_en", { ascending: false }).limit(60);
  let fotos = data ?? [];
  if (incluir && !fotos.some((f) => f.id === incluir)) {
    const { data: extra } = await supabase.from("fotos").select("id, espacio_id, estado, texto_alternativo").eq("id", incluir).maybeSingle();
    if (extra) fotos = [extra, ...fotos];
  }
  const urls = await urlsFotos(supabase, fotos);
  return fotos.map((f) => ({ id: f.id, mini: urls.get(f.id)?.mini ?? null, alt: f.texto_alternativo, estado: f.estado, espacio: f.espacio_id }));
}

/** Avisos tras una acción (?aviso=…): texto fijo, nunca lo que venga en la dirección. */
export const AVISOS: Record<string, string> = {
  guardada: "Se guardó la publicación.", enviada: "Se envió a revisión. El nivel nacional la aprobará o te dirá qué corregir.",
  publicada: "Publicada. Ya se ve en el sitio.", programada: "Programada. Aparecerá sola en la fecha indicada.",
  rechazada: "Se rechazó y se avisó el motivo.", archivada: "Se archivó: ya no se ve en el sitio.", devuelta: "Volvió a borrador.",
  eliminada: "Se eliminó la publicación.",
  guardado: "Se guardó el evento.", enviado: "Se envió a revisión. El nivel nacional lo aprobará o te dirá qué corregir.",
  publicado: "Publicado. Ya está en el calendario del sitio.", rechazado: "Se rechazó y se avisó el motivo.",
  archivado: "Se archivó: ya no se ve en el sitio.", devuelto: "Volvió a borrador.", cancelado: "Se canceló el evento. El sitio lo muestra como cancelado.",
  reactivado: "El evento ya no figura como cancelado.", eliminado: "Se eliminó el evento.",
  creado: "Se creó el álbum. Ahora sube las fotos.", "album-eliminado": "Se eliminó el álbum y sus fotos.",
};
export const aviso = (valor: unknown) => (typeof valor === "string" ? AVISOS[valor] : undefined);
