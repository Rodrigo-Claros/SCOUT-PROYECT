// Validación de los formularios del panel (se ejecuta siempre en el servidor).
import { z } from "zod";
import { instanteDesdeLocalSV } from "../fecha-sv.ts";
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

// ── Contenido ───────────────────────────────────────────────────────────────────────

const texto = (min: number, max: number, vacio: string) => z.string({ error: vacio }).trim()
  .min(min, { error: min <= 1 ? vacio : `Usa al menos ${min} caracteres.` })
  .max(max, { error: `Usa como máximo ${max} caracteres.` });
const idEspacio = z.string({ error: "Elige la rama u organización." }).trim()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { error: "Elige la rama u organización." });
const uuidOpcional = z.string().trim().optional().transform((v) => v || null)
  .pipe(z.uuid({ error: "Selección no válida." }).nullable());
const fecha = (mensaje: string) => z.string({ error: mensaje }).regex(/^\d{4}-\d{2}-\d{2}$/, { error: mensaje })
  .refine((v) => !Number.isNaN(new Date(`${v}T12:00:00Z`).getTime()) && new Date(`${v}T12:00:00Z`).toISOString().startsWith(v),
    { error: mensaje });
const fechaOpcional = (mensaje: string) => z.string().trim().optional().transform((v) => v || null)
  .pipe(fecha(mensaje).nullable());
