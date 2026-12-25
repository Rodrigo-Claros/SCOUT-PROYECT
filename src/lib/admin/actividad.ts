// Frases legibles para la bitácora. Sin dependencias, para poder probarlas.

export interface FilaActividad {
  actor_nombre: string | null;
  accion: string;
  entidad: string;
  detalle: unknown;
}

const ENTIDADES: Record<string, string> = {
  publicaciones: "la publicación",
  eventos: "el evento",
  cursos: "el curso",
  inscripciones: "una inscripción",
  perfiles: "la cuenta de",
  albumes: "el álbum",
  fotos: "la foto",
};

const ESTADOS: Record<string, string> = {
  borrador: "Borrador", en_revision: "Pendiente de aprobación", programado: "Programado", publicado: "Publicado",
  rechazado: "Rechazado", archivado: "Archivado", pendiente: "Por revisar", aprobada: "Publicada", rechazada: "No aprobada",
  proximamente: "Próximamente", abierto: "Abierto", en_curso: "En curso", finalizado: "Finalizado",
  recibida: "Recibida", aceptada: "Aceptada", en_espera: "En espera", cancelada: "Cancelada",
};

const leer = (detalle: unknown, clave: string) =>
  detalle && typeof detalle === "object" && clave in detalle ? String((detalle as Record<string, unknown>)[clave]) : null;

export function describirActividad(a: FilaActividad): { quien: string; que: string } {
  const quien = a.actor_nombre ?? "El sistema";
  const titulo = leer(a.detalle, "titulo");
  const objeto = `${ENTIDADES[a.entidad] ?? a.entidad}${titulo ? ` «${titulo}»` : ""}`;
  const estado = leer(a.detalle, "estado");
  switch (a.accion) {
    case "iniciar_sesion": return { quien, que: "inició sesión" };
    case "cerrar_sesion": return { quien, que: "cerró sesión" };
    case "cambiar_contrasena": return { quien, que: "cambió su contraseña" };
    case "generar_enlace": return { quien, que: `generó un enlace de acceso para ${objeto}` };
    case "enviar_correo_acceso": return { quien, que: `envió un correo de acceso a ${objeto}` };
    case "crear": return { quien, que: `creó ${objeto}` };
    case "editar": return { quien, que: `editó ${objeto}` };
    case "eliminar": return { quien, que: `eliminó ${objeto}` };
    case "activar": return { quien, que: `activó ${objeto}` };
    case "desactivar": return { quien, que: `desactivó ${objeto}` };
    case "cambiar_rol": return { quien, que: `cambió el rol o el espacio de ${objeto}` };
    case "cancelar": return { quien, que: `canceló ${objeto}` };
    case "subir_fotos": return { quien, que: `subió ${leer(a.detalle, "cantidad") ?? "varias"} fotos a ${titulo === "imágenes sueltas" ? "la galería" : `el álbum «${titulo}»`}` };
    case "cambiar_estado":
      return { quien, que: `cambió ${objeto} a «${estado ? ESTADOS[estado] ?? estado : "otro estado"}»` };
    default: return { quien, que: `${a.accion.replaceAll("_", " ")} (${objeto})` };
  }
}
