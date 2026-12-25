"use server";

import { refresh } from "next/cache";
import type { EstadoFormulario } from "@/lib/admin/formulario";
import { DATOS_ROL, espacioCorrespondeARol, puedeCambiarCuenta, type Rol } from "@/lib/admin/permisos";
import { exigirModulo, origenSitio, registrarActividad } from "@/lib/admin/sesion";
import {
  erroresPorCampo, esquemaEditarUsuario, esquemaIdUsuario, esquemaNuevoUsuario, leerFormulario,
} from "@/lib/admin/validacion";
import { clienteAnonimo } from "@/lib/supabase/servidor";
import { clienteServicio } from "@/lib/supabase/servicio";

// Cada acción vuelve a comprobar que quien la llama es administrador nacional (exigirModulo),
// aunque el formulario solo se muestre a esa persona: una petición armada a mano también pasa por aquí.
// Los perfiles se escriben con la sesión del administrador, así que RLS también decide.
// La clave secreta solo se usa para la parte de Auth (crear cuenta, enlace, bloqueo).

type Sesion = Awaited<ReturnType<typeof exigirModulo>>;
const CAMPOS = ["nombre", "correo", "cargo", "rol", "espacio_id"] as const;

async function comprobarEspacio(sesion: Sesion, rol: Rol, espacioId: string) {
  const { data } = await sesion.supabase.from("espacios").select("tipo, activo").eq("id", espacioId).maybeSingle();
  if (!data || !data.activo) return "Elige una rama u organización de la lista.";
  if (!espacioCorrespondeARol(rol, data.tipo)) {
    return `Un ${DATOS_ROL[rol].nombre.toLowerCase()} debe asignarse a ${
      DATOS_ROL[rol].tipoEspacio === "rama" ? "una rama" : DATOS_ROL[rol].tipoEspacio === "organizacion" ? "una organización" : "el nivel nacional"}.`;
  }
  return null;
}

/** Enlace de un solo uso para crear contraseña. Vence según la configuración de Auth (1 hora). */
async function enlaceDeAcceso(correo: string) {
  const { data, error } = await clienteServicio().auth.admin.generateLink({ type: "recovery", email: correo });
  if (error || !data.properties?.hashed_token) throw error ?? new Error("Sin token");
  const url = new URL("/admin/confirmar", await origenSitio());
  url.searchParams.set("token_hash", data.properties.hashed_token);
  url.searchParams.set("type", "recovery");
  return url.toString();
}

function mensajeBase(error: { code?: string; message?: string } | null) {
  if (!error) return null;
  if (error.code === "23514" && error.message?.includes("administrador")) return "Debe quedar al menos un administrador nacional activo.";
  if (error.code === "23514") return "La combinación de rol y espacio no es válida.";
  if (error.code === "42501") return "No tienes permiso para hacer este cambio.";
  return "No se pudo guardar. Vuelve a intentarlo.";
}

export async function crearUsuario(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await exigirModulo("usuarios");
  const entrada = leerFormulario(datos, CAMPOS);
  const r = esquemaNuevoUsuario.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };
  const errorEspacio = await comprobarEspacio(sesion, r.data.rol, r.data.espacio_id);
  if (errorEspacio) return { errores: { espacio_id: errorEspacio }, valores: entrada };

  const servicio = clienteServicio();
  // La cuenta se crea sin contraseña: la persona la elige con el enlace de acceso.
  const { data: creada, error: errorAuth } = await servicio.auth.admin.createUser({
    email: r.data.correo, email_confirm: true, user_metadata: { nombre: r.data.nombre },
  });
  if (errorAuth || !creada.user) {
    if (errorAuth?.code === "email_exists") return { errores: { correo: "Ya existe una cuenta con ese correo." }, valores: entrada };
    console.error("Crear cuenta", errorAuth?.code, errorAuth?.message);
    return { error: "No se pudo crear la cuenta. Vuelve a intentarlo.", valores: entrada };
  }

  const { error: errorPerfil } = await sesion.supabase.from("perfiles").insert({
    id: creada.user.id, correo: r.data.correo, nombre: r.data.nombre, cargo: r.data.cargo,
    rol: r.data.rol, espacio_id: r.data.espacio_id,
  });
  if (errorPerfil) {
    await servicio.auth.admin.deleteUser(creada.user.id); // sin perfil no se deja la cuenta suelta
    return { error: mensajeBase(errorPerfil) ?? undefined, valores: entrada };
  }

  try {
    const enlace = await enlaceDeAcceso(r.data.correo);
    await registrarActividad(sesion.perfil, "generar_enlace", "perfiles", creada.user.id, { titulo: r.data.nombre });
    return { ok: `Se creó la cuenta de ${r.data.nombre}.`, enlace, valores: { id: creada.user.id, correo: r.data.correo } };
  } catch {
    return { ok: `Se creó la cuenta de ${r.data.nombre}, pero no se pudo generar el enlace de acceso. Genéralo desde su ficha.`,
      valores: { id: creada.user.id, correo: r.data.correo } };
  }
}

