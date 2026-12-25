"use server";

import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/lib/admin/formulario";
import { exigirSesion, registrarActividad } from "@/lib/admin/sesion";
import { erroresPorCampo, esquemaCambioContrasena, leerFormulario } from "@/lib/admin/validacion";
import { clienteAnonimo } from "@/lib/supabase/servidor";

export async function cerrarSesion() {
  const { supabase, perfil } = await exigirSesion();
  await registrarActividad(perfil, "cerrar_sesion", "sesion");
  await supabase.auth.signOut({ scope: "local" }); // solo este dispositivo
  redirect("/admin/ingresar?aviso=sesion-cerrada");
}

export async function cambiarContrasena(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const { supabase, perfil } = await exigirSesion();
  const r = esquemaCambioContrasena.safeParse(leerFormulario(datos, ["actual", "contrasena", "confirmacion"]));
  if (!r.success) return { errores: erroresPorCampo(r.error) };

  // Se comprueba la contraseña actual con un cliente aparte, sin tocar la sesión abierta.
  const verificador = clienteAnonimo();
  const { error: incorrecta } = await verificador.auth.signInWithPassword({ email: perfil.correo, password: r.data.actual });
  if (incorrecta) return { errores: { actual: "La contraseña actual no es correcta." } };
  await verificador.auth.signOut({ scope: "local" }); // descarta esa sesión de verificación

  const { error } = await supabase.auth.updateUser({ password: r.data.contrasena });
  if (error) {
    if (error.code === "weak_password") return { errores: { contrasena: "Esa contraseña es demasiado débil. Prueba con una más larga." } };
    return { error: "No se pudo cambiar la contraseña. Vuelve a intentarlo." };
  }
  await registrarActividad(perfil, "cambiar_contrasena", "sesion");
  return { ok: "Tu contraseña se cambió. La próxima vez inicia sesión con la nueva." };
}
