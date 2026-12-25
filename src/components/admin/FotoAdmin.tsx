"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { editarFoto, eliminarFoto, revisarFoto } from "@/app/admin/(panel)/galeria/acciones";
import { sinEstado } from "@/lib/admin/formulario";
import type { EstadoFoto } from "@/lib/admin/permisos";
import { AreaTexto, BotonEnviar, Campo, Casilla, SiNo } from "./Campos";
import AccionConfirmada from "./Confirmar";
import { Aviso, ESTADOS_FOTO, Pastilla } from "./ui";

export interface DatosFotoAdmin {
  id: string; mini: string | null; grande: string | null; texto_alternativo: string; titulo: string | null;
  descripcion: string | null; tomada_en: string | null; destacada: boolean; estado: EstadoFoto;
  menores_identificables: boolean; consentimiento_confirmado: boolean; politica_revisada: boolean;
  motivo_rechazo: string | null; album: string | null; espacio: string;
}

/** Lista de control antes de publicar una foto (política «A Salvo del Peligro»). */
const CONTROL = [
  "No muestra a niñas, niños o jóvenes en ropa de baño, cambiándose, durmiendo o en situaciones que los avergüencen.",
  "No permite ubicarlos: sin nombres completos, escuela, dirección, placas ni rutinas.",
  "El texto que la acompaña no incluye nombres completos de menores.",
  "Si alguien pidió no aparecer, no está en la foto.",
];

