"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/lib/admin/formulario";
import { destinoSeguro } from "@/lib/admin/permisos";
import { exigirSesion, origenSitio, registrarActividad } from "@/lib/admin/sesion";
import {
  erroresPorCampo, esquemaConfirmar, esquemaIngreso, esquemaNuevaContrasena, esquemaRecuperar, leerFormulario,
} from "@/lib/admin/validacion";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteAnonimo, clienteSesion } from "@/lib/supabase/servidor";

const NO_CONFIGURADO: EstadoFormulario = { error: "El panel todavía no está conectado a la base de datos. Revisa las variables de entorno." };

export async function iniciarSesion(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  if (!supabaseConfigurado()) return NO_CONFIGURADO;
  const entrada = leerFormulario(datos, ["correo", "contrasena"]);
  const valores = { correo: entrada.correo };
  const r = esquemaIngreso.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores };

  const supabase = await clienteSesion();
  const { data, error } = await supabase.auth.signInWithPassword({ email: r.data.correo, password: r.data.contrasena });
  if (error || !data.user) {
    if (error?.code === "user_banned") return { error: "Esta cuenta está desactivada. Escribe al administrador nacional.", valores };
    if (error?.status === 429) return { error: "Demasiados intentos. Espera unos minutos y vuelve a probar.", valores };
    // Mismo mensaje si el correo no existe o la contraseña es incorrecta: no revela qué cuentas hay.
    return { error: "El correo o la contraseña no son correctos.", valores };
  }

  const { data: perfil } = await supabase.from("perfiles")
    .select("id, nombre, espacio_id, activo").eq("id", data.user.id).maybeSingle();
  if (!perfil?.activo) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene acceso al panel. Escribe al administrador nacional.", valores };
  }
  await registrarActividad(perfil, "iniciar_sesion", "sesion");
  redirect(destinoSeguro(await siguienteDesdeReferer()));
}

/** La página de ingreso guarda en ?siguiente= adónde quería ir la persona; se lee de la página que envió el formulario. */
async function siguienteDesdeReferer() {
  const referer = (await headers()).get("referer");
  if (!referer) return null;
  try {
    return new URL(referer).searchParams.get("siguiente");
  } catch {
    return null;
  }
}

export async function solicitarRecuperacion(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  if (!supabaseConfigurado()) return NO_CONFIGURADO;
  const entrada = leerFormulario(datos, ["correo"]);
  const r = esquemaRecuperar.safeParse(entrada);
  if (!r.success) return { errores: erroresPorCampo(r.error), valores: entrada };

  const { error } = await clienteAnonimo().auth.resetPasswordForEmail(r.data.correo, {
    redirectTo: `${await origenSitio()}/admin/confirmar`,
  });
  if (error?.status === 429) return { error: "Ya se envió un correo hace poco. Espera unos minutos antes de pedir otro.", valores: entrada };
  if (error) console.error("Recuperación de contraseña", error.code, error.message);
  // Siempre la misma respuesta, exista o no la cuenta.
  return { ok: "Si el correo pertenece a una cuenta del panel, te llegará un enlace para crear una contraseña nueva. Revisa también la carpeta de correo no deseado." };
}

/** El enlace del correo abre una página con un botón: así los filtros de correo no gastan el enlace al revisarlo. */
export async function confirmarEnlace(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  if (!supabaseConfigurado()) return NO_CONFIGURADO;
  const r = esquemaConfirmar.safeParse(leerFormulario(datos, ["token_hash", "type"]));
  if (!r.success) return { error: "El enlace no es válido. Pide uno nuevo." };
  const supabase = await clienteSesion();
  const { error } = await supabase.auth.verifyOtp({ token_hash: r.data.token_hash, type: r.data.type });
  if (error) return { error: "El enlace venció o ya se usó. Pide uno nuevo desde «¿Olvidaste tu contraseña?» o al administrador nacional." };
  redirect("/admin/restablecer");
}

export async function guardarContrasena(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirSesion();
  const r = esquemaNuevaContrasena.safeParse(leerFormulario(datos, ["contrasena", "confirmacion"]));
  if (!r.success) return { errores: erroresPorCampo(r.error) };
  const { error } = await supabase.auth.updateUser({ password: r.data.contrasena });
  if (error) {
    if (error.code === "same_password") return { errores: { contrasena: "Elige una contraseña distinta de la anterior." } };
    if (error.code === "weak_password") return { errores: { contrasena: "Esa contraseña es demasiado débil. Prueba con una más larga." } };
    return { error: "No se pudo guardar la contraseña. Vuelve a intentarlo." };
  }
  await registrarActividad(perfil, "cambiar_contrasena", "sesion");
  redirect("/admin?aviso=contrasena-guardada");
}
