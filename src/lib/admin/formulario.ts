// Respuesta de las Server Actions de formularios del panel (useActionState).
export interface EstadoFormulario {
  error?: string;
  errores?: Record<string, string>;
  ok?: string;
  /** Enlace de acceso de un solo uso, para mostrarlo una vez al administrador. */
  enlace?: string;
  /** Lo que la persona escribió, para no perderlo si hay un error. */
  valores?: Record<string, string | undefined>;
}

export const sinEstado: EstadoFormulario = {};
