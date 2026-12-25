import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteSesion } from "@/lib/supabase/servidor";
import { clienteServicio } from "@/lib/supabase/servicio";
import { puedeVerModulo, type Modulo, type Rol, type TipoEspacio } from "./permisos";

// Capa de acceso a datos (DAL): toda página y acción del panel empieza por exigirSesion()
// o exigirModulo(). El proxy solo redirige; la decisión de permisos se toma aquí y en RLS.

export interface Perfil {
  id: string;
  correo: string;
  nombre: string;
  cargo: string | null;
  rol: Rol;
  espacio_id: string;
  activo: boolean;
  espacio: { nombre: string; tipo: TipoEspacio } | null;
}

export const obtenerSesion = cache(async () => {
  if (!supabaseConfigurado()) return null;
  await io(); // la sesión se evalúa en cada petición (Supabase lee la hora para ver si venció)
  const supabase = await clienteSesion();
  // getUser() consulta al servidor de Auth: una cuenta bloqueada o borrada deja de valer al instante.
  const { data: { user }, error } = await supabase.auth.getUser();
  if (!user) return { supabase, usuario: null, perfil: null, bloqueada: error?.code === "user_banned" };
  const { data } = await supabase.from("perfiles")
    .select("id, correo, nombre, cargo, rol, espacio_id, activo, espacio:espacios(nombre, tipo)")
    .eq("id", user.id).maybeSingle();
  return { supabase, usuario: user, perfil: (data as Perfil | null), bloqueada: false };
});

export async function exigirSesion() {
  const sesion = await obtenerSesion();
  // El proxy ya mandó a iniciar sesión a quien no tiene cookie; si llega aquí sin sesión válida
  // (vencida, revocada o cuenta borrada), se limpian las cookies para no entrar en un bucle.
  if (!sesion) redirect("/admin/salir?motivo=sesion");
  // Cuenta bloqueada en Auth, sin perfil (nadie la dio de alta) o desactivada: se cierra la sesión.
  if (sesion.bloqueada || (sesion.usuario && !sesion.perfil?.activo)) redirect("/admin/salir?motivo=inactiva");
  if (!sesion.usuario || !sesion.perfil) redirect("/admin/salir?motivo=sesion");
  return { supabase: sesion.supabase, usuario: sesion.usuario, perfil: sesion.perfil };
}

export async function exigirModulo(modulo: Modulo) {
  const sesion = await exigirSesion();
  if (!puedeVerModulo(sesion.perfil.rol, modulo)) redirect("/admin?aviso=sin-permiso");
  return sesion;
}

/** Deja constancia de una acción hecha por el servidor (inicio de sesión, enlaces de acceso). */
export async function registrarActividad(actor: Pick<Perfil, "id" | "nombre" | "espacio_id">, accion: string,
  entidad: string, entidadId: string | null = null, detalle: Record<string, string> = {}) {
  try {
    await clienteServicio().from("actividad").insert({
      actor_id: actor.id, actor_nombre: actor.nombre, espacio_id: actor.espacio_id,
      accion, entidad, entidad_id: entidadId, detalle,
    });
  } catch (e) {
    console.error("No se pudo registrar la actividad", accion, e);
  }
}

/** Dirección pública del sitio, para armar los enlaces de acceso. */
export async function origenSitio() {
  const configurado = process.env.SITIO_URL?.replace(/\/$/, "");
  if (configurado) return configurado;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${protocolo}://${host}`;
}
