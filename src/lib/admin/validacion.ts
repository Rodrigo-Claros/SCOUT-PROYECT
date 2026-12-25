// Validación de los formularios del panel (se ejecuta siempre en el servidor).
import { z } from "zod";
import { ROLES } from "./permisos.ts";

const correo = z.string({ error: "Escribe un correo." }).trim().toLowerCase()
  .pipe(z.email({ error: "Escribe un correo válido, por ejemplo nombre@outlook.com." }));

/** Igual que la política de Supabase (supabase/config.jsonc): 10+ caracteres, mayúscula, minúscula y número. */
export const contrasenaSegura = z.string({ error: "Escribe una contraseña." })
  .min(10, { error: "Usa al menos 10 caracteres." })
  .max(72, { error: "Usa como máximo 72 caracteres." })
  .regex(/[a-z]/, { error: "Incluye al menos una letra minúscula." })
  .regex(/[A-Z]/, { error: "Incluye al menos una letra mayúscula." })
  .regex(/[0-9]/, { error: "Incluye al menos un número." });

const opcional = (max: number, mensaje: string) => z.string().trim().max(max, { error: mensaje })
  .transform((v) => (v === "" ? null : v)).nullable().optional().transform((v) => v ?? null);

export const esquemaIngreso = z.object({
  correo,
  contrasena: z.string({ error: "Escribe tu contraseña." }).min(1, { error: "Escribe tu contraseña." }),
});

export const esquemaRecuperar = z.object({ correo });

export const esquemaNuevaContrasena = z.object({
  contrasena: contrasenaSegura,
  confirmacion: z.string(),
}).refine((d) => d.contrasena === d.confirmacion, { error: "Las contraseñas no coinciden.", path: ["confirmacion"] });

export const esquemaCambioContrasena = z.object({
  actual: z.string().min(1, { error: "Escribe tu contraseña actual." }),
  contrasena: contrasenaSegura,
  confirmacion: z.string(),
}).refine((d) => d.contrasena === d.confirmacion, { error: "Las contraseñas no coinciden.", path: ["confirmacion"] })
  .refine((d) => d.contrasena !== d.actual, { error: "La contraseña nueva debe ser distinta de la actual.", path: ["contrasena"] });

const datosUsuario = {
  nombre: z.string({ error: "Escribe el nombre." }).trim()
    .min(2, { error: "Escribe el nombre completo." }).max(120, { error: "Usa como máximo 120 caracteres." }),
  cargo: opcional(120, "Usa como máximo 120 caracteres."),
  rol: z.enum(ROLES, { error: "Elige un rol." }),
  espacio_id: z.string({ error: "Elige la rama u organización." }).trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { error: "Elige la rama u organización." }),
};

export const esquemaNuevoUsuario = z.object({ ...datosUsuario, correo });
export const esquemaEditarUsuario = z.object({ ...datosUsuario, id: z.uuid({ error: "Cuenta no válida." }) });
export const esquemaIdUsuario = z.object({ id: z.uuid({ error: "Cuenta no válida." }) });

export const esquemaConfirmar = z.object({
  token_hash: z.string().min(10).max(200).regex(/^[A-Za-z0-9_\-]+$/),
  type: z.enum(["recovery", "invite", "magiclink", "email"]),
});

/** Errores por campo, listos para mostrar junto a cada control. */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const issue of error.issues) {
    const clave = String(issue.path[0] ?? "formulario");
    salida[clave] ??= issue.message;
  }
  return salida;
}

/** Convierte FormData en objeto plano (solo valores de texto). */
export function leerFormulario(datos: FormData, campos: readonly string[]) {
  return Object.fromEntries(campos.map((c) => {
    const v = datos.get(c);
    return [c, typeof v === "string" ? v : undefined];
  }));
}