export async function editarUsuario(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await exigirModulo("usuarios");
  const entrada = leerFormulario(datos, ["id", "nombre", "cargo", "rol", "espacio_id"]);
  const r = esquemaEditarUsuario.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };

  const { data: actual } = await sesion.supabase.from("perfiles").select("rol, espacio_id").eq("id", r.data.id).maybeSingle();
  if (!actual) return { error: "No se encontró la cuenta." };
  const cambiaRol = actual.rol !== r.data.rol || actual.espacio_id !== r.data.espacio_id;
  if (cambiaRol && !puedeCambiarCuenta(sesion.perfil, r.data.id, "rol")) {
    return { error: "No puedes cambiar tu propio rol ni tu espacio. Pídeselo a otro administrador nacional.", valores: entrada };
  }
  const errorEspacio = await comprobarEspacio(sesion, r.data.rol, r.data.espacio_id);
  if (errorEspacio) return { errores: { espacio_id: errorEspacio }, valores: entrada };

  const { data: guardado, error } = await sesion.supabase.from("perfiles")
    .update({ nombre: r.data.nombre, cargo: r.data.cargo, rol: r.data.rol, espacio_id: r.data.espacio_id })
    .eq("id", r.data.id).select("id");
  if (error) return { error: mensajeBase(error) ?? undefined, valores: entrada };
  if (!guardado?.length) return { error: "No tienes permiso para editar esta cuenta." };
  refresh();
  return { ok: "Cambios guardados." };
}

export async function cambiarEstadoUsuario(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await exigirModulo("usuarios");
  const r = esquemaIdUsuario.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Cuenta no válida." };
  const activar = datos.get("activar") === "si";
  if (!puedeCambiarCuenta(sesion.perfil, r.data.id, "estado")) return { error: "No puedes desactivar tu propia cuenta." };

  const { data: guardado, error } = await sesion.supabase.from("perfiles")
    .update({ activo: activar }).eq("id", r.data.id).select("id");
  if (error) return { error: mensajeBase(error) ?? undefined };
  if (!guardado?.length) return { error: "No se encontró la cuenta." };

  // Además del perfil, se bloquea la cuenta en Auth: no podrá iniciar sesión ni renovar su sesión.
  const { error: errorAuth } = await clienteServicio().auth.admin.updateUserById(r.data.id, {
    ban_duration: activar ? "none" : "876000h",
  });
  refresh();
  if (errorAuth) {
    console.error("Bloqueo en Auth", errorAuth.code, errorAuth.message);
    return { error: activar
      ? "El perfil quedó activo, pero Auth no levantó el bloqueo. Vuelve a intentarlo."
      : "El perfil quedó desactivado (ya no tiene acceso), pero Auth no registró el bloqueo. Vuelve a intentarlo." };
  }
  return { ok: activar ? "La cuenta está activa otra vez." : "La cuenta quedó desactivada. Ya no puede entrar al panel." };
}

async function perfilParaAcceso(sesion: Sesion, id: string) {
  const { data } = await sesion.supabase.from("perfiles").select("id, correo, nombre, activo").eq("id", id).maybeSingle();
  return data;
}

export async function enviarCorreoAcceso(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await exigirModulo("usuarios");
  const r = esquemaIdUsuario.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Cuenta no válida." };
  const objetivo = await perfilParaAcceso(sesion, r.data.id);
  if (!objetivo) return { error: "No se encontró la cuenta." };
  if (!objetivo.activo) return { error: "Activa la cuenta antes de enviar un acceso." };

  const { error } = await clienteAnonimo().auth.resetPasswordForEmail(objetivo.correo, {
    redirectTo: `${await origenSitio()}/admin/confirmar`,
  });
  if (error) {
    console.error("Correo de acceso", error.code, error.message);
    return { error: error.status === 429
      ? "Se alcanzó el límite de correos. Espera un rato o usa «Generar enlace»."
      : "No se pudo enviar el correo. Usa «Generar enlace» y compártelo por un canal privado." };
  }
  await registrarActividad(sesion.perfil, "enviar_correo_acceso", "perfiles", objetivo.id, { titulo: objetivo.nombre });
  return { ok: `Se envió un enlace a ${objetivo.correo}. Vence en una hora.` };
}

export async function generarEnlaceAcceso(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await exigirModulo("usuarios");
  const r = esquemaIdUsuario.safeParse(leerFormulario(datos, ["id"]));
  if (!r.success) return { error: "Cuenta no válida." };
  const objetivo = await perfilParaAcceso(sesion, r.data.id);
  if (!objetivo) return { error: "No se encontró la cuenta." };
  if (!objetivo.activo) return { error: "Activa la cuenta antes de generar un acceso." };
  try {
    const enlace = await enlaceDeAcceso(objetivo.correo);
    await registrarActividad(sesion.perfil, "generar_enlace", "perfiles", objetivo.id, { titulo: objetivo.nombre });
    return { ok: "Enlace generado.", enlace };
  } catch (e) {
    console.error("Enlace de acceso", e);
    return { error: "No se pudo generar el enlace. Vuelve a intentarlo." };
  }
}