function Dialogo({ titulo, abierto, alCerrar, children }: { titulo: string; abierto: boolean; alCerrar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { if (abierto) ref.current?.showModal(); else ref.current?.close(); }, [abierto]);
  return (
    <dialog ref={ref} onClose={alCerrar} aria-labelledby={`${id}-t`}
      className="m-auto max-h-[92svh] w-[min(46rem,calc(100%-2rem))] overflow-y-auto rounded-lg bg-white p-0 shadow-xl backdrop:bg-scout-oscuro/60">
      <div className="grid gap-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-t`} className="titulo-bloque text-2xl">{titulo}</h2>
          <button type="button" onClick={alCerrar} className="btn btn-secundario min-h-11">Cerrar</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function FormularioFoto({ f, alTerminar }: { f: DatosFotoAdmin; alTerminar: () => void }) {
  const [estado, enviar] = useActionState(editarFoto, sinEstado);
  const v = estado.valores;
  const [menores, setMenores] = useState<"si" | "no">(f.menores_identificables ? "si" : "no");
  const [destacada, setDestacada] = useState(f.destacada);
  const [consentimiento, setConsentimiento] = useState(f.consentimiento_confirmado);
  useEffect(() => { if (estado.ok) alTerminar(); }, [estado, alTerminar]);
  return (
    <form action={enviar} className="grid gap-4">
      <input type="hidden" name="id" value={f.id} />
      <AreaTexto nombre="texto_alternativo" etiqueta="Texto alternativo" rows={2} maxLength={300} required
        ayuda="Qué se ve en la foto, para quien no puede verla. Sin nombres completos de menores."
        defaultValue={v?.texto_alternativo ?? f.texto_alternativo} error={estado.errores?.texto_alternativo} />
      <Campo nombre="titulo" etiqueta="Título (opcional)" maxLength={160} defaultValue={v?.titulo ?? f.titulo ?? ""} error={estado.errores?.titulo} />
      <AreaTexto nombre="descripcion" etiqueta="Descripción (opcional)" rows={2} maxLength={600}
        defaultValue={v?.descripcion ?? f.descripcion ?? ""} error={estado.errores?.descripcion} />
      <Campo nombre="tomada_en" etiqueta="Fecha de la foto (opcional)" type="date" defaultValue={v?.tomada_en ?? f.tomada_en ?? ""} error={estado.errores?.tomada_en} />
      <Casilla nombre="destacada" etiqueta="Foto destacada" checked={destacada} onChange={(e) => setDestacada(e.target.checked)}
        ayuda="Las destacadas salen primero en el álbum y en la portada, la página de la rama y la galería." />
      <SiNo nombre="menores_identificables" pregunta="¿Aparecen niñas, niños o jóvenes que se puedan reconocer?" valor={menores} alCambiar={setMenores} />
      {menores === "si" && <Casilla nombre="consentimiento_confirmado" etiqueta="Sus familias firmaron la autorización de uso de imagen"
        checked={consentimiento} onChange={(e) => setConsentimiento(e.target.checked)} />}
      {f.estado !== "pendiente" && f.estado !== "aprobada" && <Aviso>Al guardar, la foto vuelve a quedar pendiente de revisión.</Aviso>}
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <div><BotonEnviar>Guardar cambios</BotonEnviar></div>
    </form>
  );
}

function RevisionFoto({ f, alTerminar }: { f: DatosFotoAdmin; alTerminar: () => void }) {
  const [estado, enviar] = useActionState(revisarFoto, sinEstado);
  const [menores, setMenores] = useState<"si" | "no">(f.menores_identificables ? "si" : "no");
  const [motivo, setMotivo] = useState("");
  // Controladas: React reinicia el formulario tras cada acción y la revisión no debe perderse si falta algo.
  const [politica, setPolitica] = useState(f.politica_revisada);
  const [consentimiento, setConsentimiento] = useState(f.consentimiento_confirmado);
  useEffect(() => { if (estado.ok) alTerminar(); }, [estado, alTerminar]);
  return (
    <form action={enviar} className="grid gap-4">
      <input type="hidden" name="id" value={f.id} />
      <div className="rounded-md bg-scout-claro p-4">
        <p className="font-bold text-scout-oscuro">Antes de publicar, revisa que:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem]">{CONTROL.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
      <Casilla nombre="politica_revisada" etiqueta="Revisé la foto con esta lista y cumple la política de protección"
        checked={politica} onChange={(e) => setPolitica(e.target.checked)} />
      <SiNo nombre="menores_identificables" pregunta="¿Aparecen niñas, niños o jóvenes que se puedan reconocer?" valor={menores} alCambiar={setMenores} />
      {menores === "si" && (
        <Casilla nombre="consentimiento_confirmado" checked={consentimiento} onChange={(e) => setConsentimiento(e.target.checked)}
          etiqueta="Confirmo que hay autorización de uso de imagen firmada por sus familias"
          ayuda="Sin esta confirmación la base de datos no permite publicarla." />
      )}
      <AreaTexto nombre="motivo" etiqueta="Motivo (solo si no la apruebas)" rows={2} maxLength={300} value={motivo}
        onChange={(e) => setMotivo(e.target.value)} error={estado.errores?.motivo}
        ayuda="Quien la subió verá este motivo para corregirla." />
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" name="decision" value="aprobar" className="btn btn-principal">
          {f.estado === "aprobada" ? "Guardar revisión" : "Aprobar y publicar"}
        </button>
        {f.estado === "aprobada" && <button type="submit" name="decision" value="retirar" className="btn btn-secundario">Retirar del sitio</button>}
        <button type="submit" name="decision" value="rechazar" className="btn btn-secundario">No aprobar</button>
      </div>
    </form>
  );
}

/** Tarjeta de una foto en el panel, con edición, revisión (admin) y eliminación. */
export default function FotoAdmin({ f, puedeEditar, esAdmin }: { f: DatosFotoAdmin; puedeEditar: boolean; esAdmin: boolean }) {
  const [abierto, setAbierto] = useState<"editar" | "revisar" | null>(null);
  const cerrar = () => setAbierto(null);
  const e = ESTADOS_FOTO[f.estado];
  return (
    <li className="tarjeta flex flex-col overflow-hidden">
      <a href={f.grande ?? undefined} target="_blank" rel="noopener noreferrer" className="block bg-lavanda">
        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura firmada del panel */}
        {f.mini ? <img src={f.mini} alt={f.texto_alternativo} className="aspect-[4/3] w-full object-cover" loading="lazy" />
          : <span className="flex aspect-[4/3] items-center justify-center text-gris">Sin vista previa</span>}
        <span className="sr-only"> (abrir en grande en otra pestaña)</span>
      </a>
      <div className="grid flex-1 content-start gap-2 p-3">
        <div className="flex flex-wrap gap-1.5">
          <Pastilla tono={e.tono}>{e.texto}</Pastilla>
          {f.destacada && <Pastilla tono="lavanda">★ Destacada</Pastilla>}
          {f.menores_identificables && <Pastilla tono={f.consentimiento_confirmado ? "gris" : "naranja"}>
            {f.consentimiento_confirmado ? "Menores · con autorización" : "Menores · sin autorización"}</Pastilla>}
        </div>
        <p className="line-clamp-2 text-[0.9375rem]">{f.titulo ? <strong>{f.titulo}. </strong> : null}{f.texto_alternativo}</p>
        {f.album && <p className="text-sm text-gris">Álbum: {f.album} · {f.espacio}</p>}
        {f.estado === "rechazada" && f.motivo_rechazo && <p className="text-sm font-semibold text-[#7a1b12]">Motivo: {f.motivo_rechazo}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {esAdmin && <button type="button" onClick={() => setAbierto("revisar")} className="btn btn-principal min-h-10 px-3 text-[0.9375rem]">Revisar</button>}
          {puedeEditar && <button type="button" onClick={() => setAbierto("editar")} className="btn btn-secundario min-h-10 px-3 text-[0.9375rem]">Editar</button>}
          {puedeEditar && (
            <AccionConfirmada accion={eliminarFoto} campos={{ id: f.id }} peligro boton="Eliminar" confirmar="Sí, eliminar"
              claseBoton="btn min-h-10 border-2 border-[#b42318] bg-white px-3 text-[0.9375rem] text-[#b42318]"
              titulo="¿Eliminar esta foto?" mensaje={<p>Se borra del panel y del sitio. No se puede deshacer.</p>} />
          )}
        </div>
      </div>
      {abierto === "editar" && <Dialogo titulo="Editar foto" abierto alCerrar={cerrar}><FormularioFoto f={f} alTerminar={cerrar} /></Dialogo>}
      {abierto === "revisar" && <Dialogo titulo="Revisar foto" abierto alCerrar={cerrar}>
        {/* eslint-disable-next-line @next/next/no-img-element -- vista grande firmada del panel */}
        {f.grande && <img src={f.grande} alt={f.texto_alternativo} className="max-h-[50svh] w-full rounded-md bg-lavanda object-contain" />}
        <RevisionFoto f={f} alTerminar={cerrar} />
      </Dialogo>}
    </li>
  );
}
