// Mensajes para los errores de la base, sin mostrar detalles técnicos.
export function mensajeError(error: { code?: string; message?: string } | null | undefined, accion = "guardar") {
  if (!error) return null;
  if (error.code === "42501") return "No tienes permiso para hacer este cambio.";
  if (error.code === "23514") return "Algún dato no cumple las reglas. Revisa el formulario.";
  if (error.code === "23503") return "Uno de los elementos elegidos ya no existe. Recarga la página.";
  if (error.code === "23505") return "Ya existe un elemento con esos datos.";
  console.error(`No se pudo ${accion}:`, error.code, error.message);
  return `No se pudo ${accion}. Vuelve a intentarlo.`;
}