const horaOpcional = z.string().trim().optional().transform((v) => (v ? v.slice(0, 5) : null))
  .pipe(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Escribe una hora válida." }).nullable());
const casilla = z.string().optional().transform((v) => v === "on" || v === "true" || v === "si");
// borrador · revision (enviar a aprobación) · publicar (solo admin) · guardar (conserva el estado actual)
const intencion = z.enum(["borrador", "revision", "publicar", "guardar"], { error: "Acción no válida." });
const urlSegura = z.string().trim().optional().transform((v) => v || null)
  .pipe(z.url({ protocol: /^https$/, error: "Escribe un enlace completo que empiece con https://" }).max(500).nullable());

export const CATEGORIAS_PUBLICACION = {
  noticia: "Noticia", convocatoria: "Convocatoria", comunicado: "Comunicado", cronica: "Crónica",
} as const;

export const CAMPOS_PUBLICACION = [
  "id", "titulo", "subtitulo", "resumen", "cuerpo", "categoria", "espacio_id", "portada_id", "publicado_en", "intencion",
] as const;

export const esquemaPublicacion = z.object({
  id: uuidOpcional,
  titulo: texto(3, 200, "Escribe el título."),
  subtitulo: opcional(200, "Usa como máximo 200 caracteres."),
  resumen: opcional(400, "Usa como máximo 400 caracteres."),
  cuerpo: opcional(50000, "El contenido es demasiado largo (máximo 50 000 caracteres)."),
  categoria: z.enum(Object.keys(CATEGORIAS_PUBLICACION) as [keyof typeof CATEGORIAS_PUBLICACION], { error: "Elige una categoría." }),
  espacio_id: idEspacio,
  portada_id: uuidOpcional,
  // Hora local de El Salvador; vacío = al aprobar.
  publicado_en: z.string().trim().optional().transform((v, ctx) => {
    if (!v) return null;
    const iso = instanteDesdeLocalSV(v);
    if (!iso) ctx.addIssue({ code: "custom", message: "Escribe una fecha y hora válidas." });
    return iso;
  }),
  intencion,
}).refine((d) => d.intencion === "borrador" || (d.resumen && d.cuerpo), {
  error: "Para enviar o publicar, escribe la descripción y el contenido.", path: ["cuerpo"],
});

export const CAMPOS_EVENTO = [
  "id", "titulo", "descripcion", "lugar", "inicia_en", "termina_en", "hora_inicio", "hora_fin", "espacio_id",
  "categoria", "imagen_id", "requiere_inscripcion", "inscripcion_url", "inscripcion_detalle", "inscripcion_hasta",
  "cupos", "intencion",
] as const;

export const CATEGORIAS_EVENTO_NACIONAL = ["nacional", "adultos", "todas", "internacional", "mundo-mejor",
  "manada", "scouts", "caminantes", "rovers", "red-jovenes"] as const;

export const esquemaEvento = z.object({
  id: uuidOpcional,
  titulo: texto(3, 200, "Escribe el nombre del evento."),
  descripcion: opcional(4000, "Usa como máximo 4000 caracteres."),
  lugar: opcional(200, "Usa como máximo 200 caracteres."),
  inicia_en: fecha("Elige la fecha de inicio."),
  termina_en: fecha("Elige la fecha de finalización."),
  hora_inicio: horaOpcional,
  hora_fin: horaOpcional,
  espacio_id: idEspacio,
  categoria: z.string().trim().optional().transform((v) => v || "nacional")
    .pipe(z.enum(CATEGORIAS_EVENTO_NACIONAL, { error: "Elige una categoría." })),
  imagen_id: uuidOpcional,
  requiere_inscripcion: casilla,
  inscripcion_url: urlSegura,
  inscripcion_detalle: opcional(600, "Usa como máximo 600 caracteres."),
  inscripcion_hasta: fechaOpcional("Escribe una fecha válida."),
  cupos: z.string().trim().optional().transform((v) => (v ? Number(v) : null))
    .pipe(z.number({ error: "Escribe un número." }).int({ error: "Escribe un número entero." })
      .min(1, { error: "Debe haber al menos 1 cupo." }).max(100000, { error: "Revisa el número de cupos." }).nullable()),
  intencion,
})
  .refine((d) => d.termina_en >= d.inicia_en, { error: "La finalización no puede ser antes del inicio.", path: ["termina_en"] })
  .refine((d) => d.termina_en > d.inicia_en || !d.hora_inicio || !d.hora_fin || d.hora_fin >= d.hora_inicio,
    { error: "La hora de finalización no puede ser antes del inicio.", path: ["hora_fin"] })
  .refine((d) => !d.requiere_inscripcion || d.inscripcion_url || d.inscripcion_detalle,
    { error: "Indica el enlace o cómo inscribirse.", path: ["inscripcion_detalle"] })
  .refine((d) => !d.inscripcion_hasta || d.inscripcion_hasta <= d.termina_en,
    { error: "El cierre de inscripción debe ser antes de que termine el evento.", path: ["inscripcion_hasta"] });

const motivo = z.string().trim().max(300, { error: "Usa como máximo 300 caracteres." }).optional().transform((v) => v || null);

export const esquemaRevision = z.object({
  id: z.uuid({ error: "Elemento no válido." }),
  decision: z.enum(["aprobar", "rechazar", "archivar", "devolver"], { error: "Acción no válida." }),
  motivo,
}).refine((d) => d.decision !== "rechazar" || (d.motivo && d.motivo.length >= 3),
  { error: "Explica el motivo para que puedan corregirlo.", path: ["motivo"] });

export const esquemaCancelacion = z.object({
  id: z.uuid({ error: "Evento no válido." }),
  motivo: z.string({ error: "Escribe el motivo." }).trim().min(3, { error: "Escribe el motivo de la cancelación." })
    .max(300, { error: "Usa como máximo 300 caracteres." }),
});

export const esquemaId = z.object({ id: z.uuid({ error: "Elemento no válido." }) });

// ── Galería ─────────────────────────────────────────────────────────────────────────

export const CAMPOS_ALBUM = ["id", "titulo", "descripcion", "fecha", "espacio_id", "evento_id"] as const;
export const esquemaAlbum = z.object({
  id: uuidOpcional,
  titulo: texto(3, 160, "Escribe el título del álbum."),
  descripcion: opcional(1000, "Usa como máximo 1000 caracteres."),
  fecha: fecha("Elige la fecha de la actividad."),
  espacio_id: idEspacio,
  evento_id: uuidOpcional,
});

const menores = z.enum(["si", "no"], { error: "Indica si aparecen menores identificables." }).transform((v) => v === "si");

export const CAMPOS_FOTO = ["id", "texto_alternativo", "titulo", "descripcion", "tomada_en", "destacada",
  "menores_identificables", "consentimiento_confirmado"] as const;
export const esquemaFoto = z.object({
  id: z.uuid({ error: "Foto no válida." }),
  texto_alternativo: texto(3, 300, "Describe la foto para quien no la puede ver."),
  titulo: opcional(160, "Usa como máximo 160 caracteres."),
  descripcion: opcional(600, "Usa como máximo 600 caracteres."),
  tomada_en: fechaOpcional("Escribe una fecha válida."),
  destacada: casilla,
  menores_identificables: menores,
  consentimiento_confirmado: casilla,
});

/** Datos que acompañan cada archivo al subirlo. */
export const esquemaSubida = z.object({
  album_id: uuidOpcional,
  espacio_id: idEspacio,
  texto_alternativo: texto(3, 300, "Describe la foto para quien no la puede ver."),
  menores_identificables: menores,
  consentimiento_confirmado: casilla,
});

export const esquemaRevisionFoto = z.object({
  id: z.uuid({ error: "Foto no válida." }),
  decision: z.enum(["aprobar", "rechazar", "retirar"], { error: "Acción no válida." }),
  politica_revisada: casilla,
  menores_identificables: menores,
  consentimiento_confirmado: casilla,
  motivo,
}).refine((d) => d.decision !== "rechazar" || (d.motivo && d.motivo.length >= 3),
  { error: "Explica el motivo del rechazo.", path: ["motivo"] });

/** "Campamento Nacional 2027: ¡inscripciones!" → "campamento-nacional-2027-inscripciones". */
export function crearSlug(titulo: string) {
  const base = titulo.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/g, "");
  return base || "publicacion";
}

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
