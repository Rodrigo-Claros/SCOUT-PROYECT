"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { sinEstado, type EstadoFormulario } from "@/lib/admin/formulario";
import { AreaTexto, BotonEnviar } from "./Campos";
import { Aviso } from "./ui";

type Accion = (previo: EstadoFormulario, datos: FormData) => Promise<EstadoFormulario>;

export const CLASE_PELIGRO = "btn border-2 border-[#b42318] bg-white text-[#b42318] hover:bg-[#fef3f2]";

/**
 * Botón que abre un diálogo de confirmación antes de una acción (eliminar, rechazar, cancelar…).
 * El servidor vuelve a validar todo: el diálogo solo evita errores por un clic de más.
 */
export default function AccionConfirmada({ accion, campos, boton, titulo, mensaje, confirmar, peligro = false, motivo, claseBoton, children }: {
  accion: Accion; campos: Record<string, string>; boton: React.ReactNode; titulo: string; mensaje: React.ReactNode;
  confirmar: string; peligro?: boolean; motivo?: { etiqueta: string; ayuda?: string; requerido?: boolean };
  claseBoton?: string; children?: React.ReactNode;
}) {
  const [estado, enviar] = useActionState(accion, sinEstado);
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { if (estado.ok) dialogo.current?.close(); }, [estado]);

  return (
    <>
      <button type="button" onClick={() => dialogo.current?.showModal()}
        className={claseBoton ?? (peligro ? CLASE_PELIGRO : "btn btn-secundario")}>{boton}</button>
      <dialog ref={dialogo} aria-labelledby={`${id}-titulo`}
        className="m-auto w-[min(34rem,calc(100%-2rem))] rounded-lg bg-white p-0 shadow-xl backdrop:bg-scout-oscuro/60">
        <form action={enviar} className="grid gap-4 p-6">
          <h2 id={`${id}-titulo`} className="titulo-bloque text-2xl">{titulo}</h2>
          <div className="text-gris">{mensaje}</div>
          {Object.entries(campos).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          {children}
          {motivo && <AreaTexto nombre="motivo" etiqueta={motivo.etiqueta} ayuda={motivo.ayuda} required={motivo.requerido}
            maxLength={300} rows={3} error={estado.errores?.motivo} />}
          {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
          {estado.ok && <Aviso tono="exito">{estado.ok}</Aviso>}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => dialogo.current?.close()} className="btn btn-secundario">Volver</button>
            <BotonEnviar pendiente="Procesando…" className={peligro ? "border-[#b42318]! bg-[#b42318]! text-white!" : ""}>{confirmar}</BotonEnviar>
          </div>
        </form>
      </dialog>
    </>
  );
}
