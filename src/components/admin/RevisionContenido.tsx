"use client";

import { cancelarEvento, eliminarEvento, reactivarEvento, revisarEvento } from "@/app/admin/(panel)/calendario/acciones";
import { eliminarPublicacion, revisarPublicacion } from "@/app/admin/(panel)/publicaciones/acciones";
import type { EstadoContenido } from "@/lib/admin/permisos";
import AccionConfirmada from "./Confirmar";

/**
 * Acciones de revisión y de borrado de una publicación o un evento.
 * Solo se muestran las que corresponden; el servidor y la base vuelven a comprobar cada una.
 */
export default function RevisionContenido({ tipo, id, titulo, estado, esAdmin, puedeEliminar, puedeCancelar = false, cancelado = false }: {
  tipo: "publicacion" | "evento"; id: string; titulo: string; estado: EstadoContenido; esAdmin: boolean;
  puedeEliminar: boolean; puedeCancelar?: boolean; cancelado?: boolean;
}) {
  const revisar = tipo === "publicacion" ? revisarPublicacion : revisarEvento;
  const eliminar = tipo === "publicacion" ? eliminarPublicacion : eliminarEvento;
  const la = tipo === "publicacion" ? "la publicación" : "el evento";
  const visible = ["publicado", "programado"].includes(estado);
  return (
    <div className="flex flex-wrap gap-3">
      {esAdmin && ["en_revision", "borrador", "rechazado", "archivado"].includes(estado) && (
        <AccionConfirmada accion={revisar} campos={{ id, decision: "aprobar" }} boton="Aprobar y publicar" claseBoton="btn btn-principal"
          titulo={`¿Publicar «${titulo}»?`} confirmar="Sí, publicar"
          mensaje={tipo === "publicacion"
            ? <p>Se verá en el sitio. Si tiene una fecha de publicación futura, quedará programada hasta ese momento.</p>
            : <p>Aparecerá en el calendario del sitio, en la portada y en la página de su rama.</p>} />
      )}
      {esAdmin && estado === "en_revision" && (
        <AccionConfirmada accion={revisar} campos={{ id, decision: "rechazar" }} boton="Rechazar" titulo={`¿Rechazar ${la}?`}
          confirmar="Rechazar" peligro mensaje={<p>Quien la envió verá el motivo y podrá corregir y volver a enviar.</p>}
          motivo={{ etiqueta: "Motivo del rechazo", requerido: true, ayuda: "Explica qué hay que corregir." }} />
      )}
      {esAdmin && visible && (
        <AccionConfirmada accion={revisar} campos={{ id, decision: "archivar" }} boton="Retirar del sitio (archivar)" titulo={`¿Archivar ${la}?`}
          confirmar="Archivar" peligro mensaje={<p>Deja de verse en el sitio. Puedes volver a publicarla después.</p>} />
      )}
      {esAdmin && estado === "archivado" && (
        <AccionConfirmada accion={revisar} campos={{ id, decision: "devolver" }} boton="Volver a borrador" titulo="¿Volver a borrador?"
          confirmar="Volver a borrador" mensaje={<p>Podrá editarse otra vez antes de publicarla.</p>} />
      )}
      {puedeCancelar && (
        <AccionConfirmada accion={cancelarEvento} campos={{ id }} boton="Cancelar evento" titulo={`¿Cancelar «${titulo}»?`}
          confirmar="Sí, cancelar el evento" peligro
          mensaje={<p>Seguirá en el calendario marcado como <strong>cancelado</strong>, con el motivo, para que las familias se enteren.</p>}
          motivo={{ etiqueta: "Motivo de la cancelación", requerido: true, ayuda: "Se mostrará en el sitio." }} />
      )}
      {esAdmin && cancelado && (
        <AccionConfirmada accion={reactivarEvento} campos={{ id }} boton="Quitar cancelación" titulo="¿El evento sí se realizará?"
          confirmar="Quitar cancelación" mensaje={<p>Dejará de mostrarse como cancelado en el sitio.</p>} />
      )}
      {puedeEliminar && (
        <AccionConfirmada accion={eliminar} campos={{ id }} boton="Eliminar" titulo={`¿Eliminar ${la}?`} confirmar="Sí, eliminar" peligro
          mensaje={<p>Se borra definitivamente. No se puede deshacer.{visible ? " También desaparece del sitio." : ""}</p>} />
      )}
    </div>
  );
}
